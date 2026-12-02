/**
 * AI Prompt Polish — frontend plugin for the QwenPaw Console.
 *
 * Registers a split button in the chat composer prefix:
 *   - left click: polish with the selected template
 *   - right caret: pick a template / open template manager / settings
 *
 * The result is written back into the composer (never sent automatically),
 * with copy / preview / refine / undo actions. React and antd are provided by
 * the host; this bundle has no runtime imports.
 */
import type * as ReactNS from "react";

const host = window.QwenPaw?.host;
const React: typeof ReactNS = host?.React as typeof ReactNS;
const antd = host?.antd ?? {};
const {
  Button,
  Tooltip,
  message,
  Dropdown,
  Modal,
  Input,
  InputNumber,
  Checkbox,
  Tag,
  List,
  Popconfirm,
  Space,
} = antd;
const antdIcons = host?.antdIcons ?? {};
const {
  HighlightOutlined,
  DownOutlined,
  StarOutlined,
  StarFilled,
  EditOutlined,
  DeleteOutlined,
  PlusOutlined,
  CopyOutlined,
  InfoCircleOutlined,
} = antdIcons;

const PLUGIN_ID = "prompt-polish";
const API_BASE = "/prompt-polish";
const MAX_INPUT_CHARS = 12_000;
const REQUEST_TIMEOUT_MS = 70_000;
const MIN_TEMPLATE_PROMPT_CHARS = 10;

const TextArea = (Input as any)?.TextArea;
const ListItem = (List as any)?.Item;
const ListItemMeta = (List as any)?.Item?.Meta;
const DropdownButton = (Dropdown as any)?.Button;

type Locale = "zh" | "en";

const TEXT: Record<Locale, Record<string, string>> = {
  zh: {
    tooltip: "AI 润色提示词",
    empty: "请先输入要润色的提示词",
    tooLong: `提示词超过 ${MAX_INPUT_CHARS} 字，请精简后再润色`,
    noComposer: "没有找到输入框，请先打开一个会话",
    timeout: "润色超时，请稍后重试",
    failed: "润色失败",
    emptyResult: "模型没有返回可用的润色结果",
    success: "已润色，可直接编辑后发送",
    refined: "已进一步精炼",
    stale: "润色完成，但输入框内容已变化，未自动覆盖",
    undo: "撤销",
    undone: "已恢复原文",
    copy: "复制",
    copied: "已复制",
    copyFailed: "复制失败",
    view: "查看",
    result: "润色结果",
    close: "关闭",
    continueRefine: "继续优化",
    requestDetails: "请求详情",
    systemPrompt: "System Prompt",
    userPrompt: "User Prompt",
    template: "模板",
    model: "模型",
    context: "上下文",
    yes: "是",
    no: "否",
    settings: "润色设置",
    includeContext: "参考最近几轮对话（仅用户/助手文本）",
    contextRounds: "轮数",
    contextHint: "默认关闭。开启后会把最近 N 轮文本发给模型，不发送工具结果、附件或项目文件。",
    save: "保存",
    cancel: "取消",
    manageTemplates: "管理模板",
    newTemplate: "新建模板",
    editTemplate: "编辑模板",
    templateName: "模板名称",
    templatePrompt: "模板指令（System Prompt）",
    templatePromptHint: "例如：你是代码审查提示词专家，请按严重程度输出问题清单。至少 10 个字符。",
    templateNameRequired: "模板名称不能为空",
    templatePromptRequired: `模板指令至少 ${MIN_TEMPLATE_PROMPT_CHARS} 个字符`,
    templateSaved: "模板已保存",
    templateDeleted: "模板已删除",
    delete: "删除",
    deleteFailed: "删除失败",
    saveFailed: "保存失败",
    defaultSet: "已设为默认模板",
    defaultFailed: "设置默认模板失败",
    confirmDelete: "确定删除这个模板？",
    builtin: "内置",
    custom: "自定义",
    default: "默认",
    setDefault: "设为默认",
    noTemplates: "暂无模板",
    modelFallback: "当前会话模型不可用，已用默认模型",
    modelUnavailable: "无法读取当前会话模型，本次未润色；请刷新页面或升级 QwenPaw",
  },
  en: {
    tooltip: "Polish prompt with AI",
    empty: "Enter a prompt to polish first",
    tooLong: `Prompt exceeds ${MAX_INPUT_CHARS} characters; shorten it first`,
    noComposer: "No chat composer found; open a chat first",
    timeout: "Polishing timed out; retry later",
    failed: "Polishing failed",
    emptyResult: "The model returned no usable polished text",
    success: "Polished. Review it, then send.",
    refined: "Refined further",
    stale: "Polished, but the draft changed meanwhile; it was not overwritten",
    undo: "Undo",
    undone: "Original text restored",
    copy: "Copy",
    copied: "Copied",
    copyFailed: "Copy failed",
    view: "View",
    result: "Polished result",
    close: "Close",
    continueRefine: "Refine further",
    requestDetails: "Request details",
    systemPrompt: "System Prompt",
    userPrompt: "User Prompt",
    template: "Template",
    model: "Model",
    context: "Context",
    yes: "yes",
    no: "no",
    settings: "Polish settings",
    includeContext: "Use recent conversation (user/assistant text only)",
    contextRounds: "Rounds",
    contextHint: "Off by default. When enabled, the last N rounds are sent to the model; tool results, attachments and project files are not.",
    save: "Save",
    cancel: "Cancel",
    manageTemplates: "Manage templates",
    newTemplate: "New template",
    editTemplate: "Edit template",
    templateName: "Template name",
    templatePrompt: "Template instructions (System Prompt)",
    templatePromptHint: "e.g. You are a code-review prompt expert; output issues by severity. At least 10 characters.",
    templateNameRequired: "Template name is required",
    templatePromptRequired: `Template instructions must be at least ${MIN_TEMPLATE_PROMPT_CHARS} characters`,
    templateSaved: "Template saved",
    templateDeleted: "Template deleted",
    delete: "Delete",
    deleteFailed: "Delete failed",
    saveFailed: "Save failed",
    defaultSet: "Default template updated",
    defaultFailed: "Failed to set default template",
    confirmDelete: "Delete this template?",
    builtin: "Built-in",
    custom: "Custom",
    default: "Default",
    setDefault: "Set as default",
    noTemplates: "No templates",
    modelFallback: "Session model unavailable; used the default model",
    modelUnavailable:
      "Could not read the current chat model; nothing was polished. Refresh the page or upgrade QwenPaw.",
  },
};

interface TemplateName {
  zh: string;
  en: string;
}

interface TemplateInfo {
  id: string;
  name: string | TemplateName;
  builtin: boolean;
  style: string;
  is_default: boolean;
  system_prompt?: string;
}

interface ComposerSnapshot {
  readonly text: string;
  readonly revision: number;
  readonly [key: string]: unknown;
}

interface DraftHandle {
  text: string;
  snapshot: ComposerSnapshot | null;
  element: HTMLTextAreaElement | null;
}

interface DebugInfo {
  system_prompt: string;
  user_prompt: string;
  template_id: string;
  template_name?: string | TemplateName;
  style: string;
  locale: string;
  mode: string;
  model: string;
  model_fallback: boolean;
  context_used: boolean;
  context_chars: number;
}

interface ModelRef {
  provider_id: string;
  model_id: string;
  source?: string;
}

interface PreviewState {
  text: string;
  debug: DebugInfo | null;
}

interface EditingTemplate {
  id?: string;
  name: string;
  system_prompt: string;
}

const FALLBACK_TEMPLATES: TemplateInfo[] = [
  {
    id: "general",
    name: { zh: "通用润色", en: "General" },
    builtin: true,
    style: "structured",
    is_default: true,
  },
  {
    id: "coding",
    name: { zh: "代码任务", en: "Coding" },
    builtin: true,
    style: "structured",
    is_default: false,
  },
  {
    id: "writing",
    name: { zh: "写作文案", en: "Writing" },
    builtin: true,
    style: "structured",
    is_default: false,
  },
  {
    id: "analysis",
    name: { zh: "数据分析", en: "Analysis" },
    builtin: true,
    style: "structured",
    is_default: false,
  },
  {
    id: "translate",
    name: { zh: "翻译", en: "Translation" },
    builtin: true,
    style: "structured",
    is_default: false,
  },
];

function useHostLocale(): string {
  return typeof host?.useLocale === "function" ? host.useLocale() : "zh";
}

function pickLocale(raw: string): Locale {
  return (raw || "").toLowerCase().startsWith("zh") ? "zh" : "en";
}

function readLS(key: string): string {
  try {
    return localStorage.getItem(`prompt-polish:${key}`) || "";
  } catch {
    return "";
  }
}

function writeLS(key: string, value: string): void {
  try {
    localStorage.setItem(`prompt-polish:${key}`, value);
  } catch {
    // Storage can be unavailable in private/incognito contexts.
  }
}

function templateName(template: TemplateInfo | null | undefined, locale: Locale): string {
  if (!template) return "";
  if (typeof template.name === "string") return template.name;
  return template.name[locale] || template.name.zh || template.name.en || template.id;
}

function debugTemplateName(
  name: string | TemplateName | undefined,
  locale: Locale,
): string {
  if (!name) return "";
  if (typeof name === "string") return name;
  return name[locale] || name.zh || name.en || "";
}

/** Mirror of the host's own setTextareaValue: native setter + input event. */
function setTextareaValue(element: HTMLTextAreaElement, value: string): void {
  const nativeSetter = Object.getOwnPropertyDescriptor(
    window.HTMLTextAreaElement.prototype,
    "value",
  )?.set;
  if (nativeSetter) nativeSetter.call(element, value);
  else element.value = value;
  element.selectionStart = element.selectionEnd = value.length;
  element.dispatchEvent(new Event("input", { bubbles: true }));
}

/** Find the visible sender textarea, preferring the explicit host attribute. */
function findSenderTextarea(
  anchor: HTMLElement | null,
): HTMLTextAreaElement | null {
  let node: HTMLElement | null = anchor;
  for (let depth = 0; node && depth < 12; depth += 1) {
    if (node.matches?.('[class*="sender"]')) {
      const specific = node.querySelector<HTMLTextAreaElement>(
        'textarea[data-sender-input="true"]',
      );
      if (specific) return specific;
      const textarea = node.querySelector("textarea");
      if (textarea instanceof HTMLTextAreaElement) return textarea;
    }
    node = node.parentElement;
  }

  const specific = Array.from(
    document.querySelectorAll<HTMLTextAreaElement>(
      'textarea[data-sender-input="true"]',
    ),
  );
  const visibleSpecific = specific.find((el) => el.offsetParent !== null);
  if (visibleSpecific) return visibleSpecific;

  const focused =
    document.activeElement instanceof HTMLElement
      ? document.activeElement.closest('[class*="sender"]')
      : null;
  const focusedTextarea = focused?.querySelector("textarea");
  if (focusedTextarea instanceof HTMLTextAreaElement) return focusedTextarea;

  const candidates = Array.from(
    document.querySelectorAll<HTMLTextAreaElement>('[class*="sender"] textarea'),
  );
  return (
    candidates.find((textarea) => textarea.offsetParent !== null) ??
    candidates[candidates.length - 1] ??
    null
  );
}

function composerApi(): any {
  return (window.QwenPaw?.chat as any)?.composer;
}

function readDraft(anchor: HTMLElement | null): DraftHandle | null {
  const composer = composerApi();
  if (composer && typeof composer.read === "function") {
    try {
      const snapshot = composer.read();
      if (snapshot && typeof snapshot.text === "string") {
        return {
          text: snapshot.text,
          snapshot,
          element: findSenderTextarea(anchor),
        };
      }
    } catch {
      // Older or partially available SDK: fall through to the DOM path.
    }
  }
  const element = findSenderTextarea(anchor);
  return element ? { text: element.value, snapshot: null, element } : null;
}

/** Replace the draft only when it still contains what the user asked to polish. */
function writeDraft(
  handle: DraftHandle,
  currentValue: string,
  nextValue: string,
  anchor: HTMLElement | null,
): boolean {
  const composer = composerApi();
  if (handle.snapshot && composer && typeof composer.replace === "function") {
    try {
      if (composer.replace(handle.snapshot, nextValue)) return true;
    } catch {
      // Stale snapshot or removed composer: try the DOM fallback below.
    }
  }
  const element =
    handle.element && handle.element.isConnected
      ? handle.element
      : findSenderTextarea(anchor);
  if (!element || element.value !== currentValue) return false;
  setTextareaValue(element, nextValue);
  element.focus();
  return true;
}

function currentSessionId(): string | null {
  try {
    const fn = (host as any)?.getCurrentSessionId;
    if (typeof fn === "function") {
      const value = fn();
      return typeof value === "string" && value ? value : null;
    }
  } catch {
    // Ignore: context is best-effort.
  }
  return null;
}

function currentChatId(): string {
  try {
    const match = window.location.pathname.match(/\/chat\/([^/?#]+)/);
    return match ? decodeURIComponent(match[1]) : "";
  } catch {
    return "";
  }
}

function normalizeModelSlot(payload: any): ModelRef | null {
  if (!payload || typeof payload !== "object") return null;
  const provider = payload.provider_id ?? payload.providerId;
  const model = payload.model_id ?? payload.modelId ?? payload.model;
  if (typeof provider !== "string" || !provider) return null;
  if (typeof model !== "string" || !model) return null;
  return {
    provider_id: provider,
    model_id: model,
    source:
      typeof payload.model_source === "string" ? payload.model_source : undefined,
  };
}

function readSessionModel(agentId: string, sessionId: string): ModelRef | null {
  try {
    const key = `qwenpaw-session-model:${agentId}:${sessionId}`;
    const raw = sessionStorage.getItem(key);
    return raw ? normalizeModelSlot(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

/**
 * Resolve the model the current conversation actually uses.
 *
 * - QwenPaw 2.3.1+ exposes ``chat.composer.model()``.
 * - QwenPaw 2.3.0 consoles persist an existing chat model server-side and
 *   expose it through ``/chats/{id}/thinking``.
 * - A new chat keeps its pick in sessionStorage until the first message.
 *
 * Fetched per polish request, so switching the conversation model takes
 * effect on the next click without reloading the page.
 */
async function resolveChatModel(): Promise<ModelRef | null> {
  try {
    const modelFn = composerApi()?.model;
    if (typeof modelFn === "function") {
      const resolved = normalizeModelSlot(await modelFn());
      if (resolved) {
        return { ...resolved, source: resolved.source || "composer" };
      }
    }
  } catch {
    // Older hosts: fall through to the console chat API.
  }

  if (!host) return null;

  const chatId = currentChatId();
  const agentId =
    typeof (host as any).getSelectedAgentId === "function"
      ? (host as any).getSelectedAgentId() || "default"
      : "default";
  const sessionIds = chatId
    ? []
    : Array.from(new Set([currentSessionId() || "", "new"].filter(Boolean)));
  const draft = sessionIds
    .map((sessionId) => readSessionModel(agentId, sessionId))
    .find(Boolean) || null;

  const path = chatId
    ? `/chats/${encodeURIComponent(chatId)}/thinking`
    : `/chats/thinking-default${
        draft
          ? `?${new URLSearchParams({
              provider_id: draft.provider_id,
              model: draft.model_id,
            }).toString()}`
          : ""
      }`;

  try {
    const response = await host.fetch(path);
    if (!response.ok) return null;
    return normalizeModelSlot(await response.json());
  } catch {
    return null;
  }
}

function truncateContextText(text: string): string {
  if (text.length <= 1000) return text;
  return `${text.slice(0, 500)}\n...(已截断)...\n${text.slice(-500)}`;
}

async function copyText(value: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    // Fall through to the legacy path for non-secure contexts.
  }
  try {
    const textarea = document.createElement("textarea");
    textarea.value = value;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    textarea.remove();
    return ok;
  } catch {
    return false;
  }
}

function errorMessage(
  payload: any,
  fallback: string,
  locale: Locale,
): string {
  if (!payload) return fallback;
  const localized = locale === "en" ? payload.message_en : payload.message;
  return typeof localized === "string" && localized ? localized : fallback;
}

class PluginErrorBoundary extends React.Component<
  { children: ReactNS.ReactNode },
  { error: Error | null }
> {
  state: { error: Error | null } = { error: null };

  static getDerivedStateFromError(error: Error): { error: Error } {
    return { error };
  }

  componentDidCatch(error: Error): void {
    console.error(`[plugin:${PLUGIN_ID}] UI error`, error);
  }

  render(): ReactNS.ReactNode {
    if (this.state.error) {
      return (
        <span title="AI prompt polish UI failed; refresh the page.">⚠️</span>
      );
    }
    return this.props.children;
  }
}

function PromptPolishButton(): ReactNS.ReactElement {
  const locale = pickLocale(useHostLocale());
  const text = TEXT[locale];
  const anchorRef = React.useRef<HTMLSpanElement | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [hasText, setHasText] = React.useState(false);
  const [templates, setTemplates] = React.useState<TemplateInfo[]>(
    FALLBACK_TEMPLATES,
  );
  const [defaultId, setDefaultId] = React.useState("general");
  const [selectedId, setSelectedId] = React.useState<string>(
    () => readLS("selected") || "",
  );
  const [includeContext, setIncludeContext] = React.useState<boolean>(
    () => readLS("include-context") === "1",
  );
  const [contextRounds, setContextRounds] = React.useState<number>(() => {
    const value = parseInt(readLS("context-rounds") || "3", 10);
    return Number.isFinite(value) ? Math.min(20, Math.max(1, value)) : 3;
  });
  const [settingsOpen, setSettingsOpen] = React.useState(false);
  const [managerOpen, setManagerOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<EditingTemplate | null>(null);
  const [savingTemplate, setSavingTemplate] = React.useState(false);
  const [preview, setPreview] = React.useState<PreviewState | null>(null);
  const [showRequest, setShowRequest] = React.useState(false);
  const [iteration, setIteration] = React.useState(0);

  const lastPolishedRef = React.useRef("");
  const lastRawRef = React.useRef("");
  const lastTemplateRef = React.useRef("");

  const selectedTemplate =
    templates.find((item) => item.id === selectedId) ||
    templates.find((item) => item.id === defaultId) ||
    templates[0];

  const loadTemplates = async (): Promise<void> => {
    if (!host) return;
    try {
      const response = await host.fetch(`${API_BASE}/templates`);
      const data = await response.json().catch(() => null);
      if (!response.ok || !data || !Array.isArray(data.templates)) return;
      const next: TemplateInfo[] = data.templates;
      setTemplates(next);
      const nextDefault = typeof data.default === "string" ? data.default : "general";
      setDefaultId(nextDefault);
      setSelectedId((previous) => {
        const stored = previous || readLS("selected") || "";
        const valid = next.some((item) => item.id === stored);
        return valid ? stored : nextDefault;
      });
    } catch {
      // Keep the local fallback so the button remains usable.
    }
  };

  React.useEffect(() => {
    void loadTemplates();
  }, []);

  React.useEffect(() => {
    const sync = () => {
      const element = findSenderTextarea(anchorRef.current);
      setHasText(Boolean(element && element.value.trim()));
    };
    sync();
    document.addEventListener("input", sync, true);
    document.addEventListener("focusin", sync, true);
    return () => {
      document.removeEventListener("input", sync, true);
      document.removeEventListener("focusin", sync, true);
    };
  }, []);

  const copyResult = async (value: string): Promise<void> => {
    const ok = await copyText(value);
    if (ok) message?.success?.(text.copied);
    else message?.error?.(text.copyFailed);
  };

  const undo = (raw: string): void => {
    const fresh = readDraft(anchorRef.current);
    if (fresh && writeDraft(fresh, fresh.text, raw, anchorRef.current)) {
      message?.info?.(text.undone);
      return;
    }
    message?.warning?.(text.stale);
  };

  const fetchRecentContext = async (): Promise<string> => {
    if (!includeContext || !host) return "";
    const match = window.location.pathname.match(/\/chat\/([^/?#]+)/);
    const chatId = match ? decodeURIComponent(match[1]) : "";
    if (!chatId) return "";
    try {
      const response = await host.fetch(`/chats/${encodeURIComponent(chatId)}`);
      if (!response.ok) return "";
      const data = await response.json().catch(() => null);
      const messages = Array.isArray(data?.messages) ? data.messages : [];
      const rows: string[] = [];
      for (const current of messages) {
        if (!current || current.type === "reasoning") continue;
        if (current.role !== "user" && current.role !== "assistant") continue;
        const parts = Array.isArray(current.content) ? current.content : [];
        const text = parts
          .filter(
            (block: any) =>
              block && block.type === "text" && typeof block.text === "string",
          )
          .map((block: any) => block.text)
          .join("")
          .trim();
        if (!text) continue;
        rows.push(`${current.role}: ${truncateContextText(text)}`);
      }
      const block = rows.slice(-contextRounds * 2).join("\n");
      return block.length > 4000 ? block.slice(-4000) : block;
    } catch {
      return "";
    }
  };

  const runPolish = async (
    options: {
      templateId?: string;
      mode?: "polish" | "refine";
      textOverride?: string;
    } = {},
  ): Promise<void> => {
    if (loading) return;
    const fromOverride = options.textOverride !== undefined;
    const draft = fromOverride ? null : readDraft(anchorRef.current);
    const raw = fromOverride ? options.textOverride || "" : draft?.text || "";
    const trimmed = raw.trim();
    if (!trimmed) {
      message?.warning?.(text.empty);
      return;
    }
    if (trimmed.length > MAX_INPUT_CHARS) {
      message?.warning?.(text.tooLong);
      return;
    }
    if (!host) {
      message?.error?.(text.failed);
      return;
    }
    if (!fromOverride && !draft) {
      message?.warning?.(text.noComposer);
      return;
    }

    setLoading(true);
    const controller = new AbortController();
    const timer = window.setTimeout(
      () => controller.abort(),
      REQUEST_TIMEOUT_MS,
    );
    try {
      const model = await resolveChatModel();
      if (!model) {
        message?.error?.(text.modelUnavailable);
        return;
      }

      const templateId =
        options.templateId || selectedId || defaultId || "general";
      const mode = options.mode || "polish";
      const contextText = await fetchRecentContext();
      const response = await host.fetch(`${API_BASE}/polish`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: trimmed,
          locale,
          template_id: templateId,
          mode,
          include_context: includeContext,
          context_rounds: contextRounds,
          session_id: currentSessionId(),
          context_text: contextText,
          provider_id: model.provider_id,
          model_id: model.model_id,
        }),
        signal: controller.signal,
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok) {
        message?.error?.(
          errorMessage(
            payload,
            `${text.failed}: HTTP ${response.status}`,
            locale,
          ),
        );
        return;
      }
      const polished =
        payload && typeof payload.text === "string" ? payload.text.trim() : "";
      if (!polished) {
        message?.error?.(text.emptyResult);
        return;
      }

      const targetDraft = draft || readDraft(anchorRef.current);
      if (
        !targetDraft ||
        !writeDraft(targetDraft, targetDraft.text, polished, anchorRef.current)
      ) {
        message?.warning?.(text.stale);
        return;
      }

      const nextIteration = mode === "refine" ? iteration + 1 : 0;
      setIteration(nextIteration);
      setSelectedId(templateId);
      writeLS("selected", templateId);
      lastPolishedRef.current = polished;
      lastRawRef.current = raw;
      lastTemplateRef.current =
        typeof payload.template_id === "string"
          ? payload.template_id
          : templateId;

      const debug: DebugInfo | null =
        payload && payload.debug && typeof payload.debug === "object"
          ? (payload.debug as DebugInfo)
          : null;
      const successLabel =
        mode === "refine"
          ? `${text.refined} #${nextIteration}`
          : text.success;
      const fallbackNote = payload?.model_fallback ? text.modelFallback : "";

      message?.success?.({
        content: React.createElement(
          "span",
          null,
          successLabel,
          fallbackNote ? `（${fallbackNote}）` : "",
          " ",
          React.createElement(
            "a",
            {
              role: "button",
              style: { marginLeft: 4 },
              onClick: () => {
                void copyResult(polished);
              },
            },
            text.copy,
          ),
          React.createElement(
            "a",
            {
              role: "button",
              style: { marginLeft: 8 },
              onClick: () => {
                setShowRequest(false);
                setPreview({ text: polished, debug });
              },
            },
            text.view,
          ),
          React.createElement(
            "a",
            {
              role: "button",
              style: { marginLeft: 8 },
              onClick: () => undo(raw),
            },
            text.undo,
          ),
        ),
        duration: 8,
      });
    } catch (error: any) {
      if (error && error.name === "AbortError") {
        message?.error?.(text.timeout);
      } else {
        message?.error?.(text.failed);
      }
    } finally {
      window.clearTimeout(timer);
      setLoading(false);
    }
  };

  const setDefault = async (id: string): Promise<void> => {
    if (!host) return;
    try {
      const response = await host.fetch(`${API_BASE}/templates/default`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok) {
        message?.error?.(errorMessage(payload, text.defaultFailed, locale));
        return;
      }
      setDefaultId(id);
      message?.success?.(text.defaultSet);
      await loadTemplates();
    } catch {
      message?.error?.(text.defaultFailed);
    }
  };

  const saveTemplate = async (): Promise<void> => {
    if (!host || !editing) return;
    const name = editing.name.trim();
    const prompt = editing.system_prompt.trim();
    if (!name) {
      message?.warning?.(text.templateNameRequired);
      return;
    }
    if (prompt.length < MIN_TEMPLATE_PROMPT_CHARS) {
      message?.warning?.(text.templatePromptRequired);
      return;
    }
    setSavingTemplate(true);
    try {
      const path = editing.id
        ? `${API_BASE}/templates/${encodeURIComponent(editing.id)}`
        : `${API_BASE}/templates`;
      const response = await host.fetch(path, {
        method: editing.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, system_prompt: prompt }),
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok) {
        message?.error?.(errorMessage(payload, text.saveFailed, locale));
        return;
      }
      message?.success?.(text.templateSaved);
      setEditing(null);
      await loadTemplates();
    } catch {
      message?.error?.(text.saveFailed);
    } finally {
      setSavingTemplate(false);
    }
  };

  const deleteTemplate = async (id: string): Promise<void> => {
    if (!host) return;
    try {
      const response = await host.fetch(
        `${API_BASE}/templates/${encodeURIComponent(id)}`,
        { method: "DELETE" },
      );
      const payload = await response.json().catch(() => null);
      if (!response.ok) {
        message?.error?.(errorMessage(payload, text.deleteFailed, locale));
        return;
      }
      message?.success?.(text.templateDeleted);
      await loadTemplates();
    } catch {
      message?.error?.(text.deleteFailed);
    }
  };

  const onMenuClick = (info: any): void => {
    const key = info?.key;
    if (key === "manage") {
      setManagerOpen(true);
      return;
    }
    if (key === "settings") {
      setSettingsOpen(true);
      return;
    }
    if (typeof key === "string" && key) {
      setSelectedId(key);
      writeLS("selected", key);
      void runPolish({ templateId: key });
    }
  };

  const menuItems: any[] = templates.map((item) => ({
    key: item.id,
    label: `${item.is_default ? "⭐ " : ""}${templateName(item, locale)}`,
  }));
  menuItems.push({ type: "divider" });
  menuItems.push({ key: "manage", label: text.manageTemplates });
  menuItems.push({ key: "settings", label: text.settings });

  const saveSettings = (): void => {
    writeLS("include-context", includeContext ? "1" : "0");
    writeLS("context-rounds", String(contextRounds));
    setSettingsOpen(false);
  };

  const tooltipTitle = selectedTemplate
    ? `${text.tooltip} · ${templateName(selectedTemplate, locale)}`
    : text.tooltip;

  const trigger = (
    <span
      ref={anchorRef}
      style={{ display: "inline-flex", alignItems: "center" }}
    >
      <Tooltip title={tooltipTitle}>
        {DropdownButton ? (
          <DropdownButton
            type="text"
            size="small"
            icon={DownOutlined ? <DownOutlined /> : undefined}
            menu={{ items: menuItems, onClick: onMenuClick }}
            onClick={() => {
              void runPolish();
            }}
            buttonsRender={(buttons: any[]) => {
              const [left, right] = buttons;
              return [
                React.cloneElement(left, {
                  id: "prompt-polish-btn",
                  "aria-label": text.tooltip,
                  disabled: !hasText || loading,
                  loading,
                }),
                right,
              ];
            }}
          >
            {HighlightOutlined ? <HighlightOutlined /> : "✨"}
          </DropdownButton>
        ) : (
          <span style={{ display: "inline-flex", alignItems: "center" }}>
            <Button
              id="prompt-polish-btn"
              type="text"
              size="small"
              shape="circle"
              aria-label={text.tooltip}
              disabled={!hasText || loading}
              loading={loading}
              icon={
                HighlightOutlined && !loading ? <HighlightOutlined /> : undefined
              }
              onClick={() => {
                void runPolish();
              }}
            />
            <Dropdown
              menu={{ items: menuItems, onClick: onMenuClick }}
              trigger={["click"]}
            >
              <Button
                type="text"
                size="small"
                shape="circle"
                aria-label={text.manageTemplates}
                disabled={loading}
                icon={DownOutlined ? <DownOutlined /> : "▾"}
              />
            </Dropdown>
          </span>
        )}
      </Tooltip>
    </span>
  );

  return (
    <>
      {trigger}
      <Modal
        open={settingsOpen}
        title={text.settings}
        onCancel={() => setSettingsOpen(false)}
        onOk={saveSettings}
        okText={text.save}
        cancelText={text.cancel}
        okButtonProps={{ "data-testid": "prompt-polish-save-settings" }}
        destroyOnHidden
      >
        <Checkbox
          data-testid="prompt-polish-context-toggle"
          checked={includeContext}
          onChange={(event: any) => setIncludeContext(Boolean(event.target.checked))}
        >
          {text.includeContext}
        </Checkbox>
        <div style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 8 }}>
          <span>{text.contextRounds}</span>
          <InputNumber
            min={1}
            max={20}
            value={contextRounds}
            disabled={!includeContext}
            onChange={(value: any) =>
              setContextRounds(typeof value === "number" ? value : 3)
            }
          />
        </div>
        <div style={{ marginTop: 10, color: "#888", fontSize: 12 }}>
          {text.contextHint}
        </div>
      </Modal>

      <Modal
        open={managerOpen}
        title={text.manageTemplates}
        width={720}
        footer={null}
        onCancel={() => {
          setManagerOpen(false);
          setEditing(null);
        }}
        destroyOnHidden
      >
        <div style={{ marginBottom: 12 }}>
          <Button
            data-testid="prompt-polish-new-template"
            type="primary"
            icon={PlusOutlined ? <PlusOutlined /> : undefined}
            onClick={() => setEditing({ name: "", system_prompt: "" })}
          >
            {text.newTemplate}
          </Button>
        </div>
        {editing ? (
          <div
            style={{
              border: "1px solid #e5e7eb",
              borderRadius: 8,
              padding: 12,
              marginBottom: 12,
            }}
          >
            <Input
              value={editing.name}
              placeholder={text.templateName}
              onChange={(event: any) =>
                setEditing({ ...editing, name: event.target.value })
              }
            />
            <TextArea
              rows={6}
              style={{ marginTop: 8 }}
              value={editing.system_prompt}
              placeholder={text.templatePromptHint}
              onChange={(event: any) =>
                setEditing({ ...editing, system_prompt: event.target.value })
              }
            />
            <Space style={{ marginTop: 8 }}>
              <Button
                data-testid="prompt-polish-save-template"
                type="primary"
                loading={savingTemplate}
                onClick={() => {
                  void saveTemplate();
                }}
              >
                {text.save}
              </Button>
              <Button onClick={() => setEditing(null)}>{text.cancel}</Button>
            </Space>
          </div>
        ) : null}
        <List
          dataSource={templates}
          locale={{ emptyText: text.noTemplates }}
          renderItem={(item: TemplateInfo) => (
            <ListItem
              data-testid={`prompt-polish-template-${item.id}`}
              actions={[
                <Button
                  key="star"
                  data-testid={`prompt-polish-star-${item.id}`}
                  type="text"
                  size="small"
                  title={item.is_default ? text.default : text.setDefault}
                  icon={
                    item.is_default
                      ? StarFilled
                        ? <StarFilled style={{ color: "#f5a623" }} />
                        : "⭐"
                      : StarOutlined
                        ? <StarOutlined />
                        : "☆"
                  }
                  onClick={() => {
                    void setDefault(item.id);
                  }}
                />,
                !item.builtin ? (
                  <Button
                    key="edit"
                    data-testid={`prompt-polish-edit-${item.id}`}
                    type="text"
                    size="small"
                    title={text.editTemplate}
                    icon={EditOutlined ? <EditOutlined /> : undefined}
                    onClick={() =>
                      setEditing({
                        id: item.id,
                        name: templateName(item, locale),
                        system_prompt: item.system_prompt || "",
                      })
                    }
                  />
                ) : null,
                !item.builtin ? (
                  <Popconfirm
                    key="delete"
                    title={text.confirmDelete}
                    okText={text.delete}
                    cancelText={text.cancel}
                    onConfirm={() => {
                      void deleteTemplate(item.id);
                    }}
                  >
                    <Button
                      data-testid={`prompt-polish-delete-${item.id}`}
                      type="text"
                      size="small"
                      danger
                      title={text.delete}
                      icon={DeleteOutlined ? <DeleteOutlined /> : undefined}
                    />
                  </Popconfirm>
                ) : null,
              ].filter(Boolean)}
            >
              <ListItemMeta
                title={
                  <Space>
                    <span>{templateName(item, locale)}</span>
                    {item.is_default ? <Tag color="gold">{text.default}</Tag> : null}
                    {item.builtin ? (
                      <Tag>{text.builtin}</Tag>
                    ) : (
                      <Tag color="blue">{text.custom}</Tag>
                    )}
                  </Space>
                }
              />
            </ListItem>
          )}
        />
      </Modal>

      <Modal
        open={Boolean(preview)}
        title={text.result}
        width={680}
        onCancel={() => setPreview(null)}
        footer={
          <Space>
            <Button
              data-testid="prompt-polish-preview-copy"
              icon={CopyOutlined ? <CopyOutlined /> : undefined}
              onClick={() => {
                if (preview) void copyResult(preview.text);
              }}
            >
              {text.copy}
            </Button>
            <Button
              data-testid="prompt-polish-preview-details"
              icon={InfoCircleOutlined ? <InfoCircleOutlined /> : undefined}
              onClick={() => setShowRequest((value) => !value)}
            >
              {text.requestDetails}
            </Button>
            <Button
              data-testid="prompt-polish-preview-refine"
              type="primary"
              onClick={() => {
                const current = preview;
                setPreview(null);
                if (current) {
                  void runPolish({
                    mode: "refine",
                    textOverride: current.text,
                    templateId: lastTemplateRef.current || selectedId,
                  });
                }
              }}
            >
              {text.continueRefine}
            </Button>
            <Button onClick={() => setPreview(null)}>{text.close}</Button>
          </Space>
        }
        destroyOnHidden
      >
        <TextArea value={preview?.text || ""} readOnly rows={12} />
        {showRequest && preview?.debug ? (
          <div style={{ marginTop: 12 }}>
            <div style={{ color: "#666", fontSize: 12, marginBottom: 6 }}>
              {text.template}:{" "}
              {debugTemplateName(preview.debug.template_name, locale) ||
                preview.debug.template_id}{" "}
              · {text.model}: {preview.debug.model} · {text.context}:{" "}
              {preview.debug.context_used ? text.yes : text.no}
            </div>
            <div style={{ marginBottom: 4 }}>{text.systemPrompt}</div>
            <TextArea
              value={preview.debug.system_prompt}
              readOnly
              rows={6}
            />
            <div style={{ margin: "8px 0 4px" }}>{text.userPrompt}</div>
            <TextArea value={preview.debug.user_prompt} readOnly rows={6} />
          </div>
        ) : null}
      </Modal>
    </>
  );
}

let senderDisposable: any = null;

function cleanup(): void {
  const disposable = senderDisposable;
  senderDisposable = null;
  try {
    disposable?.dispose?.();
  } catch {
    // Already disposed by the host.
  }
  try {
    window.removeEventListener("pagehide", cleanup);
  } catch {
    // Ignore.
  }
}

function register(): void {
  if (!host || !window.QwenPaw?.chat?.sender?.addPrefix) {
    console.error(
      `[plugin:${PLUGIN_ID}] host SDK is unavailable; plugin not registered`,
    );
    return;
  }
  try {
    (window as any).__promptPolishCleanup?.();
  } catch {
    // Ignore a stale cleanup from a previous bundle evaluation.
  }
  senderDisposable = window.QwenPaw.chat.sender.addPrefix(
    PLUGIN_ID,
    <PluginErrorBoundary>
      <PromptPolishButton />
    </PluginErrorBoundary>,
    { id: "prompt-polish-btn", order: 100 },
  );
  (window as any).__promptPolishCleanup = cleanup;
  window.addEventListener("pagehide", cleanup);
  console.info(`[plugin:${PLUGIN_ID}] AI prompt polish button registered`);
}

register();
