/**
 * AI Prompt Polish — frontend plugin for the QwenPaw Console.
 *
 * Registers one button in the chat composer prefix. Clicking it:
 *   1. reads the current draft (SDK `chat.composer` when available, DOM otherwise),
 *   2. asks the plugin backend to polish it with the workspace model,
 *   3. writes the result back into the composer without sending it.
 *
 * React / antd are provided by the host; this bundle has no runtime imports.
 */
import type * as ReactNS from "react";

const host = window.QwenPaw?.host;
const React: typeof ReactNS = host?.React as typeof ReactNS;
const antd = host?.antd ?? {};
const { Button, Tooltip, message } = antd;
const antdIcons = host?.antdIcons ?? {};
const HighlightOutlined = antdIcons.HighlightOutlined;

const PLUGIN_ID = "prompt-polish";
const API_PATH = "/prompt-polish/polish";
const MAX_INPUT_CHARS = 12_000;
const REQUEST_TIMEOUT_MS = 70_000;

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
    stale: "润色完成，但输入框内容已变化，未自动覆盖",
    undo: "撤销",
    undone: "已恢复原文",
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
    stale: "Polished, but the draft changed meanwhile; it was not overwritten",
    undo: "Undo",
    undone: "Original text restored",
  },
};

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

function useHostLocale(): string {
  return typeof host?.useLocale === "function" ? host.useLocale() : "zh";
}

function pickLocale(raw: string): Locale {
  return (raw || "").toLowerCase().startsWith("zh") ? "zh" : "en";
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

/** Find the visible sender textarea that owns the given node. */
function findSenderTextarea(
  anchor: HTMLElement | null,
): HTMLTextAreaElement | null {
  let node: HTMLElement | null = anchor;
  for (let depth = 0; node && depth < 12; depth += 1) {
    if (node.matches?.('[class*="sender"]')) {
      const textarea = node.querySelector("textarea");
      if (textarea instanceof HTMLTextAreaElement) return textarea;
    }
    node = node.parentElement;
  }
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

function errorMessage(
  payload: any,
  fallback: string,
  locale: Locale,
): string {
  if (!payload) return fallback;
  const localized = locale === "en" ? payload.message_en : payload.message;
  return typeof localized === "string" && localized ? localized : fallback;
}

function PromptPolishButton(): ReactNS.ReactElement {
  const locale = pickLocale(useHostLocale());
  const text = TEXT[locale];
  const anchorRef = React.useRef<HTMLSpanElement | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [hasText, setHasText] = React.useState(false);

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

  const onClick = async () => {
    if (loading) return;
    const draft = readDraft(anchorRef.current);
    if (!draft) {
      message?.warning?.(text.noComposer);
      return;
    }
    if (!host) {
      message?.error?.(text.failed);
      return;
    }
    const raw = draft.text;
    const trimmed = raw.trim();
    if (!trimmed) {
      message?.warning?.(text.empty);
      return;
    }
    if (trimmed.length > MAX_INPUT_CHARS) {
      message?.warning?.(text.tooLong);
      return;
    }

    setLoading(true);
    const controller = new AbortController();
    const timer = window.setTimeout(
      () => controller.abort(),
      REQUEST_TIMEOUT_MS,
    );
    try {
      const response = await host.fetch(API_PATH, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: trimmed,
          locale,
          style: "structured",
        }),
        signal: controller.signal,
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok) {
        message?.error?.(
          errorMessage(payload, `${text.failed}: HTTP ${response.status}`, locale),
        );
        return;
      }
      const polished =
        payload && typeof payload.text === "string" ? payload.text.trim() : "";
      if (!polished) {
        message?.error?.(text.emptyResult);
        return;
      }

      const element = draft.element;
      if (!writeDraft(draft, raw, polished, anchorRef.current)) {
        message?.warning?.(text.stale);
        return;
      }
      message?.success?.({
        content: React.createElement(
          "span",
          null,
          `${text.success} `,
          React.createElement(
            "a",
            {
              role: "button",
              style: { marginLeft: 4 },
              onClick: () => {
                const restored = element
                  ? writeDraft(
                      { text: polished, snapshot: null, element },
                      polished,
                      raw,
                      anchorRef.current,
                    )
                  : false;
                if (restored) message?.info?.(text.undone);
                else message?.warning?.(text.stale);
              },
            },
            text.undo,
          ),
        ),
        duration: 6,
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

  return React.createElement(
    "span",
    {
      ref: anchorRef,
      style: { display: "inline-flex", alignItems: "center" },
    },
    React.createElement(
      Tooltip,
      { title: text.tooltip },
      React.createElement(
        Button,
        {
          id: "prompt-polish-btn",
          type: "text",
          size: "small",
          shape: "circle",
          "aria-label": text.tooltip,
          disabled: !hasText,
          loading,
          icon:
            HighlightOutlined && !loading
              ? React.createElement(HighlightOutlined)
              : undefined,
          onClick: () => {
            void onClick();
          },
        },
      ),
    ),
  );
}

function register(): void {
  if (!host || !window.QwenPaw?.chat?.sender?.addPrefix) {
    console.error(
      `[plugin:${PLUGIN_ID}] host SDK is unavailable; plugin not registered`,
    );
    return;
  }
  window.QwenPaw.chat.sender.addPrefix(PLUGIN_ID, React.createElement(PromptPolishButton), {
    id: "prompt-polish-btn",
    order: 100,
  });
  console.info(`[plugin:${PLUGIN_ID}] AI prompt polish button registered`);
}

register();
