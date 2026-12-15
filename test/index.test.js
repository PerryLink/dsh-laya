/**
 * Mount the real entry point, not a reimplementation of it.
 *
 * `index.js` imports `@deepseek-ai/dsh-tools`, so before this test the file was
 * never loaded by CI: the service registration, the two tool schemas and the
 * HTTP error mapping were only ever exercised by hand. The test mounts a real
 * Cordis context plus the real tool registry, points the plugin at a loopback
 * mock sidecar, and asserts that the service and both tools are registered and
 * run end to end. A second case closes the mock to pin the documented
 * `sidecar_unreachable` contract.
 *
 * The mock is an HTTP server rather than a stubbed `fetch` on purpose: the
 * contract that ships is JSON across a process boundary, and `fetch` exercises
 * the same URL join, headers and timeout path the real sidecar sees.
 */

import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'

import { Context } from '@deepseek-ai/cordis'
import SessionProjection from '@deepseek-ai/dsh-session-projection'
import PersistedSessionDataService from '@deepseek-ai/dsh-session-data-persisted'
import SystemPrompt from '@deepseek-ai/dsh-system-prompt'
import * as NativeToolRegistry from '@deepseek-ai/dsh-tool-registry-native'
import ToolsService from '@deepseek-ai/dsh-tools'

import * as layaPlugin from '../index.js'

/** Write one JSON response. */
const json = (response, status, payload) => {
  response.writeHead(status, { 'content-type': 'application/json' })
  response.end(JSON.stringify(payload))
}

/**
 * Start a loopback sidecar double that records every request.
 * @returns the base URL, the recorded requests, and a close helper.
 */
const startMockSidecar = async () => {
  const requests = []
  const server = createServer(async (request, response) => {
    const chunks = []
    for await (const chunk of request) chunks.push(chunk)
    const body = chunks.length === 0 ? undefined : JSON.parse(Buffer.concat(chunks).toString('utf8'))
    requests.push({ method: request.method, url: request.url, body })

    if (request.method === 'GET' && request.url === '/health') {
      json(response, 200, { ok: true, checkpoints: { english: 'ready' }, calls: 0, degraded: false })
      return
    }
    if (request.method === 'POST' && request.url === '/ask') {
      json(response, 200, {
        ok: true,
        model: 'laya-english',
        latency_ms: 12,
        answers: { sentiment: { type: 'noul', probability: 0.72 } },
      })
      return
    }
    if (request.method === 'POST' && request.url === '/plan') {
      json(response, 200, {
        ok: true,
        checkpoint: 'english',
        max_len: 4_096,
        head_max_len: 1_024,
        exact: false,
        state_chars: 18,
        state_tokens_estimated: 5,
        fits: true,
        questions: [],
        warnings: [],
      })
      return
    }
    json(response, 404, { ok: false, message: `unexpected ${request.method} ${request.url}` })
  })
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  const { port } = server.address()
  return {
    url: `http://127.0.0.1:${port}`,
    requests,
    close: () => new Promise((resolve) => server.close(resolve)),
  }
}

/**
 * Mount the plugin on a real registry.
 * @param sidecarUrl - the sidecar base URL the plugin should use.
 * @returns the Cordis context, the registry, and the mounted fiber.
 */
const mountPlugin = async (sidecarUrl) => {
  const ctx = new Context()
  // 0.3.0: the projection registry injects `sessionData`, and the prompt/tools
  // services inject the registry, so the provider must load before them.
  await ctx.plugin(PersistedSessionDataService)
  // The real registry chain: ToolsService injects `systemPrompt`, which
  // injects `sessionProjections`; a native tool root makes `ctx.tools.get`
  // answer outside an agent scope.
  await ctx.plugin(SessionProjection)
  await ctx.plugin(SystemPrompt)
  await ctx.plugin(ToolsService)
  await ctx.plugin(NativeToolRegistry)
  const fiber = await ctx.plugin(layaPlugin, { sidecarUrl, lifecycle: 'never', logLevel: 'silent' })
  return { ctx, fiber }
}

test('mounts the laya service and registers both tools', async (t) => {
  const sidecar = await startMockSidecar()
  t.after(() => sidecar.close())
  const { ctx, fiber } = await mountPlugin(sidecar.url)
  t.after(() => fiber.dispose())

  const service = ctx.get('laya')
  assert.ok(service, 'ctx.get("laya") returns the published service')
  assert.equal(service.sidecarUrl, sidecar.url)
  assert.equal(service.loopback, true)
  assert.equal(ctx.tools.get('laya_ask')?.name, 'laya_ask')
  assert.equal(ctx.tools.get('laya_plan')?.name, 'laya_plan')

  const health = await service.health()
  assert.equal(health.ok, true)
  assert.deepEqual(health.checkpoints, { english: 'ready' })

  const ask = await ctx.tools.get('laya_ask').execute(
    {
      state: { body: 'The release slipped by two weeks.' },
      questions: { sentiment: { type: 'noul', instructions: 'Is the release late?' } },
    },
    {},
  )
  assert.equal(ask.model, 'laya-english')
  assert.deepEqual(ask.answers.sentiment, { type: 'noul', probability: 0.72 })

  const plan = await ctx.tools.get('laya_plan').execute(
    {
      state: { body: 'The release slipped by two weeks.' },
      questions: { sentiment: { type: 'noul', instructions: 'Is the release late?' } },
    },
    {},
  )
  assert.equal(plan.fits, true)
  assert.equal(plan.checkpoint, 'english')

  const askRequest = sidecar.requests.find((request) => request.url === '/ask')
  assert.equal(askRequest.method, 'POST')
  assert.deepEqual(askRequest.body.questions, {
    sentiment: { type: 'noul', instructions: 'Is the release late?' },
  })
  assert.equal(sidecar.requests.filter((request) => request.url === '/plan').length, 1)
})

test('disposing the mount unregisters the service and tools', async (t) => {
  const sidecar = await startMockSidecar()
  t.after(() => sidecar.close())
  const { ctx, fiber } = await mountPlugin(sidecar.url)
  assert.ok(ctx.get('laya'))
  assert.ok(ctx.tools.get('laya_ask'))

  await fiber.dispose()

  assert.equal(ctx.get('laya'), undefined)
  assert.equal(ctx.tools.get('laya_ask'), undefined)
  assert.equal(ctx.tools.get('laya_plan'), undefined)
})

test('an unreachable sidecar keeps the tools registered and fails as sidecar_unreachable', async (t) => {
  // Reserve a port, then close it, so nothing is listening when the call runs.
  const sidecar = await startMockSidecar()
  const url = sidecar.url
  await sidecar.close()
  const { ctx, fiber } = await mountPlugin(url)
  t.after(() => fiber.dispose())

  assert.equal(ctx.tools.get('laya_ask')?.name, 'laya_ask')
  await assert.rejects(
    () =>
      ctx.tools.get('laya_ask').execute(
        {
          state: { body: 'x' },
          questions: { q: { type: 'noul', instructions: '?' } },
        },
        {},
      ),
    (error) => error.code === 'sidecar_unreachable' && /laya-mcp serve/u.test(error.message),
  )
})

test('Config rejects prototype-chain log levels', () => {
  const result = layaPlugin.Config['~standard'].validate({ logLevel: 'toString' })
  assert.ok(Array.isArray(result.issues) && result.issues.some((issue) => issue.path?.includes('logLevel')))
})
