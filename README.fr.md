# 🛟 Save Your Antigravity Quota — Empêchez les contrôles de sécurité en arrière-plan de dévorer votre quota

<p align="center">
  🌐 <a href="./README.md">简体中文</a> · <a href="./README.en.md">English</a> · <a href="./README.ja.md">日本語</a> · <a href="./README.ko.md">한국어</a> · <a href="./README.zh-TW.md">繁體中文</a> · <a href="./README.es.md">Español</a> · <strong>Français</strong> · <a href="./README.pt.md">Português</a>
</p>

> **Pourquoi votre quota Google Antigravity semble-t-il avoir fondu de ~40% à 50% ?**  
> Il ne s'agit pas d'un nerf silencieux. Le vrai responsable est un bug public toujours ouvert : **[`google-antigravity/antigravity-cli#1886`](https://github.com/google-antigravity/antigravity-cli/issues/1886)** — les contrôles de sécurité Stage 3 en arrière-plan renvoient silencieusement **250k à 300k caractères** de tout votre historique à un modèle de révision lourd, **débitant directement votre quota 5h et hebdomadaire** sans rien inscrire dans `transcript.jsonl` ni dans les compteurs tiers.
>
> Cet ensemble de règles prêtes à l'emploi + agent léger (`direct-coder`) **ne contourne et ne modifie aucun contrôle de sécurité**. En maîtrisant la taille du contexte, en privilégiant `read_file` local (0 contrôle cloud) et en regroupant les éditions loin des cascades `HTTP 429`, il a récupéré **+72% à +85%** de quota réellement utilisable sur 5 comptes Pro.

<p align="center">
  <img src="./assets/en/hero-quota-comparison.svg" alt="5 Pro Accounts Quota Benchmark Before vs After Rules" width="100%" />
</p>

---

## 🔍 Qui consomme votre quota ? (`#1890` vs `#1886`)

- **Corrigé / annulé** : Le multiplicateur `4x` des agents personnalisés ([`antigravity-cli#1890`](https://github.com/google-antigravity/antigravity-cli/issues/1890)) a été **annulé côté serveur le `2026-11-30`**. Les agents personnalisés sont désormais facturés à `1x`.
- **Toujours ouvert (vrai coupable)** : La facturation invisible des escalades de sécurité en arrière-plan ([`antigravity-cli#1886`](https://github.com/google-antigravity/antigravity-cli/issues/1886)) reste **`open`** au **`2026-12-04`** (57+ retours confirmés, tags `bug` + `comp:billing/quota`), touchant Desktop `v2.35–v2.36`, CLI `v1.5.x`, ainsi que les offres Pro et Ultra.

<p align="center">
  <img src="./assets/en/stage3-mechanism-and-drop.svg" alt="3-Stage Safety Pipeline and Stage-3 Hourly Trigger Drop" width="100%" />
</p>

### Pourquoi la moitié du quota disparaît-elle sans prévenir ?

1. **Seule une petite liste blanche reste locale** : `read_file` intégré passe le Stage 1 (`agy_tool_safety` : **0 contrôle cloud, ~0.1ms, \$0**), alors que chaque édition, commande Shell ou appel MCP déclenche le pré-contrôle cloud Stage 2 (`sir_flash_lite`).
2. **Le Stage 3 ré-ingère toute la session** : Des rafales de micro-éditions ou commandes courtes provoquent un `HTTP 429` en Stage 2 et escaladent vers le Stage 3 (`severe_internal_risks_agy` → `gemini-4-hydrogen-sonar`), qui renvoie **250k–300k caractères** d'historique complet.
3. **Débité sur votre quota, invisible dans vos logs** : Ce trafic caché ponctionne votre pool 5h et hebdomadaire mais n'apparaît jamais dans `transcript.jsonl`, donnant l'impression d'une coupe de 40%–50%.

---

## 📊 Benchmarks empiriques rigoureux (mêmes 5 comptes Pro, anonymisés)

| Indicateur (mêmes 5 comptes `g1-pro-tier`) | Avant règles (`11/26–11/29`) | Après règles (`11/30–12/04`, 15+ cycles) | Évolution |
| :--- | :---: | :---: | :---: |
| Pool effectif 5h (moyenne) | **\$14.93** (min \$10.96 / pic \$5.7) | **\$27.62** (\$26.83–\$29.26) | **+85% récupérés** |
| Pool effectif hebdomadaire (moyenne) | **\$65.33** (-41.8% de perte) | **\$112.32** (\$107.66–\$115.60) | **+72% récupérés** |
| Déclenchements Stage-3 / h (`language_server.log`) | **22.5–23.1 / h** (0 blocage réel) | **2.9 / h** (`direct-coder` : **0**) | **-87.5% jusqu'à 0** |

---

## ⚡ Encore plus efficace : agent personnalisé léger `direct-coder` (quasi 0 Stage-3)

<p align="center">
  <img src="./assets/en/agent-benchmark.svg" alt="direct-coder vs Official Default Agent Benchmark" width="100%" />
</p>

Même modèle (`Gemini 4 Neon High`), même tâche complexe : **contexte initial -35%** (`13.6K` vs `~21K+`), **appels d'outils -73%** (`7` vs `26`), **pré-contrôles Stage-2 -59%** (`7` vs `17`), **contrôles lourds Stage-3 : 0**, **lecture cache -29.9%**, et **durée totale -13%**.

---

## 🚀 Installation rapide en 30 secondes

```powershell
# Windows (PowerShell) — Étape 1 (Règles) + Étape 2 (direct-coder)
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

Sélectionnez **`direct-coder`** dans le menu d'agents du chat (revenez sur `Main Agent` pour `/swarm`). Extras optionnels inclus : `extras/agy-fast/AGENTS.local.md` et `extras/hooks/context-compact-guard.mjs`.

---

## 🛡️ Conformité et licence

- Ce projet **ne patche pas le client et ne contourne ni ne désactive aucun moniteur de sécurité** ; il applique de bonnes pratiques d'ingénierie.
- Même après correction officielle du bug `#1886`, ces règles continuent d'économiser **20% à 35%** de tokens et de latence.
- Licence : [MIT](LICENSE)
