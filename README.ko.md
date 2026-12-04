# 🛟 Save Your Antigravity Quota — 백그라운드 안전 심사의 숨은 할당량 소모 막기

<p align="center">
  🌐 <a href="./README.md">简体中文</a> · <a href="./README.en.md">English</a> · <a href="./README.ja.md">日本語</a> · <strong>한국어</strong> · <a href="./README.zh-TW.md">繁體中文</a> · <a href="./README.es.md">Español</a> · <a href="./README.fr.md">Français</a> · <a href="./README.pt.md">Português</a>
</p>

> **Google Antigravity 할당량(5시간/주간 풀)이 갑자기 40%~50% 줄어든 이유**  
> 공식 몰래 너프가 아닙니다. 진짜 원인은 아직 수정되지 않은 공개 버그 **[`google-antigravity/antigravity-cli#1886`](https://github.com/google-antigravity/antigravity-cli/issues/1886)** 입니다. 백그라운드 Stage-3 안전 심사가 사용자 모르게 **25만~30만 자**의 전체 대화 이력을 재전송해 **5시간 및 주간 할당량에서 직접 차감**하지만, 로컬 `transcript.jsonl`이나 통계 플러그인에는 전혀 기록되지 않습니다.
>
> 본 글로벌 규칙 + 경량 커스텀 에이전트(`direct-coder`)는 안전 심사를 우회하거나 클라이언트를 변조하지 않습니다. 컨텍스트 비대화와 자잘한 호출로 인한 `HTTP 429` 연쇄를 방지하여, 동일 Pro 5개 계정 실측 기준 **+72% ~ +85%** 의 실질 할당량을 복구했습니다.

<p align="center">
  <img src="./assets/en/hero-quota-comparison.svg" alt="5 Pro Accounts Quota Benchmark Before vs After Rules" width="100%" />
</p>

---

## 🔍 원인 정리 (`#1890` vs `#1886`)

- **수정/롤백 완료**: 커스텀 에이전트 `4x` 과금([`antigravity-cli#1890`](https://github.com/google-antigravity/antigravity-cli/issues/1890))은 **`2026-11-30`** 서버 측에서 롤백되어 현재 정상 `1x`로 과금됩니다.
- **미수정 상태 (진짜 원인)**: 백그라운드 안전 심사 비가시 과금([`antigravity-cli#1886`](https://github.com/google-antigravity/antigravity-cli/issues/1886))은 **`2026-12-04`** 기준 여전히 **`open`** 상태(57+건 커뮤니티 제보, `bug` + `comp:billing/quota`)이며 Desktop `v2.35–v2.36`, CLI `v1.5.x`, Pro 및 Ultra 모두 영향을 받습니다.

<p align="center">
  <img src="./assets/en/stage3-mechanism-and-drop.svg" alt="3-Stage Safety Pipeline and Stage-3 Hourly Trigger Drop" width="100%" />
</p>

### 왜 체감 없이 할당량만 반토막 날까?

1. **로컬 화이트리스트는 극소수만 통과**: 내장 `read_file`은 Stage 1(`agy_tool_safety`: **0 심사, 0 지연, \$0**)이지만, 파일 수정/셸/MCP 호출은 모두 Stage 2(`sir_flash_lite`) 클라우드 사전 심사를 거칩니다.
2. **Stage 3 승격 시 전체 이력 재전송**: 자잘한 수정·짧은 명령 연타로 Stage 2에서 `HTTP 429`가 터지면 Stage 3(`severe_internal_risks_agy` → `gemini-4-hydrogen-sonar`)로 승격되어 **25만~30만 자 전체 이력을 재심사**합니다.
3. **할당량만 차감, 로컬 장부에는 0 기록**: 실제 5h/주간 한도는 깎이지만 `transcript.jsonl`에는 남지 않아 할당량 풀이 40%~50% 축소된 것처럼 보입니다.

---

## 📊 실측 벤치마크 비교 (동일 5개 Pro 계정, 익명화)

| 측정 항목 | 규칙 적용 전 (`11/26–11/29`) | 규칙 적용 후 (`11/30–12/04`, 15+주기) | 변화 |
| :--- | :---: | :---: | :---: |
| 5시간 실질 가용 풀 평균 | **\$14.93** (최저 \$10.96 / 순간 \$5.7) | **\$27.62** (\$26.83–\$29.26) | **+85% 복구** |
| 주간 실질 가용 풀 평균 | **\$65.33** (-41.8% 축소) | **\$112.32** (\$107.66–\$115.60) | **+72% 복구** |
| Stage-3 시간당 트리거 (`language_server.log`) | **22.5–23.1 회/h** (실제 차단 0건) | **2.9 회/h** (`direct-coder`: **0회**) | **-87.5% ~ 0회** |

---

## ⚡ 경량 커스텀 에이전트 `direct-coder` 동일 작업 비교

<p align="center">
  <img src="./assets/en/agent-benchmark.svg" alt="direct-coder vs Official Default Agent Benchmark" width="100%" />
</p>

`Gemini 4 Neon High` 동일 복잡 작업 실측: **초기 컨텍스트 -35%**(`13.6K` vs `~21K+`), **도구 호출 -73%**(`7회` vs `26회`), **Stage-2 사전 심사 -59%**(`7회` vs `17회`), **Stage-3 중량 심사 0회**, **캐시 읽기 -29.9%**, **총 소요 시간 -13% 단축**.

---

## 🚀 30초 빠른 설치

```powershell
# Windows (PowerShell) — 1단계 핵심 규칙 + 2단계 direct-coder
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

채팅 입력창의 Agent 드롭다운에서 **`direct-coder`** 를 선택하면 바로 적용됩니다(`/swarm` 필요 시 공식 `Main Agent`로 전환). 선택 사항으로 `extras/agy-fast/AGENTS.local.md` 와 `extras/hooks/context-compact-guard.mjs` 도 포함되어 있습니다.

---

## 🛡️ 준수 사항 & 라이선스

- 클라이언트 변조나 안전 심사 우회 기능은 전혀 없으며, 순수 엔지니어링 위생 규칙입니다.
- 향후 `#1886`이 공식 수정된 이후에도 메인 모델 토큰과 대기 시간을 **20%~35%** 지속적으로 절감합니다.
- License: [MIT](LICENSE)
