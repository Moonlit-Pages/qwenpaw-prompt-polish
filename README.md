# AI Prompt Polish · QwenPaw 插件

在 QwenPaw Console 的聊天输入框里加一个「AI 润色提示词」按钮：点一下，用你当前
会话的模型把草稿改写成更清晰、结构化、可执行的提示词，并**写回输入框**，由你确认、
编辑后再发送。插件不会自动发送消息，也不会改动对话历史。

> Corresponding issue: [agentscope-ai/QwenPaw#8892](https://github.com/agentscope-ai/QwenPaw/issues/8892)
>
> Repository: <https://github.com/Moonlit-Pages/qwenpaw-prompt-polish>

## 功能

### 核心

- 输入框左侧的「AI 润色」分裂按钮：左键用当前模板润色，右键选择模板 / 管理 / 设置。
- 空输入自动禁用；润色期间显示 loading；结果写回输入框，不自动发送。
- 成功提示支持「复制 / 查看 / 撤销」；请求期间你继续修改输入框时**不会覆盖**新内容。
- 失败可见：模型未配置、超时、返回为空、内容超长、模型不可用都会给出明确提示。

### 模板（v1.2.0）

- 5 个内置模板：**通用润色 / 代码任务 / 写作文案 / 数据分析 / 翻译**。
- 内置模板只读；可新建、编辑、删除自定义模板。
- 自定义模板存入 QwenPaw 插件存储（`context.storage`），重装插件不丢。
- 默认模板全插件唯一：下拉带 ⭐ 标识；删除默认模板后自动回到「通用润色」。
- 模板名称与指令长度有限制（名称 ≤ 40 字，指令 10–4000 字）。

### 模型（P0-1）

- QwenPaw **≥ 2.3.0**：每次润色时读取当前会话模型，润色使用同一个模型：
  - 2.3.1+ 优先使用公开 `chat.composer.model()`；
  - 2.3.0 使用 Console 的 `GET /chats/{chatId}/thinking` 读取已有会话模型；
  - 新会话读取 `sessionStorage` 的 `qwenpaw-session-model:<agentId>:new`，
    并通过 `GET /chats/thinking-default` 校验。
- 切换会话模型后无需刷新页面：下一次点击润色会重新解析并使用新模型。
- 宿主未提供模型信息时**直接报错、不发起润色**，不静默回退默认模型。
- 选中模型调用失败时仍保留原有回退逻辑：改用工作区默认模型，并在提示中标注
  `model_fallback`，不静默换模型。
- 不使用私有 `ProviderManager` / `/models` 路由，不硬编码模型列表或模型 ID。

### 上下文（P1-2，默认关闭）

- 设置里可开启「参考最近 N 轮对话」（1–20 轮，默认 3）。
- 前端通过 Console 的 `/api/chats/{chatId}` 读取当前会话，提取最近的用户/助手**文本**，
  每条消息头/尾各 500 字截断，总预算 4000 字，作为 `context_text` 随请求发送。
- 后端只负责再次截断/封装；不发送工具结果、附件、项目文件；不记录上下文正文到日志。
- 读取失败或没有会话历史时自动忽略，不影响润色。

### 预览 / 精炼（P1-1）

- 润色后点提示里的「查看」打开完整结果弹窗，长结果不会被输入框高度截断。
- 「继续优化」基于当前结果再次精炼（`mode=refine`），提示显示精炼次数。
- 「请求详情」展示本次实际发送的 System Prompt / User Prompt、模板、模型和上下文状态。

### 输入框与容错（P0-2）

- 优先定位 `textarea[data-sender-input="true"]`，再回退到 `[class*="sender"] textarea`。
- 插件 UI 包 `ErrorBoundary`：按钮渲染异常不会拖垮输入框。
- 保存 sender prefix disposable，支持 `window.__promptPolishCleanup()`；热重载/卸载
  不会残留按钮。

## 安装

插件市场安装（审核通过后）：

```bash
qwenpaw plugin install prompt-polish
```

本地目录 / ZIP 安装：

```bash
qwenpaw plugin install /path/to/prompt-polish --force
qwenpaw plugin install ./prompt-polish-1.2.0.zip --force
```

安装后刷新 Console 页面即可看到输入框左侧的按钮。QwenPaw 运行中会热加载；
若页面没有出现按钮，请强制刷新并查看浏览器控制台是否有 `[plugin:prompt-polish]` 日志。

## 使用

1. 打开任意会话，在输入框里写下草稿，例如「深度研究看一下服务器负载」。
2. 左键点击「AI 润色」按钮：使用当前模板润色。
3. 点击按钮右侧小三角：选择模板、打开「管理模板」或「润色设置」。
4. 润色完成后：
   - 「复制」只复制结果；
   - 「查看」打开完整结果 / 请求详情；
   - 「继续优化」在结果基础上进一步精炼；
   - 「撤销」恢复润色前的原文。

## 兼容性

| 项目 | 要求 |
| --- | --- |
| QwenPaw | ≥ 2.3.0 |
| 插件 SDK | 1.1.0（`apps` / `models` / `logging` / `storage`） |
| 会话模型跟随 | QwenPaw ≥ 2.3.0 |
| 宿主未提供模型信息 | 直接报错，不发起润色 |
| 输入长度 | ≤ 12,000 字符 |
| 上下文 | 可选，1–20 轮，总预算 4,000 字 |
| 存储 | 模板与默认选择存于插件 `context.storage`（workspace 级） |

## HTTP API

### 润色

```http
POST /api/prompt-polish/polish
Content-Type: application/json

{
  "text": "深度研究看一下服务器负载",
  "locale": "zh",
  "template_id": "coding",
  "mode": "polish",
  "include_context": false,
  "context_rounds": 3,
  "session_id": "...",
  "context_text": "user: 上一轮问题\nassistant: 上一轮回答",
  "provider_id": "<当前会话 provider>",
  "model_id": "<当前会话 model>"
}
```

| 字段 | 必填 | 说明 |
| --- | --- | --- |
| `text` | 是 | 待润色提示词，1–12,000 字符 |
| `locale` | 否 | `zh` / `en`；缺省按文本判断 |
| `template_id` | 否 | 缺省用默认模板；未知模板返回 400 |
| `mode` | 否 | `polish`（默认）/ `refine`（基于已有结果进一步精炼） |
| `include_context` | 否 | 是否注入最近对话，默认 `false` |
| `context_rounds` | 否 | 1–20，默认 3 |
| `session_id` | 否 | 开启上下文时的会话标识（后端 fallback 用） |
| `context_text` | 否 | 前端读取的当前会话文本；开启上下文时优先使用 |
| `provider_id` / `model_id` | 否 | 必须同时提供；插件 UI 总会提供当前会话模型。直接调用 API 时缺省用工作区默认模型 |

成功返回：

```json
{
  "text": "分析服务器负载：采集 1h/24h 指标，定位瓶颈并给出结论。",
  "template_id": "coding",
  "template_name": { "zh": "代码任务", "en": "Coding" },
  "style": "structured",
  "locale": "zh",
  "mode": "polish",
  "model": "<provider>/<model>",
  "model_fallback": false,
  "input_chars": 12,
  "output_chars": 30,
  "debug": {
    "system_prompt": "...",
    "user_prompt": "...",
    "context_used": false,
    "context_chars": 0
  }
}
```

`debug` 仅返回给你的浏览器，用于「请求详情」；后端日志只记录长度/模板/模型/上下文开关，
不记录 prompt 正文。

失败返回 `{ "error": "...", "message": "...", "message_en": "..." }`：

| 状态码 | error | 含义 |
| --- | --- | --- |
| 400 | `invalid_json` / `invalid_body` | 请求体不是合法 JSON 对象 |
| 400 | `empty_text` | 没有可润色的内容 |
| 400 | `invalid_style` / `invalid_mode` | 风格 / 模式不支持 |
| 400 | `invalid_model` | provider/model 只给了一个 |
| 400 | `unknown_template` | 模板不存在 |
| 413 | `text_too_long` | 超过 12,000 字符 |
| 502 | `model_failed` | 模型调用失败（含回退默认模型后仍失败） |
| 502 | `empty_result` | 模型返回空文本 |

### 模板

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/prompt-polish/templates` | 列出内置 + 自定义模板与默认 ID |
| POST | `/api/prompt-polish/templates` | 新建自定义模板 `{name, system_prompt}` |
| PUT | `/api/prompt-polish/templates/{id}` | 修改自定义模板；内置模板返回 400 |
| DELETE | `/api/prompt-polish/templates/{id}` | 删除自定义模板；删除默认后回到 `general` |
| POST | `/api/prompt-polish/templates/default` | 设置默认模板 `{id}`，全插件唯一 |

## 自定义模板

1. 点击按钮右侧小三角 →「管理模板」。
2. 「新建模板」填写名称与 System Prompt（至少 10 个字符）。
3. 点击星标设为默认；左键主按钮会用默认模板润色。
4. 内置模板不可改/删，但可以设为默认。

## 隐私与安全

- 插件只把草稿（以及你显式开启的最近对话文本）发给你自己部署的 QwenPaw 后端，
  再由该后端调用你配置的模型。
- 不记录提示词/上下文正文到日志、磁盘或遥测；模板仅存于插件 storage。
- 润色结果只写回输入框，不会自动发送；发送动作始终由用户完成。
- 宿主未提供模型信息时直接报错，不发起润色；选中模型调用失败时才回退默认模型，
  并在提示中明确标注，不静默换模型。

## 开发

```bash
# 后端测试（公共测试宿主，不调用真实模型）
/root/.qwenpaw/venv/bin/python -m pytest tests/test_backend.py -q

# 前端构建
cd frontend && npm install && npm run build

# 官方校验
qwenpaw plugin validate .
python -m qwenpaw.plugins.check .
```

目录结构：

```
prompt-polish/
├── plugin.json          # 插件清单（前后端入口、SDK 能力、许可证）
├── plugin.py            # 后端：PawApp 路由 / 模板 / 上下文 / 模型
├── dist/index.js        # 前端构建产物
├── frontend/            # 前端源码（React + Vite）
├── tests/               # 后端测试（29 项）
├── README.md
├── CHANGELOG.md
└── LICENSE
```

## 已知限制

- 按钮只挂在 Console 的聊天输入框；CLI / 频道消息没有该按钮。
- 宿主未返回可用的 provider/model 时，插件会拒绝润色并提示刷新/升级，不会猜测模型。
- 暂不做工具感知/项目扫描（公开 SDK 未暴露对应 API；避免读私有配置）。
- 模板暂不支持拖拽排序 / 导入导出（后续版本）。
- 上下文由前端读取当前 Console 会话；读取失败时自动忽略，不影响润色。
- 一次只处理当前会话的草稿，不支持批量。

## License

Apache-2.0
