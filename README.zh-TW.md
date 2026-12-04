# 🛟 Save Your Antigravity Quota — 拯救你的反重力額度，別讓背景安全審核偷吃額度了

<p align="center">
  🌐 <a href="./README.md">简体中文</a> · <a href="./README.en.md">English</a> · <a href="./README.ja.md">日本語</a> · <a href="./README.ko.md">한국어</a> · <strong>繁體中文</strong> · <a href="./README.es.md">Español</a> · <a href="./README.fr.md">Français</a> · <a href="./README.pt.md">Português</a>
</p>

> **為什麼你的 Google Antigravity 額度體感縮水了約 40%–50%？**  
> 不是官方暗砍額度池，而是尚未修復的公開 Bug **[`google-antigravity/antigravity-cli#1886`](https://github.com/google-antigravity/antigravity-cli/issues/1886)** —— 背景第三層安全審查（Stage 3）會在你毫不知情的情況下，把 **25萬–30萬字元** 的整段對話軌跡重送給大模型複審，**直接扣你的 5h 與週額度**，卻完全不寫入本地 `transcript.jsonl` 或第三方統計面板。
>
> 本專案的全局規則＋精簡自建智能體（`direct-coder`）**不修改用戶端、不繞過任何安全審核**；透過控制上下文膨脹、優先使用本地零預檢 `read_file`、合併零碎編輯避開 `HTTP 429` 限流級聯，在同一批 5 個 Pro 帳號實測中成功救回 **+72% 至 +85%** 的實際可用開發額度。

<p align="center">
  <img src="./assets/en/hero-quota-comparison.svg" alt="5 Pro Accounts Quota Benchmark Before vs After Rules" width="100%" />
</p>

---

## 🔍 到底是誰偷吃了你的額度？（#1890 與 #1886 拆解）

先把社群裡經常混為一談的兩條官方事件徹底分清：

- **已修復 / 已回退**：自訂 Agent `4x` 扣費（[`antigravity-cli#1890`](https://github.com/google-antigravity/antigravity-cli/issues/1890)）已由官方於 **`2026-11-30`** 伺服器端熱回退，目前自建智能體按正常 `1x` 計費。
- **至今未修復（真正元兇）**：背景安全複審隱形扣額度（[`antigravity-cli#1886`](https://github.com/google-antigravity/antigravity-cli/issues/1886)）截至 **`2026-12-04`** 仍為 **`open`**（57+ 則社群實測，標記 `bug` + `comp:billing/quota`），Desktop `v2.35–v2.36`、CLI `v1.5.x`、Pro 與 Ultra 全面受影響。

<p align="center">
  <img src="./assets/en/stage3-mechanism-and-drop.svg" alt="3-Stage Safety Pipeline and Stage-3 Hourly Trigger Drop" width="100%" />
</p>

### 為什麼平常毫無感覺，額度卻莫名腰斬？

1. **僅極少數唯讀工具走本地白名單**：內建 `read_file` 走 Stage 1 本地白名單（`agy_tool_safety`：**0 審查、0 延遲、\$0**）；而編輯檔案、Shell 指令與 MCP 呼叫全數進入 Stage 2（`sir_flash_lite`）雲端預檢。
2. **觸發 Stage 3 就會「重吞整段歷史」**：頻繁零碎編輯或連發短指令將 Stage 2 刷出 `HTTP 429`，或長對話誤觸升級時，系統會啟動 Stage 3（`severe_internal_risks_agy` → `gemini-4-hydrogen-sonar`），將 **25萬–30萬字元** 的整段歷史重發一遍。
3. **只扣額度、不記本地帳本**：這筆隱藏流量直接扣除你的 5h／週額度，但完全不進 `transcript.jsonl`，因此統計插件（如 `agy-capsule`）算出的可用池直接腰斬 40%–50%。

---

## 📊 嚴格實測數據對照（同一批 5 個 Pro 帳號・脫敏）

| 實測指標（同一批 `g1-pro-tier` 5 帳號） | 上規則前 (`11/26–11/29`) | 上規則後 (`11/30–12/04`, 15+週期) | 實測變化 |
| :--- | :---: | :---: | :---: |
| 5h 實際可用額度池均值 | **\$14.93**（最低 \$10.96／瞬時 \$5.7） | **\$27.62**（\$26.83–\$29.26） | **+85% 恢復** |
| Weekly 週可用額度池均值 | **\$65.33**（縮水 -41.8%） | **\$112.32**（\$107.66–\$115.60） | **+72% 恢復** |
| `language_server.log` 每小時三審觸發 | **22.5–23.1 次/h**（真實攔截 0 次） | **2.9 次/h**（`direct-coder`：**0 次**） | **-87.5% 至 0 觸發** |

---

## ⚡ 進階：搭配精簡自建智能體 `direct-coder` 幾乎 0 三審

<p align="center">
  <img src="./assets/en/agent-benchmark.svg" alt="direct-coder vs Official Default Agent Benchmark" width="100%" />
</p>

同模型（`Gemini 4 Neon High`）、同複雜任務實測：**首輪上下文 -35%**（`13.6K` vs `~21K+`）、**工具呼叫 -73%**（`7 次` vs `26 次`）、**Stage-2 預檢 -59%**（`7 次` vs `17 次`）、**Stage-3 重型三審 0 次**、**快取讀取 -29.9%**、**總耗時快 13%**。

---

## 🚀 30 秒快速安裝

```powershell
# Windows (PowerShell) — 步驟一：核心止血規則 + 步驟二：direct-coder
New-Item -ItemType Directory -Force "$env:USERPROFILE\.gemini\config\rules" | Out-Null
Copy-Item .\rules\*.md "$env:USERPROFILE\.gemini\config\rules\"
New-Item -ItemType Directory -Force "$env:USERPROFILE\.gemini\config\agents\direct-coder" | Out-Null
Copy-Item .\extras\direct-coder\agent.md "$env:USERPROFILE\.gemini\config\agents\direct-coder\agent.md"
```

```bash
# macOS / Linux
mkdir -p ~/.gemini/config/rules ~/.gemini/config/agents/direct-coder
cp rules/01-context-and-tool-hygiene.md rules/02-direct-execution.md ~/.gemini/config/rules/
cp extras/direct-coder/agent.md ~/.gemini/config/agents/direct-coder/agent.md
```

新建對話於輸入框旁下拉選單選擇 **`direct-coder`** 即可（需要 `/swarm` 時再切回官方 `Main Agent`）。選配增強另有 `extras/agy-fast/AGENTS.local.md` 與 `extras/hooks/context-compact-guard.mjs`。

---

## 🛡️ 合規說明與授權

- 本專案**不修改用戶端、不破解或關閉任何安全審核機制**，皆為標準工程衛生規範。
- 即使未來官方修復 `#1886`，此配置仍可長期為你省下 **20%–35%** 主模型 Token 與等待時間。
- License: [MIT](LICENSE)
