# Changelog

## 1.3.0 — 2026-12-02

- **会话模型跟随（QwenPaw 2.3.0+）**：已有会话通过
  `GET /chats/{chatId}/thinking` 读取当前模型；新会话读取
  `sessionStorage['qwenpaw-session-model:<agentId>:new']`，并经
  `GET /chats/thinking-default` 校验。每次点击润色实时解析，切换模型后下一次
  润色立即生效，无需刷新页面。
- **不再静默使用默认模型**：宿主未提供模型信息时直接报错、不发起润色。
- QwenPaw 2.3.1+ 仍优先使用公开 `chat.composer.model()`。
- 保留“选中模型调用失败 → 回退默认模型”的既有显式回退，并继续标注
  `model_fallback`。
- 文档示例不再写死具体模型 ID。

## 1.2.0 — 2026-11-28

- **P0-1 模型跟随 / 精确选择器**：2.3.1+ 通过 `chat.composer.model()` 使用当前会话模型；
  2.3.0 回退工作区默认模型。输入框定位优先 `textarea[data-sender-input="true"]`。
- **P0-2 容错 / 清理**：插件 UI 包 `ErrorBoundary`；保存 sender prefix disposable，
  支持 `window.__promptPolishCleanup()` 与热重载清理。
- **P0-3 复制 / 请求详情**：成功提示支持复制；预览弹窗可查看渲染后的 System/User Prompt、
  模板、模型、上下文状态。
- **P0-4 模板**：5 个内置模板（通用/代码/写作/分析/翻译）+ 下拉选择。
- **P1-1 预览 / 继续优化**：长结果可完整预览；支持基于上次结果继续精炼（`mode=refine`）。
- **P1-2 上下文**：可选注入最近 N 轮用户/助手文本（默认关闭，最多 20 轮，4000 字预算）。
- **P1-3 自定义模板**：模板增删改查，存入 SDK `context.storage`，重装插件不丢。
- **P1-4 默认模板**：全插件唯一默认模板，下拉 ⭐ 标识，删除默认后自动回到 `general`。
- 元数据：`plugin.json` 增加 `"license": "Apache-2.0"`。
- 测试：后端 28 项通过（模板 CRUD/默认、模型跟随/回退、上下文、refine、debug）。

## 1.0.0 — 2026-11-25

- 首个版本：聊天输入框「AI 润色提示词」按钮。
- 后端 `POST /api/prompt-polish/polish`，使用工作区默认模型改写提示词。
- 润色结果写回输入框，支持撤销；输入在请求期间变化时不覆盖。
- 空输入禁用、超长拦截、模型失败 / 空结果显式提示。
- 支持 `structured` / `concise` / `detailed` 三种风格与中英双语。
