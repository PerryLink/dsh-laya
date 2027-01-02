# dsh-laya

**Turn "yes/no, which one, what score" into a single local forward pass—probabilities return to the host while state stays on your machine.**

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

[![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![npm](https://img.shields.io/npm/v/dsh-laya?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-laya) [![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-laya/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-laya/actions/workflows/ci.yml) [![Stars](https://img.shields.io/github/stars/PerryLink/dsh-laya?style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-laya/stargazers) [![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-laya?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-laya?ref=badge)

![dsh-laya plugin card in DeepSeek Harness Web UI](docs/assets/dsh-laya-plugins-card-2026-12-13.png)

*Real capture (2026-12-13): `dsh-laya` plugin card and configuration state in DeepSeek Harness Web UI.*

## Overview

`dsh-laya` exposes Laya typed local decisions (`noul`, `choice`, `score`) to DeepSeek Harness as the first-class Cordis service `ctx.laya` and two concurrency-safe model tools (`laya_ask`, `laya_plan`). It communicates over loopback HTTP (`http://127.0.0.1:8787` by default) with a local Python `laya-mcp serve` sidecar, returning structured labels, calibrated bands, and scale scores while keeping raw `state` local.

## Quick Start

1. Start the Python `laya-mcp serve` sidecar (requires Python `>=3.10`, PyTorch, and the ~650 MB checkpoint):

```sh
laya-mcp serve --host 127.0.0.1 --port 8787
```

2. Install `dsh-laya` into your DeepSeek Harness profile:

```sh
dsh plugin --profile web add dsh-laya
```

3. Reload the profile and try in chat: `Use laya_ask (noul) to judge whether this release note passes the launch gate and return the confidence band`, or call `ctx.laya.ask(...)` from another plugin.

## Core Capabilities

- **Three typed local decision primitives**: `noul` (`no` / `uncertain` / `yes` bands), `choice` (single-label selection), and `score` (continuous scale position).
- **First-class Cordis service (`ctx.laya`)**: Exposes `ask`, `plan`, `health`, `capabilities`, `sidecarUrl`, and `loopback` for downstream plugin composition.
- **Concurrency-safe tools**: Both `laya_ask` and `laya_plan` are read-only decision tools safe for parallel multi-tool turns.
- **Flexible sidecar lifecycle**: Supports `never` (connect only to an existing server), `attach` (probe and reuse), and `spawn` (managed child process).

## How It Works

![dsh-laya data flow from host to loopback sidecar](docs/assets/dsh-laya-flow-v5-light.svg)

When the model or a peer plugin calls `laya_ask` or `ctx.laya.ask`, `dsh-laya` posts `state` and the typed questions to the local loopback `laya-mcp serve` process. The sidecar executes a single local forward pass and returns only labels, probability bands, scale positions, and health status—keeping `state` on the local machine.

## Commands, Tools & UI

| Entry | Kind | Description |
| :--- | :--- | :--- |
| `laya_ask` | Model tool | Evaluate `noul`, `choice`, or `score` questions against local `state` |
| `laya_plan` | Model tool | Produce typed local decision plans across candidate actions |
| `ctx.laya` | Cordis service | Exposes `ask`, `plan`, `health`, `capabilities`, `sidecarUrl`, and `loopback` |

## Configuration

See [docs/configuration.md](docs/configuration.md) for full schemas and validation rules across all 6 keys.

| Key | Default | Description |
| :--- | :--- | :--- |
| `sidecarUrl` | `http://127.0.0.1:8787` | Local `laya-mcp serve` HTTP endpoint (loopback by default) |
| `requestTimeoutMs` | `30000` | Per-request HTTP timeout in milliseconds |
| `lifecycle` | `never` | Sidecar management mode: `never`, `attach`, or `spawn` |
| `spawnCommand` | `laya-mcp serve` | Command used to launch the sidecar when `lifecycle` is `spawn` |
| `spawnTimeoutMs` | `20000` | Startup readiness timeout in milliseconds for `spawn` mode |
| `logLevel` | `info` | Plugin log verbosity (`debug`, `info`, `warn`, `error`) |

## Security Boundaries, Permissions & Known Limitations

- **Declared capability**: `network:egress` (used to reach `sidecarUrl`, defaulting to loopback `127.0.0.1`).
- **Local-only state**: `state` remains on the host machine when targeting loopback; pointing `sidecarUrl` to a remote host requires your own transport security and auth.
- **Empirical constraints**:
  - `noul` questions **require an explicit `boundary`** (without `boundary`, accuracy drops to near-random 40/40 false; with `boundary`, benchmarks reach 0.975–1.000).
  - `confidence` measures distribution concentration, not accuracy; `strict: true` rejects truncated inputs.
  - CPU fallback reports `degraded` health (reference GPU timing on RTX 5060: ~9.8s model load, ~411ms for 3 questions).
  - Automatic language detection covers `en`, `fr`, `de`, `es`, `pt`, `it`, and `nl`.

## Compatibility

<!-- automd:compat -->
DSH `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · Sidecar requires Python `>=3.10` + PyTorch (~650 MB checkpoint) · Last verified on `dsh-v0.4.0-rc.1` (2026-12-24)
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **7,335** (2026-09-21 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-09-21:2026-12-21/dsh-laya); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Extensions & Advanced Usage

- Consume `ctx.laya` from peer plugins via `ctx.inject(['laya'], ...)` and gate local routing on `ctx.laya.health()`.
- Batch multiple questions sharing the same `state` into one `laya_ask` call to amortize forward-pass encoding.

## FAQ

- **Why does `noul` return poor decisions?** Always include a clear `boundary` string for `noul` questions; omitting it degrades predictions to near-random.
- **Why can't the plugin reach `127.0.0.1:8787`?** Ensure `laya-mcp serve` is running on that port, or set `lifecycle` to `spawn` with a valid `spawnCommand`.
- **Does it run without a GPU?** Yes, via CPU fallback, though health is reported as `degraded` and inference latency is higher.

## Ecosystem & Interoperability

`dsh-laya` is part of the PerryLink DSH plugin family and provides local typed-decision primitives for triage, routing, and review plugins. See [docs/family.md](docs/family.md) for the full 99-plugin catalog.

## Development & License

```sh
pnpm install
pnpm run check
```

License: [Apache-2.0](LICENSE).

<!-- automd:footer -->
© PerryLink · [GitHub](https://github.com/PerryLink/dsh-laya/stargazers) · [npm](https://www.npmjs.com/package/dsh-laya)
<!-- /automd:footer -->
