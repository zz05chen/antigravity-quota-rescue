# 🛟 Save Your Antigravity Quota — バックグラウンド安全審査によるクォータ消費を止める

<p align="center">
  🌐 <a href="./README.md">简体中文</a> · <a href="./README.en.md">English</a> · <strong>日本語</strong> · <a href="./README.ko.md">한국어</a> · <a href="./README.zh-TW.md">繁體中文</a> · <a href="./README.es.md">Español</a> · <a href="./README.fr.md">Français</a> · <a href="./README.pt.md">Português</a>
</p>

> **Google Antigravity の利用枠（5時間枠・週間枠）が急に約 40%〜50% 減ったように感じる理由**  
> 公式がサイレント減量したわけではありません。真の原因は現在も未修正の公開バグ **[`google-antigravity/antigravity-cli#1886`](https://github.com/google-antigravity/antigravity-cli/issues/1886)** です。バックグラウンドの第3層安全審査（Stage 3）が、ユーザーの知らない間に **25万〜30万文字** もの会話履歴全体を再送信し、**5時間枠と週間枠から直接課金**しているにもかかわらず、`transcript.jsonl` や外部計測ツールには一切記録されません。
>
> 本リポジトリのグローバルルール＋軽量カスタムエージェント（`direct-coder`）は、安全審査を回避・改ざんしません。コンテキスト肥大化と細切れツール呼び出しによる `HTTP 429` 連鎖を防ぐだけで、同一 Pro 5アカウント実測で **+72%〜+85%** の実質クォータを回復しました。

<p align="center">
  <img src="./assets/en/hero-quota-comparison.svg" alt="5 Pro Accounts Quota Benchmark Before vs After Rules" width="100%" />
</p>

---

## 🔍 原因の切り分け（#1890 と #1886 の違い）

SNS で混同されやすい 2 つの問題をまず分離します：

- **修正・ロールバック済み**：カスタムエージェント `4x` 課金（[`antigravity-cli#1890`](https://github.com/google-antigravity/antigravity-cli/issues/1890)）は **`2026-11-30`** にサーバー側でロールバック済み。現在は通常の `1x` 課金です。
- **現在も未修正（真犯人）**：バックグラウンド安全審査の不可視課金（[`antigravity-cli#1886`](https://github.com/google-antigravity/antigravity-cli/issues/1886)）は **`2026-12-04`** 時点で依然 **`open`**（57件以上の実測報告、`bug` + `comp:billing/quota`）。Desktop `v2.35–v2.36`・CLI `v1.5.x`・Pro / Ultra 全環境が影響を受けます。

<p align="center">
  <img src="./assets/en/stage3-mechanism-and-drop.svg" alt="3-Stage Safety Pipeline and Stage-3 Hourly Trigger Drop" width="100%" />
</p>

### なぜ気づかないうちに枠が半減するのか？

1. **ローカル許可リストを通るのは一部のみ**：内蔵 `read_file` は Stage 1（`agy_tool_safety`：**クラウド審査なし・0遅延・\$0**）を通過しますが、編集・シェル・MCP 呼び出しはすべて Stage 2（`sir_flash_lite`）のクラウド事前審査に入ります。
2. **Stage 3 昇格で全履歴を再送信**：細かい編集や短いコマンドを連発して Stage 2 で `HTTP 429` を踏むと Stage 3（`severe_internal_risks_agy` → `gemini-4-hydrogen-sonar`）へ昇格し、**25万〜30万文字の会話全体を再審査**します。
3. **枠だけ減ってログに残らない**：この裏トラフィックは 5時間枠・週間枠を直接消費しますが、`transcript.jsonl` に記録されないため、計測パネル上では利用枠が 40%〜50% 縮小したように見えます。

---

## 📊 厳密な実測データ比較（同一 5 Pro アカウント・匿名化済み）

### 比較 1：同一 `g1-pro-tier` 5 アカウントの導入前後

| 指標（同一 5 Pro アカウント実測） | ルール導入前 (`11/26–11/29`) | ルール導入後 (`11/30–12/04`, 15+周期) | 変化 |
| :--- | :---: | :---: | :---: |
| 5時間枠 実質利用可能額（平均） | **\$14.93**（最低 \$10.96 / 瞬間 \$5.7） | **\$27.62**（\$26.83–\$29.26） | **+85% 回復** |
| 週間枠 実質利用可能額（平均） | **\$65.33**（-41.8% 縮小） | **\$112.32**（\$107.66–\$115.60） | **+72% 回復** |
| `11/29` 32分間の誤検知実録 | Stage-3 **12回**（365万文字・実リスク0） | — | **100% 誤検知** |

### 比較 2：`language_server.log` の Stage-3 発生頻度

| 計測フェーズ | 時間 | Stage-3 発生回数 | 1時間あたり頻度 | 実際の危険ブロック |
| :--- | :---: | :---: | :---: | :---: |
| 導入前・長時間セッション (`11/29`) | 32m | **12 回** | **22.5 回/h** | 0 |
| 調整前・高負荷 Swarm (`12/04`) | 1.6h | **37 回** | **23.1 回/h** | 0 |
| **ルール導入後・高負荷 Swarm (`12/04`)** | **11.5h** | **33 回**（うち6時間帯は0回） | **2.9 回/h (-87.5%)** | **0** |
| **軽量カスタム `direct-coder` 単体** | **6m30s** | **0 回** | **0** | **0** |

---

## ⚡ 軽量カスタムエージェント `direct-coder` でほぼ 0 トリガー

`#1890` 撤回後は、軽量カスタムエージェントの方が公式デフォルトより圧倒的に低コストかつ高速です：

<p align="center">
  <img src="./assets/en/agent-benchmark.svg" alt="direct-coder vs Official Default Agent Benchmark" width="100%" />
</p>

- **初期コンテキスト -35%**（`13.6K` vs `~21K+`）
- **ツール呼び出し -73%**（`7回` vs `26回`）・**Stage-2 事前審査 -59%**（`7回` vs `17回`）
- **Stage-3 重度審査：0 回**（対照群 3 回）・**キャッシュ読込 -29.9%**・**実行時間 -13%**

---

## 🚀 30秒クイックインストール

### Step 1：必須グローバルルール（プラグイン不要・即時反映）

```powershell
# Windows (PowerShell)
New-Item -ItemType Directory -Force "$env:USERPROFILE\.gemini\config\rules" | Out-Null
Copy-Item .\rules\*.md "$env:USERPROFILE\.gemini\config\rules\"
```

```bash
# macOS / Linux
mkdir -p ~/.gemini/config/rules
cp rules/01-context-and-tool-hygiene.md rules/02-direct-execution.md ~/.gemini/config/rules/
```

### Step 2：軽量カスタムエージェント `direct-coder`（推奨）

```powershell
# Windows (PowerShell)
New-Item -ItemType Directory -Force "$env:USERPROFILE\.gemini\config\agents\direct-coder" | Out-Null
Copy-Item .\extras\direct-coder\agent.md "$env:USERPROFILE\.gemini\config\agents\direct-coder\agent.md"
```

```bash
# macOS / Linux
mkdir -p ~/.gemini/config/agents/direct-coder
cp extras/direct-coder/agent.md ~/.gemini/config/agents/direct-coder/agent.md
```

チャット入力欄の Agent ドロップダウンから **`direct-coder`** を選択してください（`/swarm` を使う時のみ公式 `Main Agent` へ切替）。オプションとして `extras/agy-fast/AGENTS.local.md` と `extras/hooks/context-compact-guard.mjs` も同梱しています。

---

## 🛡️ コンプライアンスとライセンス

- クライアント改変や安全審査の無効化・回避は一切行いません。すべて標準的なエンジニアリング衛生ルールです。
- 公式が `#1886` を完全修正した後も、通常トークンと待機時間を **20%〜35%** 継続節約できます。
- License: [MIT](LICENSE)
