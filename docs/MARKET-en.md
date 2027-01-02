# dsh-laya — Local Typed Decision Engine

Turn "yes/no, which option, what score" into a single local forward pass—exposed to DeepSeek Harness as the first-class Cordis service `ctx.laya` and two concurrency-safe tools (`laya_ask`, `laya_plan`) while keeping raw `state` on your machine.

## Highlights

- **Three Typed Primitives**: `noul` (`no` / `uncertain` / `yes` bands), `choice` (single-label selection), and `score` (continuous scale).
- **First-Class Cordis Service (`ctx.laya`)**: Exposes `ask`, `plan`, `health`, `capabilities`, `sidecarUrl`, and `loopback` for downstream triage and routing plugins.
- **Flexible Sidecar Lifecycle**: Supports `never`, `attach`, and `spawn` modes against the local Python `laya-mcp serve` sidecar.

## 30-Second Quick Start

1. Start the local sidecar: `laya-mcp serve --host 127.0.0.1 --port 8787` (requires Python `>=3.10`, PyTorch, and the ~650 MB checkpoint).
2. Install the plugin: `dsh plugin --profile web add dsh-laya`.
3. Call `laya_ask` in chat (always include a clear `boundary` for `noul`) or consume `ctx.laya.ask(...)` from peer plugins.

## Security Boundaries & Limitations

- Declared capabilities: `network:egress`, `tools:register`, `subprocess`; `sidecarUrl` defaults to loopback `127.0.0.1:8787` so `state` stays local.
- `noul` questions require an explicit `boundary`; `confidence` reflects distribution concentration rather than absolute accuracy.
- CPU fallback without GPU reports `degraded` health with higher inference latency.
