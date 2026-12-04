# 🛟 Save Your Antigravity Quota — Evita que las revisiones de seguridad en segundo plano consuman tu cuota

<p align="center">
  🌐 <a href="./README.md">简体中文</a> · <a href="./README.en.md">English</a> · <a href="./README.ja.md">日本語</a> · <a href="./README.ko.md">한국어</a> · <a href="./README.zh-TW.md">繁體中文</a> · <strong>Español</strong> · <a href="./README.fr.md">Français</a> · <a href="./README.pt.md">Português</a>
</p>

> **¿Por qué tu cuota de Google Antigravity parece haberse reducido un ~40%–50%?**  
> No es un recorte silencioso oficial. El verdadero culpable es un bug público aún abierto: **[`google-antigravity/antigravity-cli#1886`](https://github.com/google-antigravity/antigravity-cli/issues/1886)** — los monitores de seguridad Stage 3 en segundo plano reenvían en silencio **250k–300k caracteres** de todo tu historial de conversación a un modelo revisor pesado, **cobrando directamente de tu cuota de 5h y semanal** sin dejar ningún registro en `transcript.jsonl` ni en paneles de terceros.
>
> Este paquete de reglas + agente ligero (`direct-coder`) **no evade ni parchea ninguna verificación de seguridad**. Al evitar el crecimiento innecesario del contexto, priorizar `read_file` local sin revisión en la nube y agrupar ediciones lejos de los límites `HTTP 429`, recuperó entre **+72% y +85%** de cuota efectiva real en 5 cuentas Pro.

<p align="center">
  <img src="./assets/en/hero-quota-comparison.svg" alt="5 Pro Accounts Quota Benchmark Before vs After Rules" width="100%" />
</p>

---

## 🔍 ¿Quién está consumiendo tu cuota? (`#1890` vs `#1886`)

- **Ya corregido / revertido**: El multiplicador `4x` en agentes personalizados ([`antigravity-cli#1890`](https://github.com/google-antigravity/antigravity-cli/issues/1890)) fue **revertido en servidor el `2026-11-30`**. Hoy facturan al `1x` normal.
- **Aún abierto (el culpable real)**: La facturación invisible por escalaciones de seguridad en segundo plano ([`antigravity-cli#1886`](https://github.com/google-antigravity/antigravity-cli/issues/1886)) sigue **`open`** a fecha **`2026-12-04`** (57+ reportes de la comunidad, etiquetas `bug` + `comp:billing/quota`), afectando Desktop `v2.35–v2.36`, CLI `v1.5.x`, y planes Pro y Ultra.

<p align="center">
  <img src="./assets/en/stage3-mechanism-and-drop.svg" alt="3-Stage Safety Pipeline and Stage-3 Hourly Trigger Drop" width="100%" />
</p>

### ¿Por qué desaparece la mitad de tu cuota sin darte cuenta?

1. **Solo la lectura local evita la nube**: `read_file` integrado pasa Stage 1 (`agy_tool_safety`: **0 revisión en nube, ~0.1ms, \$0**), mientras que editar archivos, comandos Shell y llamadas MCP pasan por Stage 2 (`sir_flash_lite`).
2. **Stage 3 reenvía toda tu sesión**: Ráfagas de micro-ediciones o comandos cortos disparan `HTTP 429` en Stage 2 y escalan a Stage 3 (`severe_internal_risks_agy` → `gemini-4-hydrogen-sonar`), reenviando **250k–300k caracteres** de historial completo.
3. **Se descuenta de tu cuota pero es invisible en tu registro**: Se cobra de tu pool de 5h y semanal, pero jamás aparece en `transcript.jsonl`, haciendo que paneles como `agy-capsule` muestren una caída del 40%–50%.

---

## 📊 Comparativa empírica estricta (las mismas 5 cuentas Pro, anonimizadas)

| Métrica (mismas 5 cuentas `g1-pro-tier`) | Antes de reglas (`11/26–11/29`) | Después de reglas (`11/30–12/04`, 15+ ciclos) | Cambio |
| :--- | :---: | :---: | :---: |
| Pool efectivo de 5h (media) | **\$14.93** (mín. \$10.96 / pico \$5.7) | **\$27.62** (\$26.83–\$29.26) | **+85% recuperado** |
| Pool efectivo semanal (media) | **\$65.33** (-41.8% de fuga) | **\$112.32** (\$107.66–\$115.60) | **+72% recuperado** |
| Disparos Stage-3 / hora (`language_server.log`) | **22.5–23.1 / h** (0 bloqueos reales) | **2.9 / h** (`direct-coder`: **0**) | **-87.5% hasta 0** |

---

## ⚡ Nivel pro: agente personalizado ligero `direct-coder` (casi 0 Stage-3)

<p align="center">
  <img src="./assets/en/agent-benchmark.svg" alt="direct-coder vs Official Default Agent Benchmark" width="100%" />
</p>

Mismo modelo (`Gemini 4 Neon High`) y misma tarea compleja: **contexto inicial -35%** (`13.6K` vs `~21K+`), **llamadas a herramientas -73%** (`7` vs `26`), **pre-checks Stage-2 -59%** (`7` vs `17`), **revisiones pesadas Stage-3: 0**, **lectura de caché -29.9%**, y **tiempo total -13% más rápido**.

---

## 🚀 Instalación rápida en 30 segundos

```powershell
# Windows (PowerShell) — Paso 1 (Reglas) + Paso 2 (direct-coder)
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

Selecciona **`direct-coder`** en el menú de agentes del chat (vuelve a `Main Agent` cuando uses `/swarm`). Opcionalmente incluye `extras/agy-fast/AGENTS.local.md` y el hook `extras/hooks/context-compact-guard.mjs`.

---

## 🛡️ Aviso de cumplimiento y licencia

- Este proyecto **no parchea el cliente ni desactiva ni elude ningún control de seguridad**; aplica higiene estándar de ingeniería.
- Incluso después de que Google corrija `#1886`, esta configuración seguirá ahorrando **20%–35%** de tokens y tiempo de espera.
- Licencia: [MIT](LICENSE)
