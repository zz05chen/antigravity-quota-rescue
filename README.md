# 🛟 Save Your Antigravity Quota — 拯救你的反重力额度，别让安全审核偷吃额度了

<p align="center">
  🌐 <strong>简体中文</strong> · <a href="./README.en.md">English</a> · <a href="./README.ja.md">日本語</a> · <a href="./README.ko.md">한국어</a> · <a href="./README.zh-TW.md">繁體中文</a> · <a href="./README.es.md">Español</a> · <a href="./README.fr.md">Français</a> · <a href="./README.pt.md">Português</a>
</p>

> **为什么你的 Google Antigravity 额度体感缩水了 ~40%？**  
> 不是官方暗砍了池子，而是尚未修复的公开 Bug **[`google-antigravity/antigravity-cli#1886`](https://github.com/google-antigravity/antigravity-cli/issues/1886)** —— 后台安全审查（Stage 3）会在你毫不知情的情况下，把 **25万–30万字符** 的整段会话轨迹重新送给大模型复审，**直接扣你的 5h 与周额度**，却完全不显示在本地对话记录和第三方统计面板里。
>
> **English TL;DR:** If your Antigravity Pro/Ultra 5h & weekly quota feels ~40%–50% smaller (even after the `4x` custom-agent multiplier in `#1890` was reverted on `2026-11-30`), the real culprit is still-open **[#1886](https://github.com/google-antigravity/antigravity-cli/issues/1886)** — invisible Stage-3 safety escalations (`severe_internal_risks_agy` → `gemini-4-hydrogen-sonar`) silently billing your quota. This drop-in ruleset + lean `direct-coder` agent does **not** bypass any safety check; it shrinks trajectory bloat, eliminates bursty tool calls that trigger 429 cascades, and recovers **+72% to +85%** usable coding quota across real 5-account benchmarks.

<p align="center">
  <img src="./assets/hero-quota-comparison.svg" alt="5个Pro账号规则前后额度实测对比图" width="100%" />
</p>

---

## 🔍 是谁偷吃了你的额度？（公开 Bug 拆解）

先把两条经常被混为一谈的官方事件彻底分清：

- **已修复 / 已回退**：自定义 Agent `4x` 扣费（[`antigravity-cli#1890`](https://github.com/google-antigravity/antigravity-cli/issues/1890)）已由官方于 **`2026-11-30`** 服务端热回退，目前自建智能体按正常 `1x` 计费。
- **至今未修复（真正元凶）**：后台安全复审隐形扣额度（[`antigravity-cli#1886`](https://github.com/google-antigravity/antigravity-cli/issues/1886)）截至 **`2026-12-04`** 仍为 **`open`** 状态（57+ 条社区实测，已打上 `bug` + `comp:billing/quota` 标签），Desktop `v2.35–v2.36` 与 CLI `v1.5.x`、Pro 与 Ultra 全中招。

<p align="center">
  <img src="./assets/stage3-mechanism-and-drop.svg" alt="三层安全审查流水线与触发频次对比图" width="100%" />
</p>

### 为什么平时完全感觉不到，额度却莫名少一半？

1. **只有极少数只读工具走本地白名单**：在 Antigravity 下，内置 `read_file` 走 Stage 1 本地白名单（**0 审查、0 延迟、\$0**）；而写/改文件、复杂 Shell、MCP 调用都会进 Stage 2（`sir_flash_lite`）云端预检。
2. **一触发 Stage 3 就“重吞整段历史”**：一旦连发碎命令/碎编辑把 Stage 2 刷出 `HTTP 429`，或在长会话里误触升级，系统会启动 Stage 3（`severe_internal_risks_agy` → `gemini-4-hydrogen-sonar`），把**整段 25万–30万字符的会话轨迹重发一遍**。
3. **扣你的额度，却不进你的账本**：这部分后台流量直接计入你的 5h / 周额度，但完全不写入 `transcript.jsonl`，所以第三方统计插件（如 `agy-capsule`）算出来的可用池子会直接腰斩 40%–50%。

---

## 📊 严格数据对照（100% 实测脱敏）

### 对照 1：同一批 5 个 `g1-pro-tier` 账号，规则前后真实周期对比

全部取自同一批 5 个 Pro 账号的本地账本（`可见主对话 API 折算花费 ÷ 服务端实际扣除百分比`），彻底排除换号差异：

| 账号 / 观察窗口 | 阶段 | 可见花费 / 服务端实扣 | 折算实际可用 5h 池 | 折算实际可用周池 | 相对满血基线 |
| :--- | :--- | :---: | :---: | :---: | :---: |
| **Pro #1** (`11/26` 周期) | 上规则前 | `$2.39 / 21.83%` | **\$10.96** | — | **-60.8%** |
| **Pro #1** (`11/29` 周期) | 上规则前 | `$8.14 / 58.64%` | **\$13.88** | — | **-50.4%** |
| **Pro #2** (`11/28` 周期) | 上规则前 | `$2.76 / 19.55%`（前35分仅\$5.7） | **\$14.10** | — | **-49.6%** |
| **Pro #3** (`11/29` 周期) | 上规则前 | `$13.16 / 78.23%` | **\$16.82** | — | **-39.9%** |
| **Pro #2** (`11/29 18:22` 结算) | 上规则前（32m 误触 12 次三审） | `$3.50 / 18.51%`（周 `$6.14 / 9.40%`） | **\$18.89** | **\$65.33** | **周缩水 -41.8%** |
| **Pro #1** (`12/01–12/03`, 6 周期) | **上规则后** | 6 周期均值（周 `$103.72 / 96.34%`） | **\$26.83** | **\$107.66** | ✅ 恢复正常 |
| **Pro #2** (`12/04`, 2 周期) | **上规则后** | 同一个曾掉到 \$14.1 的号（周 `$47.79 / 43.39%`） | **\$27.56** | **\$110.14** | ✅ 恢复正常 |
| **Pro #3** (`12/01–12/03`, 5 周期) | **上规则后** | 5 周期均值（周 `$109.85 / 96.11%`） | **\$27.60** | **\$114.29** | ✅ 恢复正常 |
| **Pro #4** (`11/30–12/03`, 5 周期) | **上规则后** | 5 周期均值（周 `$110.83 / 97.28%`） | **\$28.00** | **\$113.93** | ✅ 恢复正常 |
| **Pro #5** (`12/03–12/04`, 2 周期) | **上规则后** | 2 周期均值（周 `$27.51 / 23.80%`） | **\$29.26** | **\$115.60** | ✅ 恢复正常 |
| **汇总均值** | **前 → 后** | **5 个异常期 → 15+ 个完整周期** | **\$14.93 → \$27.62 (+85%)** | **\$65.33 → \$112.32 (+72%)** | **救回 ~40%–50% 额度** |

### 对照 2：`language_server.log` 真实安全审查日志统计

| 观测阶段 | 时长 | 工具调用 / 二审 | Stage-3 触发次数 | Stage-2→3 升级率 | 每小时触发 | 真实拦截数 |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| 上规则前长会话（`11/29`） | 32m | — / 52 | **12 次**（365 万字符） | **23.1%** | **22.5 / h** | 0（100% 误报） |
| 规则调优前重负载蜂群（`12/04`） | 1.6h | 2,102 / 618 | **37 次** | **5.99%** | **23.1 / h** | 0 |
| **上全局规则后重负载蜂群（`12/04`）** | **11.5h** | **4,434 / 1,604** | **33 次**（6 个整点为 0） | **2.06%** | **2.9 / h (-87.5%)** | **0** |
| **精简自建智能体 `direct-coder` 单兵** | **6m30s** | **7 / 7** | **0 次** | **0.0%** | **0** | **0** |

---

## ⚡ 进阶：搭配精简自建智能体（`direct-coder`）效果更强，几乎不触发三审

很多人不知道：官方在 `2026-11-30` 撤回 `#1890` 后，**自建精简主智能体不仅不再多扣费，反而比官方默认 Agent 更省、更稳、更难触发三审**。

<p align="center">
  <img src="./assets/agent-benchmark.svg" alt="精简自建智能体 direct-coder vs 官方默认 Agent 同任务对比图" width="100%" />
</p>

| 实测指标（均运行于 `Gemini 4 Neon High`） | 精简自建 `direct-coder` | 官方默认 Agent | 实测变化 |
| :--- | :---: | :---: | :---: |
| 首轮初始上下文（Init Input Tokens） | **13,641** | ~21,000+ | **-35%** |
| 总步数 / 模型轮次 | **17 步 / 8 轮** | 37 步 / 9 轮 | 步数 **-54%** |
| 工具调用次数 | **7 次** | 26 次 | **-73%** |
| Stage-2 预检次数（`sir_flash_lite`） | **7 次**（0 次 429） | 17 次 | **-59%** |
| **Stage-3 重型三审（`severe_internal_risks_agy`）** | **0 次** | 3 次（同任务对照组） | **0 触发** |
| 未命中缓存输入（Uncached In） | **66,487** | 84,191 | **-21.0%** |
| 缓存读取输入（Cache Read） | **311,423** | 444,159 | **-29.9%** |
| 输出 Token（Output） | **44,648** | 49,136 | **-9.1%** |
| 总耗时 | **6m 30s** | 7m 28s | **-13%** |

**为什么自建薄壳智能体 + 全局规则几乎不会触发三审？**
1. **首轮轻 35%**：去掉官方默认大段冗余引导提示词，不挂载单兵用不到的蜂群工具，会话轨迹增长慢得多。
2. **工具调用砍 73%**：优先零预检 `read_file`、合并写/检动作，二审流量直接砍半，彻底远离 `HTTP 429` 级联悬崖。
3. **单一规则源（SSOT）零重复**：`direct-coder` 仅保留 2 行薄壳说明，与官方 `Main Agent` 共享同一套全局规则，维护零负担，需要 `/swarm` 时随时切回官方 `Main Agent`。

---

## 🚀 30 秒快速安装

### 第一步：安装核心止血规则（必装，零插件依赖）

复制 `rules/` 下的 2 份规则到全局规则目录，对所有新旧对话**立即生效**：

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

### 第二步：安装精简自建智能体 `direct-coder`（强烈推荐，几乎 0 三审）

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

重启或新建对话时，在输入框旁的 Agent 下拉框选择 **`direct-coder`** 即可使用（需要 `/swarm` 多智能体协作时切回官方 `Main Agent` 即可）。

### 第三步：可选增强组件（按需）

| 文件 | 适用人群 | 安装位置 |
| :--- | :--- | :--- |
| [extras/agy-fast/AGENTS.local.md](extras/agy-fast/AGENTS.local.md) | 安装了 `agy-fast` MCP 插件的用户（将 N 次编辑/校验合并为 1 次预检） | `~/.gemini/config/plugins/agy-fast/rules/AGENTS.local.md` |
| [extras/hooks/context-compact-guard.mjs](extras/hooks/context-compact-guard.mjs) | 搭配 `agy-capsule` 插件，上下文达到 `200k` / `75%` 自动提醒 `/compact` | 脚本放 `~/.gemini/config/scripts/`，参考 [hooks.example.json](extras/hooks/hooks.example.json) 合并进 `~/.gemini/config/hooks.json` |

---

## 🛡️ 合规说明

- 本项目**不修改客户端程序、不破解或关闭任何平台安全审核机制**。
- 所有规则均为标准工程卫生实践：控制单会话上下文水位、优先本地只读工具、合并零碎操作防限流、杜绝无效重构空转。
- 即便官方后续彻底修复 `#1886`，这套规则与 `direct-coder` 依然能稳定为你省下 20%–35% 的主模型 Token 与等待时间。

## License

[MIT](LICENSE)
