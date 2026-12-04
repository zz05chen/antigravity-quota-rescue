---
trigger: always_on
description: "可选：搭配 agy-fast MCP 插件的批处理工具路由覆盖，减少云端预检与 429 级联"
---

# Local Overrides for agy-fast

- **按「零预检优先 + 批量合并」路由**：
  - 读 1–2 个文件、已知行段或 `.system_generated/` 大输出 → 直走并发内置 `read_file`（本地放行、0 云端预检）。
  - ≥3 次搜索或查大文件结构 → 合并走 1 次 `batch_search` / `quick_outline`。
  - 写/改既有文件：若单文件仅 1 处小改或需 `ArtifactMetadata`，直走内置 `edit_file` / `write_file`；**凡单文件 ≥2 处（多 hunk）修改、≥2 个独立文件修改、≥2 条独立校验，合并走 1 次 `agy-fast_fast`（`apply_edits` / `run_checks`）**——把云端预检从 `N` 次压到 `1` 次，避免连发零碎编辑撞 `HTTP 429`。
- **防止无效高成本复审**：严禁连发零碎 `edit_file` 或多条短 `run_command`；读取 `.system_generated/` 下的超长输出一律直用内置 `read_file`（严禁用脚本读取）；非必要不扫描用户配置目录/凭据库，不直接向 `main` 分支 `git commit`。
- **只读目录零写入**：执行审计或只读复核时，严禁向只读目标仓库写入任何文件或构建缓存。
