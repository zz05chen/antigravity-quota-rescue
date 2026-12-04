# 🛟 Save Your Antigravity Quota — Pare as revisões de segurança em segundo plano de devorar sua cota

<p align="center">
  🌐 <a href="./README.md">简体中文</a> · <a href="./README.en.md">English</a> · <a href="./README.ja.md">日本語</a> · <a href="./README.ko.md">한국어</a> · <a href="./README.zh-TW.md">繁體中文</a> · <a href="./README.es.md">Español</a> · <a href="./README.fr.md">Français</a> · <strong>Português</strong>
</p>

> **Por que sua cota do Google Antigravity parece ter encolhido cerca de 40%–50%?**  
> Não foi um corte silencioso oficial. O verdadeiro culpado é um bug público ainda aberto: **[`google-antigravity/antigravity-cli#1886`](https://github.com/google-antigravity/antigravity-cli/issues/1886)** — revisores de segurança Stage 3 em segundo plano reenviam silenciosamente **250k–300k caracteres** de todo o histórico da conversa para um modelo pesado, **descontando diretamente da sua cota de 5h e semanal** sem registrar nada em `transcript.jsonl` nem em painéis de terceiros.
>
> Este conjunto de regras + agente enxuto (`direct-coder`) **não burla nem modifica nenhum sistema de segurança**. Ao conter o crescimento do contexto, priorizar `read_file` local (0 revisão na nuvem) e agrupar edições longe de cascatas `HTTP 429`, recuperou **+72% a +85%** de cota útil real em 5 contas Pro.

<p align="center">
  <img src="./assets/en/hero-quota-comparison.svg" alt="5 Pro Accounts Quota Benchmark Before vs After Rules" width="100%" />
</p>

---

## 🔍 O que está consumindo sua cota? (`#1890` vs `#1886`)

- **Já corrigido / revertido**: O multiplicador `4x` para agentes personalizados ([`antigravity-cli#1890`](https://github.com/google-antigravity/antigravity-cli/issues/1890)) foi **revertido no servidor em `2026-11-30`**. Agora cobram `1x` normalmente.
- **Ainda aberto (culpado real)**: A cobrança invisível por escalonamento de segurança em segundo plano ([`antigravity-cli#1886`](https://github.com/google-antigravity/antigravity-cli/issues/1886)) continua **`open`** em **`2026-12-04`** (57+ relatos da comunidade, tags `bug` + `comp:billing/quota`), afetando Desktop `v2.35–v2.36`, CLI `v1.5.x`, além dos planos Pro e Ultra.

<p align="center">
  <img src="./assets/en/stage3-mechanism-and-drop.svg" alt="3-Stage Safety Pipeline and Stage-3 Hourly Trigger Drop" width="100%" />
</p>

### Por que metade da cota some sem você perceber?

1. **Apenas leitura local passa direto**: `read_file` nativo passa pelo Stage 1 (`agy_tool_safety`: **0 revisão na nuvem, ~0.1ms, \$0**), enquanto edições, comandos Shell e chamadas MCP passam pela pré-verificação Stage 2 (`sir_flash_lite`).
2. **Stage 3 reenvia toda a sessão**: Rajadas de micro-edições ou comandos curtos disparam `HTTP 429` no Stage 2 e escalam para o Stage 3 (`severe_internal_risks_agy` → `gemini-4-hydrogen-sonar`), reenviando **250k–300k caracteres** do histórico completo.
3. **Cobrado da sua cota, invisível no seu extrato**: Esse tráfego oculto desconta das cotas de 5h e semanal, mas nunca entra no `transcript.jsonl`, fazendo painéis como `agy-capsule` exibirem uma queda de 40%–50%.

---

## 📊 Comparação empírica rigorosa (mesmas 5 contas Pro, anonimizadas)

| Métrica (mesmas 5 contas `g1-pro-tier`) | Antes das regras (`11/26–11/29`) | Depois das regras (`11/30–12/04`, 15+ ciclos) | Variação |
| :--- | :---: | :---: | :---: |
| Pool efetivo de 5h (média) | **\$14.93** (mín. \$10.96 / pico \$5.7) | **\$27.62** (\$26.83–\$29.26) | **+85% recuperado** |
| Pool efetivo semanal (média) | **\$65.33** (-41.8% drenado) | **\$112.32** (\$107.66–\$115.60) | **+72% recuperado** |
| Disparos Stage-3 / hora (`language_server.log`) | **22.5–23.1 / h** (0 bloqueios reais) | **2.9 / h** (`direct-coder`: **0**) | **-87.5% até 0** |

---

## ⚡ Máximo desempenho: agente enxuto `direct-coder` (praticamente 0 Stage-3)

<p align="center">
  <img src="./assets/en/agent-benchmark.svg" alt="direct-coder vs Official Default Agent Benchmark" width="100%" />
</p>

Mesmo modelo (`Gemini 4 Neon High`) e mesma tarefa complexa: **contexto inicial -35%** (`13.6K` vs `~21K+`), **chamadas de ferramentas -73%** (`7` vs `26`), **pré-checks Stage-2 -59%** (`7` vs `17`), **revisões pesadas Stage-3: 0**, **leitura de cache -29.9%**, e **tempo total -13% menor**.

---

## 🚀 Instalação rápida em 30 segundos

```powershell
# Windows (PowerShell) — Passo 1 (Regras) + Passo 2 (direct-coder)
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

Selecione **`direct-coder`** no menu de agentes do chat (volte ao `Main Agent` quando precisar de `/swarm`). Extras opcionais incluídos: `extras/agy-fast/AGENTS.local.md` e `extras/hooks/context-compact-guard.mjs`.

---

## 🛡️ Conformidade e licença

- Este projeto **não modifica o cliente nem desativa ou burla verificações de segurança**; aplica boas práticas de engenharia.
- Mesmo após o Google corrigir `#1886`, este setup continua economizando **20%–35%** de tokens e tempo de espera.
- Licença: [MIT](LICENSE)
