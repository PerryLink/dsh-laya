# dsh-laya 完整配置参考

所有可调项均为 `Config` 字段，非法值在插件加载期立即报错并指出字段名。按 `id` 覆盖会替换整行，请重述所有需要的键。

| 配置键 | 默认值 | 说明 |
|---|---|---|
| `sidecarUrl` | `'http://127.0.0.1:8787'` | sidecar HTTP(S) 地址；默认回环（`state STAYS LOCAL`），非回环地址启动时会打印显式告警 |
| `requestTimeoutMs` | `120000` | 单次推理或计划请求超时上限（毫秒，须为正数）；冷启动首次调用可能含模型加载耗时 |
| `lifecycle` | `'never'` | sidecar 生命周期策略：`never`（外部管理）、`attach`（加载时查 `/health` 并记日志）、`spawn`（无人应答时自动启动） |
| `spawnCommand` | `null` | `lifecycle: 'spawn'` 时运行的命令 argv 数组（如 `['laya-mcp', 'serve']` 或 `['python', '-m', 'laya_mcp', 'serve']`）；无默认值 |
| `spawnTimeoutMs` | `120000` | 等待本插件启动的 sidecar 应答 `/health` 的上限（毫秒，须为正数） |
| `logLevel` | `'info'` | 日志级别：`silent` / `warn` / `info` / `debug`（`debug` 逐行记录 spawn 子进程 stdout/stderr） |
