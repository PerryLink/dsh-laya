# dsh-laya

**「はい/いいえ・選択・採点」を 1 回のローカル順伝播へ——確率だけがホストへ返り、state はローカルマシンから外へ出ません。**

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

![DeepSeek Harness Web UI プラグイン一覧に表示された dsh-laya の実機スクリーンショット](docs/assets/dsh-laya-plugins-card-2026-12-13.png)

*実機キャプチャ（2026-12-13）：DeepSeek Harness Web UI プラグインパネル内の `dsh-laya` カード。*

## 概要

`dsh-laya` は Laya の型付きローカル判定（`noul`・`choice`・`score`）を、一級 Cordis サービス `ctx.laya` と 2 つの並列安全なモデルツール（`laya_ask`・`laya_plan`）として DeepSeek Harness に統合します。ローカル loopback HTTP（既定 `127.0.0.1:8787`）経由で Python `laya-mcp serve` サイドカーと通信し、構造化ラベル・較正区間・スコアだけを返却するため、元の `state` はローカルに留まります。

## クイックスタート

1. Python `laya-mcp serve` サイドカーを起動します（Python `>=3.10`、PyTorch、約 650 MB のモデル重みが必要）：

```sh
laya-mcp serve --host 127.0.0.1 --port 8787
```

2. DeepSeek Harness に `dsh-laya` をインストールします：

```sh
dsh plugin --profile web add dsh-laya
```

3. プロファイルを再読み込みし、チャットで `laya_ask`（`noul`＋明確な `boundary`）を試すか、他プラグインから `ctx.laya.ask(...)` を呼び出します。

## 主な機能

- **3 種類の型付きローカル判定**：`noul`（`no` / `uncertain` / `yes`）、`choice`（候補ラベルから単一選択）、`score`（連続スケール採点）。
- **一級 Cordis サービス `ctx.laya`**：`ask`・`plan`・`health`・`capabilities`・`sidecarUrl`・`loopback` を同ホストプラグインへ公開。
- **並列安全な読み取りツール**：`laya_ask` と `laya_plan` は複数ツール同時呼び出しでも安全に動作。
- **3 つのサイドカーライフサイクル**：`never`（既存サーバーのみ接続）、`attach`（ヘルス確認後に再利用）、`spawn`（子プロセスを自動起動）。

## 仕組み

![dsh-laya ホストからローカル loopback サイドカーへのデータフロー図](docs/assets/dsh-laya-flow-v5-light.svg)

モデルまたは他プラグインが `laya_ask` / `ctx.laya.ask` を呼ぶと、`dsh-laya` は `state` と型付き質問をローカル loopback 上の `laya-mcp serve` へ送信します。サイドカーはローカルで 1 回の順伝播を実行し、ラベル・確率区間・スコア・ヘルス状態のみを返します。

## コマンド・ツール・UI

| エントリ | 種別 | 説明 |
| :--- | :--- | :--- |
| `laya_ask` | モデルツール | ローカル `state` に対し `noul` / `choice` / `score` を判定し構造化結果を返却 |
| `laya_plan` | モデルツール | 複数候補アクションに対する型付きローカル判定プランを生成 |
| `ctx.laya` | Cordis サービス | `ask`・`plan`・`health`・`capabilities`・`sidecarUrl`・`loopback` を提供 |

## 設定

全 6 個の設定キーのスキーマと検証ルールは [docs/configuration.md](docs/configuration.md) を参照してください。

| キー | 既定値 | 説明 |
| :--- | :--- | :--- |
| `sidecarUrl` | `127.0.0.1:8787`（ローカル HTTP） | ローカル `laya-mcp serve` エンドポイント（既定は loopback） |
| `requestTimeoutMs` | `30000` | 1 回の判定 HTTP リクエストタイムアウト（ms） |
| `lifecycle` | `never` | サイドカー管理モード：`never` / `attach` / `spawn` |
| `spawnCommand` | `laya-mcp serve` | `lifecycle: "spawn"` 時にサイドカーを起動するコマンド |
| `spawnTimeoutMs` | `20000` | 自動起動サイドカーの準備完了待ちタイムアウト（ms） |
| `logLevel` | `info` | プラグインログレベル（`debug` / `info` / `warn` / `error`） |

## セキュリティ境界・権限・既知の制限

- **宣言能力**：`network:egress`・`tools:register`・`subprocess`（`sidecarUrl` は既定で loopback `127.0.0.1` に限定）。
- **ローカル完結**：既定では `state` と重みはローカルのみに留まります。リモート URL へ変更する場合は利用者が通信暗号化と認証を管理してください。
- **実測上の注意**：`noul` 質問には必ず明確な `boundary` を指定してください。`confidence` は分布の集中度であり絶対精度ではありません。CPU フォールバック時は `degraded` 状態となります。自動言語検出は `en`/`fr`/`de`/`es`/`pt`/`it`/`nl` に対応。

## 互換性

DSH `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · サイドカー要件 Python `>=3.10` + PyTorch（約 650 MB 重み）· ライセンス `Apache-2.0`

## 拡張と応用

- 他プラグインから `ctx.inject(['laya'], ...)` で注入し、`ctx.laya.health()` に応じてローカル判定へ分岐できます。
- 同一 `state` に対する複数質問は 1 回の `laya_ask` にまとめることでエンコード負荷を削減できます。

## FAQ

- **`noul` の判定精度が低いのはなぜですか？** 明確な `boundary` 文字列を指定しているか確認してください。未指定だとランダムに近い出力になります。
- **`127.0.0.1:8787` に接続できない場合は？** `laya-mcp serve` が起動しているか確認するか、`lifecycle` を `spawn` にして `spawnCommand` を設定してください。
- **GPU がなくても動作しますか？** CPU フォールバックで動作しますが、ヘルスは `degraded` となり推論時間が増加します。

## エコシステムと相互運用

`dsh-laya` は PerryLink DSH プラグインファミリーの一員で、承認・トリアージ・ルーティング系プラグインにローカル低遅延判定を提供します。全カタログは [docs/family.md](docs/family.md) を参照してください。

## 開発とライセンス

```sh
pnpm install
pnpm run check
```

ライセンス：[Apache-2.0](LICENSE)。
