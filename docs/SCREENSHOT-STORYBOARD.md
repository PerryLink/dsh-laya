# dsh-laya 截图分镜与资产清单

## 既有实拍与示意图（保留复用）

1. `docs/assets/dsh-laya-plugins-card-2026-12-13.png` — DSH Web UI 插件面板中的 `dsh-laya` 卡片实拍（主视觉）。
2. `docs/assets/dsh-laya-flow-v5-light.svg` — 宿主到本机 loopback `laya-mcp serve` 边车数据流图。
3. `docs/assets/dsh-laya-demo.gif` — 既有演示动图。

## 后续补拍分镜建议（1440×900 脱敏）

- **Shot 1（`laya_ask` 三态判定）**：对话中调用 `laya_ask`（含明确 `boundary`）返回 `no` / `uncertain` / `yes` 区间与置信浓度。
- **Shot 2（健康状态与边车配置）**：展示 `ctx.laya.health()` / `sidecarUrl` 与 `lifecycle` 配置卡片。
- **Shot 3（多问批处理）**：单次 `laya_ask` 针对同一 `state` 批量返回 `noul` + `choice` + `score` 结构化结果。
