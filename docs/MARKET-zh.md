# dsh-laya — Laya 本地有类型决策引擎

将「是/否、选哪个、打几分」封装为一次本机前向推理，以一等 Cordis 服务 `ctx.laya` 与两个只读并发安全工具（`laya_ask`、`laya_plan`）接入 DeepSeek Harness，原始 `state` 始终留在本地机器。

## 核心亮点

- **三种有类型决策原语**：`noul`（`no` / `uncertain` / `yes` 三态区间）、`choice`（候选项单选）与 `score`（连续刻度打分）。
- **一等 Cordis 服务 `ctx.laya`**：向同宿主插件暴露 `ask`、`plan`、`health`、`capabilities`、`sidecarUrl` 与 `loopback`，方便审批/路由插件组合调用。
- **灵活边车生命周期**：支持 `never`、`attach`、`spawn` 三种模式连接本机 `laya-mcp serve` 边车。

## 30 秒上手

1. 启动本机边车：`laya-mcp serve --host 127.0.0.1 --port 8787`（需 Python `>=3.10`、PyTorch 与约 650 MB 权重）。
2. 安装插件：`dsh plugin --profile web add dsh-laya`。
3. 在对话中调用 `laya_ask`（`noul` 务必附带清晰 `boundary`），或通过 `ctx.laya.ask(...)` 编排。

## 安全边界与限制

- 声明能力：`network:egress`、`tools:register`、`subprocess`；`sidecarUrl` 默认锁定本机回环 `127.0.0.1:8787`，`state` 不出本机。
- `noul` 问题必须提供明确 `boundary`，否则判定会退化为近随机；`confidence` 表示分布浓度而非绝对准确率。
- 无 GPU 回退 CPU 推理时健康状态标注为 `degraded`，单次推理耗时会显著增加。
