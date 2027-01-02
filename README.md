# dsh-laya

**把「是/否、选哪个、打几分」变成一次本地前向传播——概率回到 Host，state 不出这台机器。**

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

[![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![npm](https://img.shields.io/npm/v/dsh-laya?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-laya) [![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-laya/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-laya/actions/workflows/ci.yml) [![Stars](https://img.shields.io/github/stars/PerryLink/dsh-laya?style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-laya/stargazers) [![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-laya?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-laya?ref=badge)

![dsh-laya 在 DeepSeek Harness 插件列表中的真实卡片截图](docs/assets/dsh-laya-plugins-card-2026-12-13.png)

*真实截图（2026-12-13）：DeepSeek Harness Web UI 插件面板中的 `dsh-laya` 卡片与配置状态。*


### 装完后第一句试试

> 用 `laya_ask` 对一段待审文本执行本地 `noul` 判定（附清晰 `boundary` 边界），返回三态区间与置信浓度。

## 简介

`dsh-laya` 将 Laya 有类型本地决策（`noul`、`choice`、`score`）以一等 Cordis 服务 `ctx.laya` 与两个并发安全工具（`laya_ask`、`laya_plan`）接入 DeepSeek Harness。插件通过本机 loopback HTTP（默认 `http://127.0.0.1:8787`）与 Python `laya-mcp serve` 边车通信，直接返回结构化标签、标定区间与刻度分值，原始 `state` 始终留在本地机器。

## 快速上手

1. 安装并启动 Python `laya-mcp serve` 边车（需 Python `>=3.10`、PyTorch 及约 650 MB 本地权重）：

```sh
laya-mcp serve --host 127.0.0.1 --port 8787
```

2. 在 DeepSeek Harness 中安装 `dsh-laya`：

```sh
dsh plugin --profile web add dsh-laya
```

3. 重载或启动对应 profile 后，在对话中直接试一句：`用 laya_ask 判断这段待审文本是否符合发布门禁（noul），并给出置信区间`，或通过其他插件访问 `ctx.laya.ask(...)`。


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **三类有类型本地决策**：支持 `noul`（输出 `no` / `uncertain` / `yes` 三态区间）、`choice`（从候选标签中择一）与 `score`（连续刻度打分），避免用长篇自由文本替代结构化判别。
- **一等 Cordis 服务 `ctx.laya`**：向同宿主插件暴露 `ask`、`plan`、`health`、`capabilities`、`sidecarUrl` 与 `loopback` 元信息，便于工作流插件直接编排。
- **并发安全工具**：`laya_ask` 与 `laya_plan` 均为只读决策工具，可在单轮多工具并行调用中安全复用。
- **三种边车生命周期模式**：支持 `never`（默认仅连外部已启动服务）、`attach`（健康探测后复用）与 `spawn`（由插件按配置拉起子进程）。

## 工作原理

![dsh-laya 宿主到本机 loopback 边车的数据流图](docs/assets/dsh-laya-flow-v5-light.svg)

宿主中的模型或插件发起 `laya_ask` / `ctx.laya.ask` 请求后，`dsh-laya` 将 `state` 与类型化问题集发送到本机 loopback 的 `laya-mcp serve` 进程；边车在本地完成单次前向推理，仅将标签、概率分布、区间判定与健康状态回传给宿主，`state` 文本不会离开本机。

## 命令、工具与界面

| 入口 | 类型 | 说明 |
| :--- | :--- | :--- |
| `laya_ask` | 模型工具 | 提交本地 `state` 与 `noul` / `choice` / `score` 问题，返回结构化判定与置信浓度 |
| `laya_plan` | 模型工具 | 针对多步候选动作生成本地类型化决策计划 |
| `ctx.laya` | Cordis 服务 | 提供 `ask`、`plan`、`health`、`capabilities`、`sidecarUrl`、`loopback` |

## 配置

完整 6 项配置键说明、类型与校验规则见 [docs/configuration.md](docs/configuration.md)。

| 配置键 | 默认值 | 说明 |
| :--- | :--- | :--- |
| `sidecarUrl` | `http://127.0.0.1:8787` | 本机 `laya-mcp serve` HTTP 地址（默认仅限 loopback） |
| `requestTimeoutMs` | `30000` | 单次决策 HTTP 请求超时（毫秒） |
| `lifecycle` | `never` | 边车生命周期：`never` / `attach` / `spawn` |
| `spawnCommand` | `laya-mcp serve` | `lifecycle: "spawn"` 时启动边车的命令 |
| `spawnTimeoutMs` | `20000` | 等待自启动边车就绪的超时时间（毫秒） |
| `logLevel` | `info` | 插件日志级别（`debug` / `info` / `warn` / `error`） |

## 安全边界、权限与已知限制

- **声明能力**：`network:egress`（仅用于访问 `sidecarUrl`，默认锁定 loopback `127.0.0.1`）。
- **数据不出本机**：`state` 与推理权重均在本机边车内运行；若手动将 `sidecarUrl` 改为非本机地址，需自行承担网络传输与鉴权责任。
- **经验边界与实测注意**：
  - `noul` 问题**必须提供 `boundary`**（未提供 `boundary` 时实测近乎随机，40/40 误判；提供清晰 `boundary` 后可达 0.975–1.000）。
  - `confidence` 表示输出分布浓度而非绝对准确率；`strict: true` 会在输入截断时显式报错。
  - 无 GPU 回退 CPU 推理时状态会标记为 `degraded`（参考：RTX 5060 加载约 9.8s，3 个问题推理约 411ms）。
  - 自动语言识别覆盖 `en` / `fr` / `de` / `es` / `pt` / `it` / `nl`。

## 兼容性

<!-- automd:compat -->
DSH `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0`（兼容 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · 边车依赖 Python `>=3.10` + PyTorch（约 650 MB 权重）· 最近核验 `dsh-v0.4.1-alpha.1`（2026-12-29）
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**7,335**（2026-09-21 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-09-21:2026-12-21/dsh-laya)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

## 扩展与进阶

- 在其他插件中声明可选依赖 `ctx.inject(['laya'], (ctx) => ...)`，通过 `ctx.laya.health()` 判断边车是否就绪，再决定是否走本地决策分支。
- 对延迟敏感的批量筛选场景，优先在单次 `laya_ask` 调用中打包多个同 `state` 问题，减少重复前向编码开销。

## FAQ

- **为什么 `noul` 总是判错？** 检查是否为每个 `noul` 问题提供了明确的 `boundary` 判定边界；缺少 `boundary` 会退化为近随机输出。
- **插件报错无法连接 `127.0.0.1:8787` 怎么办？** 确认 `laya-mcp serve` 已启动并监听对应端口，或将 `lifecycle` 切换为 `spawn` 并配置正确的 `spawnCommand`。
- **没有独立显卡还能用吗？** 可以，但边车会回退至 CPU 并将健康状态标注为 `degraded`，单次推理耗时显著增加。

## 生态与互操作

`dsh-laya` 属于 PerryLink DSH 插件家族，可为审批、分诊、路由类插件提供本地低延迟判别服务；全家族 99 款插件目录见 [docs/family.md](docs/family.md)。

## 开发与许可证

```sh
pnpm install
pnpm run check
```

许可证：[Apache-2.0](LICENSE)。

<!-- automd:footer -->
© PerryLink · [GitHub](https://github.com/PerryLink/dsh-laya/stargazers) · [npm](https://www.npmjs.com/package/dsh-laya)
<!-- /automd:footer -->
