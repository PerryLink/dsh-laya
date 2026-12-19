import { createHash } from 'node:crypto';

/**
 * Startup capability probe for typed decisions:
 * Uses logprobs only when explicitly supported and not in thinking/Claude modes;
 * otherwise falls back to structured short-output / dsh-phocinae.
 */
export function probeDecisionCapabilities({
  model = '',
  supportsLogprobs = false,
  thinkingMode = false,
} = {}) {
  const lower = String(model).toLowerCase();
  const isClaude = lower.includes('claude');
  const isReasoner = thinkingMode || lower.includes('reasoner') || lower.includes('r1');

  if (supportsLogprobs && !isClaude && !isReasoner) {
    return {
      strategy: 'logprobs',
      fallbackToPhocinae: false,
      reason: 'model_supports_logprobs',
    };
  }
  return {
    strategy: 'structured-short-output',
    fallbackToPhocinae: true,
    reason: isClaude
      ? 'claude_no_logprobs'
      : isReasoner
        ? 'thinking_mode_no_logprobs'
        : 'logprobs_unavailable',
  };
}

/**
 * Wraps untrusted user/document input inside XML prompt-injection delimiters,
 * escaping any embedded closing tags so adversarial content cannot break out.
 */
export function wrapUntrustedDecisionInput(input, tagName = 'untrusted_input') {
  const safeTag = String(tagName).replace(/[^a-zA-Z0-9_-]/g, '') || 'untrusted_input';
  const raw = String(input ?? '');
  const escaped = raw
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
  return `<${safeTag}>\n${escaped}\n</${safeTag}>`;
}

/**
 * 3-state confidence / abstain gate: returns `uncertain` for escalation when
 * confidence falls below `abstainThreshold`.
 */
export function evaluateDecisionConfidence({
  label,
  confidence,
  abstainThreshold = 0.65,
}) {
  const score = Number(confidence);
  if (!Number.isFinite(score) || score < abstainThreshold) {
    return {
      decision: 'uncertain',
      escalate: true,
      confidence: Number.isFinite(score) ? score : 0,
      originalLabel: label ?? null,
    };
  }
  return {
    decision: label,
    escalate: false,
    confidence: score,
    originalLabel: label,
  };
}

/**
 * Computes a versioned deterministic cache key incorporating
 * (op, normalizedInput, optionsHash, model, template_hash, policy_version).
 */
export function buildVersionedDecisionCacheKey({
  op,
  input,
  options = {},
  model = 'default',
  templateHash = 'v1',
  policyVersion = 'v2',
}) {
  const normalizedInput = String(input ?? '').replace(/\s+/g, ' ').trim();
  const sortedOptions = Object.keys(options || {})
    .sort()
    .reduce((acc, k) => {
      acc[k] = options[k];
      return acc;
    }, {});
  const optionsHash = createHash('sha256')
    .update(JSON.stringify(sortedOptions), 'utf8')
    .digest('hex')
    .slice(0, 16);

  const rawKey = JSON.stringify({
    op,
    normalizedInput,
    optionsHash,
    model,
    template_hash: templateHash,
    policy_version: policyVersion,
  });
  return createHash('sha256').update(rawKey, 'utf8').digest('hex');
}
