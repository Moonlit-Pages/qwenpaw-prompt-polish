# AI Prompt Polish · QwenPaw 插件

在 QwenPaw Console 的聊天输入框里加一个「AI 润色提示词」按钮：点一下，用你当前
工作区已配置的模型把草稿改写成更清晰、结构化、可执行的提示词，并**写回输入框**，
由你确认、编辑后再发送。插件不会自动发送消息，也不会改动对话历史。

> Corresponding issue: [agentscope-ai/QwenPaw#8892](https://github.com/agentscope-ai/QwenPaw/issues/8892)
>
> Repository: <https://github.com/Moonlit-Pages/qwenpaw-prompt-polish>

## 功能

- 输入框左侧新增圆形按钮，空输入时自动禁用，避免误点。
- 保留原始语言、原始意图、代码块、路径、URL、命令和数字；不回答问题本身。
- 润色结果替换当前草稿，并弹出「已润色 / 撤销」提示，可一键恢复原文。
- 润色期间若你继续修改输入框，插件**不会覆盖**你的新内容，只提示未替换。
- 失败可见：模型未配置、超时、返回为空、内容超长都会给出明确提示，不会静默吞掉。
- 不记录、不上传提示词正文；后端日志只记录字符数、风格和语言。

## 安装

插件市场安装（审核通过后）：

```bash
qwenpaw plugin install prompt-polish
```

本地目录安装：

```bash
qwenpaw plugin install /path/to/prompt-polish
```

安装后刷新 Console 页面即可看到输入框左侧的按钮。QwenPaw 运行中会热加载；
若页面没有出现按钮，请强制刷新（Ctrl/Cmd+Shift+R）并查看浏览器控制台是否有
`[plugin:prompt-polish]` 日志。

## 使用

1. 打开任意会话，在输入框里写下草稿，例如「深度研究看一下服务器负载」。
2. 点击输入框左侧的高亮笔图标（悬停提示「AI 润色提示词」）。
3. 等待 1–3 秒，结果会替换输入框内容。
4. 直接编辑或发送；想恢复原文，点提示条里的「撤销」。

## 兼容性

| 项目 | 要求 |
| --- | --- |
| QwenPaw | ≥ 2.3.0 |
| 插件 SDK | 1.1.0（`apps` / `models` / `logging`） |
| 输入长度 | ≤ 12,000 字符 |
| 模型 | 使用当前工作区已配置的默认模型，无需额外 API Key |

在 QwenPaw ≥ 2.3.1（SDK 1.2）上优先使用官方 `chat.composer.read/replace` 契约；
2.3.0 上回退到与宿主自身相同的 textarea 原生赋值 + `input` 事件方案。

## HTTP API

前端按钮调用插件自己的后端路由，也可以被其他脚本复用：

```http
POST /api/prompt-polish/polish
Content-Type: application/json

{
  "text": "深度研究看一下服务器负载",
  "locale": "zh",
  "style": "structured"
}
```

| 字段 | 必填 | 说明 |
| --- | --- | --- |
| `text` | 是 | 待润色的提示词，1–12,000 字符 |
| `locale` | 否 | `zh` / `en`；缺省按文本自动判断 |
| `style` | 否 | `structured`（默认）/ `concise` / `detailed` |

成功返回：

```json
{
  "text": "分析服务器负载：采集 1h/24h 指标，定位瓶颈并给出结论。",
  "style": "structured",
  "locale": "zh",
  "input_chars": 12,
  "output_chars": 30
}
```

失败返回 `{ "error": "...", "message": "...", "message_en": "..." }`：

| 状态码 | error | 含义 |
| --- | --- | --- |
| 400 | `invalid_json` / `invalid_body` | 请求体不是合法 JSON 对象 |
| 400 | `empty_text` | 没有可润色的内容 |
| 400 | `invalid_style` | `style` 不在允许值内 |
| 413 | `text_too_long` | 超过 12,000 字符 |
| 502 | `model_failed` | 模型调用失败（未配置 / 网络 / 供应商报错） |
| 502 | `empty_result` | 模型返回空文本 |

## 自定义润色风格

- 运行时：通过 `style` 参数选择 `concise` / `detailed`。
- 长期定制：修改 `plugin.py` 中的 `_BASE_RULES` 和各 `_STYLE_RULES`，重启后端
  或重新安装插件即可生效。修改前请保留「不改变原意、不臆造事实、只输出提示词」
  三条硬性约束。

## 隐私与安全

- 插件只把草稿文本发给你自己部署的 QwenPaw 后端，再由该后端调用你配置的模型。
- 不写入提示词正文到日志、磁盘或遥测。
- 润色结果只写回输入框，不会自动发送；发送动作始终由用户完成。

## 开发

```bash
# 后端测试（使用 QwenPaw 公共测试宿主，不调用真实模型）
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
├── plugin.json          # 插件清单（前端 / 后端入口、SDK 能力）
├── plugin.py            # 后端：PawApp 路由 /polish
├── dist/index.js        # 前端构建产物（输入框按钮）
├── frontend/            # 前端源码（React + Vite）
├── tests/               # 后端测试
├── README.md
├── CHANGELOG.md
└── LICENSE
```

## 已知限制

- 按钮只挂在 Console 的聊天输入框；CLI / 频道消息没有该按钮。
- 润色使用工作区默认模型；暂不支持在按钮上切换模型。
- 2.3.0 的输入框回退方案依赖 Console 的 `[class*="sender"] textarea` 结构；
  该结构变化时按钮会提示「没有找到输入框」，不会误改其他输入框。
- 不支持一次润色多个会话的草稿。

## License

Apache-2.0
