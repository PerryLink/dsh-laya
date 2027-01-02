# dsh-laya

**將「是/否、選哪個、打幾分」變成一次本地前向推論——機率回到宿主，state 不離開本機。**

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

![dsh-laya 在 DeepSeek Harness 外掛列表中的真實卡片截圖](docs/assets/dsh-laya-plugins-card-2026-12-13.png)

*真實截圖（2026-12-13）：DeepSeek Harness Web UI 外掛面板中的 `dsh-laya` 卡片與設定狀態。*

## 簡介

`dsh-laya` 將 Laya 有型別本地決策（`noul`、`choice`、`score`）以一等 Cordis 服務 `ctx.laya` 與兩個並發安全工具（`laya_ask`、`laya_plan`）接入 DeepSeek Harness。外掛透過本機 loopback HTTP（預設 `127.0.0.1:8787`）與 Python `laya-mcp serve` 邊車通訊，直接回傳結構化標籤、校準區間與刻度分值，原始 `state` 始終留在本地機器。

## 快速上手

1. 安裝並啟動 Python `laya-mcp serve` 邊車（需 Python `>=3.10`、PyTorch 與約 650 MB 本地權重）：

```sh
laya-mcp serve --host 127.0.0.1 --port 8787
```

2. 在 DeepSeek Harness 中安裝 `dsh-laya`：

```sh
dsh plugin --profile web add dsh-laya
```

3. 重新載入 profile 後，在對話中測試 `laya_ask`（`noul` 搭配明確 `boundary`）或透過其他外掛呼叫 `ctx.laya.ask(...)`。

## 核心能力

- **三類有型別本地決策**：支援 `noul`（`no` / `uncertain` / `yes` 三態區間）、`choice`（候選標籤單選）與 `score`（連續刻度打分）。
- **一等 Cordis 服務 `ctx.laya`**：對同宿主外掛暴露 `ask`、`plan`、`health`、`capabilities`、`sidecarUrl` 與 `loopback`。
- **並發安全工具**：`laya_ask` 與 `laya_plan` 均為唯讀決策工具，適合單輪多工具並行呼叫。
- **三種邊車生命週期模式**：支援 `never`（僅連既有服務）、`attach`（健康探測後複用）與 `spawn`（由外掛拉起子程序）。

## 工作原理

![dsh-laya 宿主至本機 loopback 邊車的資料流圖](docs/assets/dsh-laya-flow-v5-light.svg)

模型或同宿主外掛呼叫 `laya_ask` / `ctx.laya.ask` 後，`dsh-laya` 將 `state` 與型別化問題傳送至本機 loopback 的 `laya-mcp serve`；邊車在本地完成單次前向推論並僅回傳標籤、機率分佈與健康狀態，`state` 原文不離開本機。

## 指令、工具與介面

| 入口 | 類型 | 說明 |
| :--- | :--- | :--- |
| `laya_ask` | 模型工具 | 提交本地 `state` 與 `noul` / `choice` / `score` 問題，回傳結構化判定與置信濃度 |
| `laya_plan` | 模型工具 | 針對多步候選動作產生本地型別化決策計畫 |
| `ctx.laya` | Cordis 服務 | 提供 `ask`、`plan`、`health`、`capabilities`、`sidecarUrl`、`loopback` |

## 設定

完整 6 項設定鍵說明與驗證規則見 [docs/configuration.md](docs/configuration.md)。

| 設定鍵 | 預設值 | 說明 |
| :--- | :--- | :--- |
| `sidecarUrl` | `127.0.0.1:8787`（本機 HTTP） | 本機 `laya-mcp serve` 位址（預設僅限 loopback） |
| `requestTimeoutMs` | `30000` | 單次決策 HTTP 請求逾時（毫秒） |
| `lifecycle` | `never` | 邊車生命週期：`never` / `attach` / `spawn` |
| `spawnCommand` | `laya-mcp serve` | `lifecycle: "spawn"` 時啟動邊車的指令 |
| `spawnTimeoutMs` | `20000` | 等待自啟動邊車就緒的逾時時間（毫秒） |
| `logLevel` | `info` | 外掛日誌層級（`debug` / `info` / `warn` / `error`） |

## 安全邊界、權限與已知限制

- **宣告能力**：`network:egress`、`tools:register`、`subprocess`（`sidecarUrl` 預設鎖定本機 loopback `127.0.0.1`）。
- **資料不出本機**：預設模式下 `state` 與權重均留在本機；若手動改為遠端位址需自行承擔傳輸安全與驗證。
- **實測邊界**：`noul` 問題必須提供明確 `boundary`；`confidence` 表示分佈濃度而非絕對準確率；無 GPU 回退 CPU 時健康狀態會標記為 `degraded`；自動語言偵測涵蓋 `en`/`fr`/`de`/`es`/`pt`/`it`/`nl`。

## 相容性

DSH `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · 邊車需求 Python `>=3.10` + PyTorch（約 650 MB 權重）· 授權 `Apache-2.0`

## 擴展與進階

- 其他外掛可透過 `ctx.inject(['laya'], ...)` 接入並依 `ctx.laya.health()` 決定是否走本地決策分支。
- 批次篩選場景建議在同一 `state` 下合併多個問題於單次 `laya_ask` 呼叫，降低重複前向編碼開銷。

## FAQ

- **為何 `noul` 判斷不準？** 請為每個 `noul` 問題提供清晰 `boundary`；缺漏 `boundary` 會退化為近隨機結果。
- **無法連線 `127.0.0.1:8787` 怎麼辦？** 請確認 `laya-mcp serve` 已啟動，或將 `lifecycle` 設為 `spawn` 並設定 `spawnCommand`。
- **沒有獨立顯示卡可用嗎？** 可以，會自動回退 CPU 並標記 `degraded`，推論耗時將顯著增加。

## 生態與互操作

`dsh-laya` 屬於 PerryLink DSH 外掛家族，可為審批、分診與路由外掛提供本地低延遲判別。完整目錄見 [docs/family.md](docs/family.md)。

## 開發與授權

```sh
pnpm install
pnpm run check
```

授權：[Apache-2.0](LICENSE)。
