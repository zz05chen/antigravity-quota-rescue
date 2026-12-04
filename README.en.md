# 🛟 Save Your Antigravity Quota — Stop Background Safety Reviews From Eating Your Pool

<p align="center">
  🌐 <a href="./README.md">简体中文</a> · <strong>English</strong> · <a href="./README.ja.md">日本語</a> · <a href="./README.ko.md">한국어</a> · <a href="./README.zh-TW.md">繁體中文</a> · <a href="./README.es.md">Español</a> · <a href="./README.fr.md">Français</a> · <a href="./README.pt.md">Português</a>
</p>

> **Why does your Google Antigravity quota suddenly feel ~40%–50% smaller?**  
> Google did **not** silently nerf the pool. The real culprit is still-open public bug **[`google-antigravity/antigravity-cli#1886`](https://github.com/google-antigravity/antigravity-cli/issues/1886)** — background Stage-3 safety monitors silently re-send **250k–300k characters** of your entire conversation trajectory to a heavy reviewer model, **billing directly against your 5h & weekly quota** while leaving zero trace in `transcript.jsonl` or third-party quota trackers.
>
> This drop-in ruleset + lean custom agent (`direct-coder`) does **not** bypass or patch any safety check. By keeping context lean, preferring zero-review local `read_file`, and batching edits away from `HTTP 429` cascades, it recovered **+72% to +85%** effective usable coding quota across 5 real Pro accounts.

<p align="center">
  <img src="./assets/en/hero-quota-comparison.svg" alt="5 Pro Accounts Quota Benchmark Before vs After Rules" width="100%" />
</p>

---

## 🔍 Who Is Eating Your Quota? (Official Bug Breakdown)

First, separate two incidents frequently conflated on X / Reddit / Discord:

- **Fixed / Reverted**: The `4x` custom-agent billing multiplier ([`antigravity-cli#1890`](https://github.com/google-antigravity/antigravity-cli/issues/1890)) was **reverted server-side on `2026-11-30`**. Custom agents now bill at normal `1x`.
- **Still Open (The Real Culprit)**: Invisible billing from background safety escalations ([`antigravity-cli#1886`](https://github.com/google-antigravity/antigravity-cli/issues/1886)) remains **`open`** as of **`2026-12-04`** (57+ community confirmations, labeled `bug` + `comp:billing/quota`), affecting Desktop `v2.35–v2.36`, CLI `v1.5.x`, and both Pro & Ultra tiers.

<p align="center">
  <img src="./assets/en/stage3-mechanism-and-drop.svg" alt="3-Stage Safety Pipeline and Stage-3 Hourly Trigger Drop" width="100%" />
</p>

### Why You Never Notice It Until Half Your Pool Vanishes

1. **Only a tiny local allowlist avoids cloud review**: Built-in `read_file` passes Stage 1 (`agy_tool_safety`: **0 cloud review, ~0.1ms, \$0**). File edits, shell commands, and MCP calls hit Stage 2 (`sir_flash_lite`) cloud pre-checks.
2. **Stage-3 escalation re-ingests your whole session**: Bursty micro-edits or rapid short shell calls trip `HTTP 429` on Stage 2 — or trigger long-trajectory false positives — escalating to Stage 3 (`severe_internal_risks_agy` → `gemini-4-hydrogen-sonar`), which re-sends **250k–300k chars** of full history.
3. **Billed to your quota, invisible in your ledger**: That hidden traffic deducts straight from your 5h & weekly pools but never writes to `transcript.jsonl`, making tools like `agy-capsule` show a ~40%–50% effective pool collapse.

---

## 📊 Strict Empirical Benchmarks (100% Real, Anonymized)

### Benchmark 1: Same 5 `g1-pro-tier` Accounts — Before vs After Rules

All figures come from the **exact same 5 Pro accounts** (`Visible Main-Chat API Spend ÷ Actual Server Quota % Deducted`), ruling out account variance:

| Account / Window | Phase | Visible Spend / Server % | Effective 5h Pool | Effective Weekly Pool | vs Healthy Baseline |
| :--- | :--- | :---: | :---: | :---: | :---: |
| **Pro #1** (`11/26`) | Before Rules | `$2.39 / 21.83%` | **\$10.96** | — | **-60.8%** |
| **Pro #1** (`11/29`) | Before Rules | `$8.14 / 58.64%` | **\$13.88** | — | **-50.4%** |
| **Pro #2** (`11/28`) | Before Rules | `$2.76 / 19.55%` (first 35m: \$5.7) | **\$14.10** | — | **-49.6%** |
| **Pro #3** (`11/29`) | Before Rules | `$13.16 / 78.23%` | **\$16.82** | — | **-39.9%** |
| **Pro #2** (`11/29 18:22`) | Before Rules (12 Stage-3 in 32m) | `$3.50 / 18.51%` (Wk `$6.14 / 9.40%`) | **\$18.89** | **\$65.33** | **Weekly -41.8%** |
| **Pro #1** (`12/01–12/03`, 6 cyc) | **After Rules** | 6-cycle avg (Wk `$103.72 / 96.34%`) | **\$26.83** | **\$107.66** | ✅ Restored |
| **Pro #2** (`12/04`, 2 cyc) | **After Rules** | Same account as \$14.1 (Wk `$47.79 / 43.39%`) | **\$27.56** | **\$110.14** | ✅ Restored |
| **Pro #3** (`12/01–12/03`, 5 cyc) | **After Rules** | 5-cycle avg (Wk `$109.85 / 96.11%`) | **\$27.60** | **\$114.29** | ✅ Restored |
| **Pro #4** (`11/30–12/03`, 5 cyc) | **After Rules** | 5-cycle avg (Wk `$110.83 / 97.28%`) | **\$28.00** | **\$113.93** | ✅ Restored |
| **Pro #5** (`12/03–12/04`, 2 cyc) | **After Rules** | 2-cycle avg (Wk `$27.51 / 23.80%`) | **\$29.26** | **\$115.60** | ✅ Restored |
| **Overall Mean** | **Before → After** | **5 Degraded → 15+ Full Cycles** | **\$14.93 → \$27.62 (+85%)** | **\$65.33 → \$112.32 (+72%)** | **~40–50% Saved** |

### Benchmark 2: `language_server.log` Stage-3 Escalation Rate

| Observation Phase | Duration | Tool Calls / Stage-2 | Stage-3 Triggers | S2→S3 Rate | Triggers / Hour | True Security Blocks |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| Before Rules · Long Session (`11/29`) | 32m | — / 52 | **12** (3.65M chars) | **23.1%** | **22.5 / h** | 0 (100% false positive) |
| Pre-Tune · Heavy Swarm (`12/04`) | 1.6h | 2,102 / 618 | **37** | **5.99%** | **23.1 / h** | 0 |
| **After Rules · Heavy Swarm (`12/04`)** | **11.5h** | **4,434 / 1,604** | **33** (6 full hrs at 0) | **2.06%** | **2.9 / h (-87.5%)** | **0** |
| **Lean Custom Agent `direct-coder` (Solo)** | **6m30s** | **7 / 7** | **0** | **0.0%** | **0** | **0** |

---

## ⚡ Level Up: Pair With Lean Custom Agent (`direct-coder`) for Near-Zero Stage-3

Now that `#1890` (`4x` custom-agent billing) is reverted, a thin custom main agent is **cheaper, faster, and stays well below Stage-3 escalation thresholds**:

<p align="center">
  <img src="./assets/en/agent-benchmark.svg" alt="direct-coder vs Official Default Agent Benchmark" width="100%" />
</p>

| Metric (`Gemini 4 Neon High`, Same Complex Task) | Lean `direct-coder` | Official Default Agent | Delta |
| :--- | :---: | :---: | :---: |
| Initial Context (`Init Input Tokens`) | **13,641** | ~21,000+ | **-35%** |
| Total Steps / Turns | **17 steps / 8 turns** | 37 steps / 9 turns | Steps **-54%** |
| Total Tool Calls | **7** | 26 | **-73%** |
| Stage-2 Pre-Checks (`sir_flash_lite`) | **7** (0 HTTP 429) | 17 | **-59%** |
| **Stage-3 Heavy Reviews (`severe_internal_risks_agy`)** | **0** | 3 (comparable control) | **0 triggers** |
| Uncached Input Tokens | **66,487** | 84,191 | **-21.0%** |
| Cache Read Tokens | **311,423** | 444,159 | **-29.9%** |
| Output Tokens | **44,648** | 49,136 | **-9.1%** |
| Total Runtime | **6m 30s** | 7m 28s | **-13%** |

---

## 🚀 30-Second Quick Install

### Step 1: Core Drop-In Hygiene Rules (Required, Zero Plugins)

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

### Step 2: Lean Custom Agent `direct-coder` (Strongly Recommended)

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

Select **`direct-coder`** in the chat Agent dropdown for solo coding (switch back to official `Main Agent` whenever you need `/swarm`).

### Step 3: Optional Extras

| File | For Whom | Install Path |
| :--- | :--- | :--- |
| [extras/agy-fast/AGENTS.local.md](extras/agy-fast/AGENTS.local.md) | `agy-fast` MCP plugin users (batches N edits/checks into 1 pre-check) | `~/.gemini/config/plugins/agy-fast/rules/AGENTS.local.md` |
| [extras/hooks/context-compact-guard.mjs](extras/hooks/context-compact-guard.mjs) | `agy-capsule` users — auto-reminds `/compact` at `200k` / `75%` | Copy to `~/.gemini/config/scripts/`, merge [hooks.example.json](extras/hooks/hooks.example.json) into `~/.gemini/config/hooks.json` |

---

## 🛡️ Compliance Notice

- This project **does not patch the client, spoof credentials, or disable any safety monitor**.
- Every rule is standard engineering hygiene: control context bloat, prefer zero-overhead local reads, batch repetitive writes, and avoid unnecessary churn.
- Even after `#1886` is fixed upstream, this setup continues saving **20%–35%** in primary model tokens and wait time.

## License

[MIT](LICENSE)
