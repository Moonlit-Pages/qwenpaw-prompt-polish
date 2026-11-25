# Changelog

## 1.0.0 — 2026-11-25

- 首个版本：聊天输入框「AI 润色提示词」按钮。
- 后端 `POST /api/prompt-polish/polish`，使用工作区默认模型改写提示词。
- 润色结果写回输入框，支持撤销；输入在请求期间变化时不覆盖。
- 空输入禁用、超长拦截、模型失败 / 空结果显式提示。
- 支持 `structured` / `concise` / `detailed` 三种风格与中英双语。
