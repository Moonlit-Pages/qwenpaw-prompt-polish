var ze;
const a = (ze = window.QwenPaw) == null ? void 0 : ze.host, r = a == null ? void 0 : a.React, st = (a == null ? void 0 : a.antd) ?? {}, {
  Button: x,
  Tooltip: ut,
  message: t,
  Dropdown: G,
  Modal: oe,
  Input: K,
  InputNumber: dt,
  Checkbox: pt,
  Tag: le,
  List: I,
  Popconfirm: mt,
  Space: ie
} = st, ft = (a == null ? void 0 : a.antdIcons) ?? {}, {
  HighlightOutlined: q,
  DownOutlined: B,
  StarOutlined: ke,
  StarFilled: $e,
  EditOutlined: Ae,
  DeleteOutlined: Oe,
  PlusOutlined: De,
  CopyOutlined: Le,
  InfoCircleOutlined: Fe
} = ft, X = "prompt-polish", k = "/prompt-polish", ce = 12e3, ht = 7e4, se = 10, H = K == null ? void 0 : K.TextArea, yt = I == null ? void 0 : I.Item;
var Ue;
const wt = (Ue = I == null ? void 0 : I.Item) == null ? void 0 : Ue.Meta, Me = G == null ? void 0 : G.Button, vt = {
  zh: {
    tooltip: "AI 润色提示词",
    empty: "请先输入要润色的提示词",
    tooLong: `提示词超过 ${ce} 字，请精简后再润色`,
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
    templatePromptRequired: `模板指令至少 ${se} 个字符`,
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
    modelUnavailable: "无法读取当前会话模型，本次未润色；请刷新页面或升级 QwenPaw"
  },
  en: {
    tooltip: "Polish prompt with AI",
    empty: "Enter a prompt to polish first",
    tooLong: `Prompt exceeds ${ce} characters; shorten it first`,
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
    templatePromptRequired: `Template instructions must be at least ${se} characters`,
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
    modelUnavailable: "Could not read the current chat model; nothing was polished. Refresh the page or upgrade QwenPaw."
  }
}, Et = [
  {
    id: "general",
    name: { zh: "通用润色", en: "General" },
    builtin: !0,
    style: "structured",
    is_default: !0
  },
  {
    id: "coding",
    name: { zh: "代码任务", en: "Coding" },
    builtin: !0,
    style: "structured",
    is_default: !1
  },
  {
    id: "writing",
    name: { zh: "写作文案", en: "Writing" },
    builtin: !0,
    style: "structured",
    is_default: !1
  },
  {
    id: "analysis",
    name: { zh: "数据分析", en: "Analysis" },
    builtin: !0,
    style: "structured",
    is_default: !1
  },
  {
    id: "translate",
    name: { zh: "翻译", en: "Translation" },
    builtin: !0,
    style: "structured",
    is_default: !1
  }
];
function xt() {
  return typeof (a == null ? void 0 : a.useLocale) == "function" ? a.useLocale() : "zh";
}
function Tt(n) {
  return (n || "").toLowerCase().startsWith("zh") ? "zh" : "en";
}
function j(n) {
  try {
    return localStorage.getItem(`prompt-polish:${n}`) || "";
  } catch {
    return "";
  }
}
function Q(n, e) {
  try {
    localStorage.setItem(`prompt-polish:${n}`, e);
  } catch {
  }
}
function J(n, e) {
  return n ? typeof n.name == "string" ? n.name : n.name[e] || n.name.zh || n.name.en || n.id : "";
}
function St(n, e) {
  return n ? typeof n == "string" ? n : n[e] || n.zh || n.en || "" : "";
}
function bt(n, e) {
  var i;
  const c = (i = Object.getOwnPropertyDescriptor(
    window.HTMLTextAreaElement.prototype,
    "value"
  )) == null ? void 0 : i.set;
  c ? c.call(n, e) : n.value = e, n.selectionStart = n.selectionEnd = e.length, n.dispatchEvent(new Event("input", { bubbles: !0 }));
}
function V(n) {
  var E;
  let e = n;
  for (let b = 0; e && b < 12; b += 1) {
    if ((E = e.matches) != null && E.call(e, '[class*="sender"]')) {
      const $ = e.querySelector(
        'textarea[data-sender-input="true"]'
      );
      if ($) return $;
      const A = e.querySelector("textarea");
      if (A instanceof HTMLTextAreaElement) return A;
    }
    e = e.parentElement;
  }
  const i = Array.from(
    document.querySelectorAll(
      'textarea[data-sender-input="true"]'
    )
  ).find((b) => b.offsetParent !== null);
  if (i) return i;
  const v = document.activeElement instanceof HTMLElement ? document.activeElement.closest('[class*="sender"]') : null, h = v == null ? void 0 : v.querySelector("textarea");
  if (h instanceof HTMLTextAreaElement) return h;
  const y = Array.from(
    document.querySelectorAll('[class*="sender"] textarea')
  );
  return y.find((b) => b.offsetParent !== null) ?? y[y.length - 1] ?? null;
}
function me() {
  var n, e;
  return (e = (n = window.QwenPaw) == null ? void 0 : n.chat) == null ? void 0 : e.composer;
}
function ae(n) {
  const e = me();
  if (e && typeof e.read == "function")
    try {
      const i = e.read();
      if (i && typeof i.text == "string")
        return {
          text: i.text,
          snapshot: i,
          element: V(n)
        };
    } catch {
    }
  const c = V(n);
  return c ? { text: c.value, snapshot: null, element: c } : null;
}
function Ne(n, e, c, i) {
  const v = me();
  if (n.snapshot && v && typeof v.replace == "function")
    try {
      if (v.replace(n.snapshot, c)) return !0;
    } catch {
    }
  const h = n.element && n.element.isConnected ? n.element : V(i);
  return !h || h.value !== e ? !1 : (bt(h, c), h.focus(), !0);
}
function qe() {
  try {
    const n = a == null ? void 0 : a.getCurrentSessionId;
    if (typeof n == "function") {
      const e = n();
      return typeof e == "string" && e ? e : null;
    }
  } catch {
  }
  return null;
}
function Ct() {
  try {
    const n = window.location.pathname.match(/\/chat\/([^/?#]+)/);
    return n ? decodeURIComponent(n[1]) : "";
  } catch {
    return "";
  }
}
function ue(n) {
  if (!n || typeof n != "object") return null;
  const e = n.provider_id ?? n.providerId, c = n.model_id ?? n.modelId ?? n.model;
  return typeof e != "string" || !e || typeof c != "string" || !c ? null : {
    provider_id: e,
    model_id: c,
    source: typeof n.model_source == "string" ? n.model_source : void 0
  };
}
function gt(n, e) {
  try {
    const c = `qwenpaw-session-model:${n}:${e}`, i = sessionStorage.getItem(c);
    return i ? ue(JSON.parse(i)) : null;
  } catch {
    return null;
  }
}
async function Pt() {
  var h;
  try {
    const y = (h = me()) == null ? void 0 : h.model;
    if (typeof y == "function") {
      const E = ue(await y());
      if (E)
        return { ...E, source: E.source || "composer" };
    }
  } catch {
  }
  if (!a) return null;
  const n = Ct(), e = typeof a.getSelectedAgentId == "function" && a.getSelectedAgentId() || "default", i = (n ? [] : Array.from(new Set([qe() || "", "new"].filter(Boolean)))).map((y) => gt(e, y)).find(Boolean) || null, v = n ? `/chats/${encodeURIComponent(n)}/thinking` : `/chats/thinking-default${i ? `?${new URLSearchParams({
    provider_id: i.provider_id,
    model: i.model_id
  }).toString()}` : ""}`;
  try {
    const y = await a.fetch(v);
    return y.ok ? ue(await y.json()) : null;
  } catch {
    return null;
  }
}
function It(n) {
  return n.length <= 1e3 ? n : `${n.slice(0, 500)}
...(已截断)...
${n.slice(-500)}`;
}
async function _t(n) {
  try {
    return await navigator.clipboard.writeText(n), !0;
  } catch {
  }
  try {
    const e = document.createElement("textarea");
    e.value = n, e.style.position = "fixed", e.style.opacity = "0", document.body.appendChild(e), e.select();
    const c = document.execCommand("copy");
    return e.remove(), c;
  } catch {
    return !1;
  }
}
function W(n, e, c) {
  if (!n) return e;
  const i = c === "en" ? n.message_en : n.message;
  return typeof i == "string" && i ? i : e;
}
class Rt extends r.Component {
  constructor() {
    super(...arguments), this.state = { error: null };
  }
  static getDerivedStateFromError(e) {
    return { error: e };
  }
  componentDidCatch(e) {
    console.error(`[plugin:${X}] UI error`, e);
  }
  render() {
    return this.state.error ? /* @__PURE__ */ r.createElement("span", { title: "AI prompt polish UI failed; refresh the page." }, "⚠️") : this.props.children;
  }
}
function kt() {
  const n = Tt(xt()), e = vt[n], c = r.useRef(null), [i, v] = r.useState(!1), [h, y] = r.useState(!1), [E, b] = r.useState(
    Et
  ), [$, A] = r.useState("general"), [Y, Z] = r.useState(
    () => j("selected") || ""
  ), [O, Be] = r.useState(
    () => j("include-context") === "1"
  ), [F, He] = r.useState(() => {
    const o = parseInt(j("context-rounds") || "3", 10);
    return Number.isFinite(o) ? Math.min(20, Math.max(1, o)) : 3;
  }), [je, ee] = r.useState(!1), [Qe, fe] = r.useState(!1), [T, g] = r.useState(null), [Je, he] = r.useState(!1), [d, M] = r.useState(null), [We, ye] = r.useState(!1), [Ge, Ke] = r.useState(0), Xe = r.useRef(""), Ve = r.useRef(""), we = r.useRef(""), ve = E.find((o) => o.id === Y) || E.find((o) => o.id === $) || E[0], N = async () => {
    if (a)
      try {
        const o = await a.fetch(`${k}/templates`), l = await o.json().catch(() => null);
        if (!o.ok || !l || !Array.isArray(l.templates)) return;
        const s = l.templates;
        b(s);
        const u = typeof l.default == "string" ? l.default : "general";
        A(u), Z((p) => {
          const m = p || j("selected") || "";
          return s.some((f) => f.id === m) ? m : u;
        });
      } catch {
      }
  };
  r.useEffect(() => {
    N();
  }, []), r.useEffect(() => {
    const o = () => {
      const l = V(c.current);
      y(!!(l && l.value.trim()));
    };
    return o(), document.addEventListener("input", o, !0), document.addEventListener("focusin", o, !0), () => {
      document.removeEventListener("input", o, !0), document.removeEventListener("focusin", o, !0);
    };
  }, []);
  const Ee = async (o) => {
    var s, u;
    await _t(o) ? (s = t == null ? void 0 : t.success) == null || s.call(t, e.copied) : (u = t == null ? void 0 : t.error) == null || u.call(t, e.copyFailed);
  }, Ye = (o) => {
    var s, u;
    const l = ae(c.current);
    if (l && Ne(l, l.text, o, c.current)) {
      (s = t == null ? void 0 : t.info) == null || s.call(t, e.undone);
      return;
    }
    (u = t == null ? void 0 : t.warning) == null || u.call(t, e.stale);
  }, Ze = async () => {
    if (!O || !a) return "";
    const o = window.location.pathname.match(/\/chat\/([^/?#]+)/), l = o ? decodeURIComponent(o[1]) : "";
    if (!l) return "";
    try {
      const s = await a.fetch(`/chats/${encodeURIComponent(l)}`);
      if (!s.ok) return "";
      const u = await s.json().catch(() => null), p = Array.isArray(u == null ? void 0 : u.messages) ? u.messages : [], m = [];
      for (const f of p) {
        if (!f || f.type === "reasoning" || f.role !== "user" && f.role !== "assistant") continue;
        const P = (Array.isArray(f.content) ? f.content : []).filter(
          (C) => C && C.type === "text" && typeof C.text == "string"
        ).map((C) => C.text).join("").trim();
        P && m.push(`${f.role}: ${It(P)}`);
      }
      const S = m.slice(-F * 2).join(`
`);
      return S.length > 4e3 ? S.slice(-4e3) : S;
    } catch {
      return "";
    }
  }, z = async (o = {}) => {
    var f, _, P, C, Te, Se, be, Ce, ge, Pe, Ie;
    if (i) return;
    const l = o.textOverride !== void 0, s = l ? null : ae(c.current), u = l ? o.textOverride || "" : (s == null ? void 0 : s.text) || "", p = u.trim();
    if (!p) {
      (f = t == null ? void 0 : t.warning) == null || f.call(t, e.empty);
      return;
    }
    if (p.length > ce) {
      (_ = t == null ? void 0 : t.warning) == null || _.call(t, e.tooLong);
      return;
    }
    if (!a) {
      (P = t == null ? void 0 : t.error) == null || P.call(t, e.failed);
      return;
    }
    if (!l && !s) {
      (C = t == null ? void 0 : t.warning) == null || C.call(t, e.noComposer);
      return;
    }
    v(!0);
    const m = new AbortController(), S = window.setTimeout(
      () => m.abort(),
      ht
    );
    try {
      const R = await Pt();
      if (!R) {
        (Te = t == null ? void 0 : t.error) == null || Te.call(t, e.modelUnavailable);
        return;
      }
      const U = o.templateId || Y || $ || "general", te = o.mode || "polish", it = await Ze(), ne = await a.fetch(`${k}/polish`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: p,
          locale: n,
          template_id: U,
          mode: te,
          include_context: O,
          context_rounds: F,
          session_id: qe(),
          context_text: it,
          provider_id: R.provider_id,
          model_id: R.model_id
        }),
        signal: m.signal
      }), w = await ne.json().catch(() => null);
      if (!ne.ok) {
        (Se = t == null ? void 0 : t.error) == null || Se.call(
          t,
          W(
            w,
            `${e.failed}: HTTP ${ne.status}`,
            n
          )
        );
        return;
      }
      const L = w && typeof w.text == "string" ? w.text.trim() : "";
      if (!L) {
        (be = t == null ? void 0 : t.error) == null || be.call(t, e.emptyResult);
        return;
      }
      const re = s || ae(c.current);
      if (!re || !Ne(re, re.text, L, c.current)) {
        (Ce = t == null ? void 0 : t.warning) == null || Ce.call(t, e.stale);
        return;
      }
      const _e = te === "refine" ? Ge + 1 : 0;
      Ke(_e), Z(U), Q("selected", U), Xe.current = L, Ve.current = u, we.current = typeof w.template_id == "string" ? w.template_id : U;
      const at = w && w.debug && typeof w.debug == "object" ? w.debug : null, ct = te === "refine" ? `${e.refined} #${_e}` : e.success, Re = w != null && w.model_fallback ? e.modelFallback : "";
      (ge = t == null ? void 0 : t.success) == null || ge.call(t, {
        content: r.createElement(
          "span",
          null,
          ct,
          Re ? `（${Re}）` : "",
          " ",
          r.createElement(
            "a",
            {
              role: "button",
              style: { marginLeft: 4 },
              onClick: () => {
                Ee(L);
              }
            },
            e.copy
          ),
          r.createElement(
            "a",
            {
              role: "button",
              style: { marginLeft: 8 },
              onClick: () => {
                ye(!1), M({ text: L, debug: at });
              }
            },
            e.view
          ),
          r.createElement(
            "a",
            {
              role: "button",
              style: { marginLeft: 8 },
              onClick: () => Ye(u)
            },
            e.undo
          )
        ),
        duration: 8
      });
    } catch (R) {
      R && R.name === "AbortError" ? (Pe = t == null ? void 0 : t.error) == null || Pe.call(t, e.timeout) : (Ie = t == null ? void 0 : t.error) == null || Ie.call(t, e.failed);
    } finally {
      window.clearTimeout(S), v(!1);
    }
  }, et = async (o) => {
    var l, s, u;
    if (a)
      try {
        const p = await a.fetch(`${k}/templates/default`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: o })
        }), m = await p.json().catch(() => null);
        if (!p.ok) {
          (l = t == null ? void 0 : t.error) == null || l.call(t, W(m, e.defaultFailed, n));
          return;
        }
        A(o), (s = t == null ? void 0 : t.success) == null || s.call(t, e.defaultSet), await N();
      } catch {
        (u = t == null ? void 0 : t.error) == null || u.call(t, e.defaultFailed);
      }
  }, tt = async () => {
    var s, u, p, m, S;
    if (!a || !T) return;
    const o = T.name.trim(), l = T.system_prompt.trim();
    if (!o) {
      (s = t == null ? void 0 : t.warning) == null || s.call(t, e.templateNameRequired);
      return;
    }
    if (l.length < se) {
      (u = t == null ? void 0 : t.warning) == null || u.call(t, e.templatePromptRequired);
      return;
    }
    he(!0);
    try {
      const f = T.id ? `${k}/templates/${encodeURIComponent(T.id)}` : `${k}/templates`, _ = await a.fetch(f, {
        method: T.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: o, system_prompt: l })
      }), P = await _.json().catch(() => null);
      if (!_.ok) {
        (p = t == null ? void 0 : t.error) == null || p.call(t, W(P, e.saveFailed, n));
        return;
      }
      (m = t == null ? void 0 : t.success) == null || m.call(t, e.templateSaved), g(null), await N();
    } catch {
      (S = t == null ? void 0 : t.error) == null || S.call(t, e.saveFailed);
    } finally {
      he(!1);
    }
  }, nt = async (o) => {
    var l, s, u;
    if (a)
      try {
        const p = await a.fetch(
          `${k}/templates/${encodeURIComponent(o)}`,
          { method: "DELETE" }
        ), m = await p.json().catch(() => null);
        if (!p.ok) {
          (l = t == null ? void 0 : t.error) == null || l.call(t, W(m, e.deleteFailed, n));
          return;
        }
        (s = t == null ? void 0 : t.success) == null || s.call(t, e.templateDeleted), await N();
      } catch {
        (u = t == null ? void 0 : t.error) == null || u.call(t, e.deleteFailed);
      }
  }, xe = (o) => {
    const l = o == null ? void 0 : o.key;
    if (l === "manage") {
      fe(!0);
      return;
    }
    if (l === "settings") {
      ee(!0);
      return;
    }
    typeof l == "string" && l && (Z(l), Q("selected", l), z({ templateId: l }));
  }, D = E.map((o) => ({
    key: o.id,
    label: `${o.is_default ? "⭐ " : ""}${J(o, n)}`
  }));
  D.push({ type: "divider" }), D.push({ key: "manage", label: e.manageTemplates }), D.push({ key: "settings", label: e.settings });
  const rt = () => {
    Q("include-context", O ? "1" : "0"), Q("context-rounds", String(F)), ee(!1);
  }, ot = ve ? `${e.tooltip} · ${J(ve, n)}` : e.tooltip, lt = /* @__PURE__ */ r.createElement(
    "span",
    {
      ref: c,
      style: { display: "inline-flex", alignItems: "center" }
    },
    /* @__PURE__ */ r.createElement(ut, { title: ot }, Me ? /* @__PURE__ */ r.createElement(
      Me,
      {
        type: "text",
        size: "small",
        icon: B ? /* @__PURE__ */ r.createElement(B, null) : void 0,
        menu: { items: D, onClick: xe },
        onClick: () => {
          z();
        },
        buttonsRender: (o) => {
          const [l, s] = o;
          return [
            r.cloneElement(l, {
              id: "prompt-polish-btn",
              "aria-label": e.tooltip,
              disabled: !h || i,
              loading: i
            }),
            s
          ];
        }
      },
      q ? /* @__PURE__ */ r.createElement(q, null) : "✨"
    ) : /* @__PURE__ */ r.createElement("span", { style: { display: "inline-flex", alignItems: "center" } }, /* @__PURE__ */ r.createElement(
      x,
      {
        id: "prompt-polish-btn",
        type: "text",
        size: "small",
        shape: "circle",
        "aria-label": e.tooltip,
        disabled: !h || i,
        loading: i,
        icon: q && !i ? /* @__PURE__ */ r.createElement(q, null) : void 0,
        onClick: () => {
          z();
        }
      }
    ), /* @__PURE__ */ r.createElement(
      G,
      {
        menu: { items: D, onClick: xe },
        trigger: ["click"]
      },
      /* @__PURE__ */ r.createElement(
        x,
        {
          type: "text",
          size: "small",
          shape: "circle",
          "aria-label": e.manageTemplates,
          disabled: i,
          icon: B ? /* @__PURE__ */ r.createElement(B, null) : "▾"
        }
      )
    )))
  );
  return /* @__PURE__ */ r.createElement(r.Fragment, null, lt, /* @__PURE__ */ r.createElement(
    oe,
    {
      open: je,
      title: e.settings,
      onCancel: () => ee(!1),
      onOk: rt,
      okText: e.save,
      cancelText: e.cancel,
      okButtonProps: { "data-testid": "prompt-polish-save-settings" },
      destroyOnHidden: !0
    },
    /* @__PURE__ */ r.createElement(
      pt,
      {
        "data-testid": "prompt-polish-context-toggle",
        checked: O,
        onChange: (o) => Be(!!o.target.checked)
      },
      e.includeContext
    ),
    /* @__PURE__ */ r.createElement("div", { style: { marginTop: 10, display: "flex", alignItems: "center", gap: 8 } }, /* @__PURE__ */ r.createElement("span", null, e.contextRounds), /* @__PURE__ */ r.createElement(
      dt,
      {
        min: 1,
        max: 20,
        value: F,
        disabled: !O,
        onChange: (o) => He(typeof o == "number" ? o : 3)
      }
    )),
    /* @__PURE__ */ r.createElement("div", { style: { marginTop: 10, color: "#888", fontSize: 12 } }, e.contextHint)
  ), /* @__PURE__ */ r.createElement(
    oe,
    {
      open: Qe,
      title: e.manageTemplates,
      width: 720,
      footer: null,
      onCancel: () => {
        fe(!1), g(null);
      },
      destroyOnHidden: !0
    },
    /* @__PURE__ */ r.createElement("div", { style: { marginBottom: 12 } }, /* @__PURE__ */ r.createElement(
      x,
      {
        "data-testid": "prompt-polish-new-template",
        type: "primary",
        icon: De ? /* @__PURE__ */ r.createElement(De, null) : void 0,
        onClick: () => g({ name: "", system_prompt: "" })
      },
      e.newTemplate
    )),
    T ? /* @__PURE__ */ r.createElement(
      "div",
      {
        style: {
          border: "1px solid #e5e7eb",
          borderRadius: 8,
          padding: 12,
          marginBottom: 12
        }
      },
      /* @__PURE__ */ r.createElement(
        K,
        {
          value: T.name,
          placeholder: e.templateName,
          onChange: (o) => g({ ...T, name: o.target.value })
        }
      ),
      /* @__PURE__ */ r.createElement(
        H,
        {
          rows: 6,
          style: { marginTop: 8 },
          value: T.system_prompt,
          placeholder: e.templatePromptHint,
          onChange: (o) => g({ ...T, system_prompt: o.target.value })
        }
      ),
      /* @__PURE__ */ r.createElement(ie, { style: { marginTop: 8 } }, /* @__PURE__ */ r.createElement(
        x,
        {
          "data-testid": "prompt-polish-save-template",
          type: "primary",
          loading: Je,
          onClick: () => {
            tt();
          }
        },
        e.save
      ), /* @__PURE__ */ r.createElement(x, { onClick: () => g(null) }, e.cancel))
    ) : null,
    /* @__PURE__ */ r.createElement(
      I,
      {
        dataSource: E,
        locale: { emptyText: e.noTemplates },
        renderItem: (o) => /* @__PURE__ */ r.createElement(
          yt,
          {
            "data-testid": `prompt-polish-template-${o.id}`,
            actions: [
              /* @__PURE__ */ r.createElement(
                x,
                {
                  key: "star",
                  "data-testid": `prompt-polish-star-${o.id}`,
                  type: "text",
                  size: "small",
                  title: o.is_default ? e.default : e.setDefault,
                  icon: o.is_default ? $e ? /* @__PURE__ */ r.createElement($e, { style: { color: "#f5a623" } }) : "⭐" : ke ? /* @__PURE__ */ r.createElement(ke, null) : "☆",
                  onClick: () => {
                    et(o.id);
                  }
                }
              ),
              o.builtin ? null : /* @__PURE__ */ r.createElement(
                x,
                {
                  key: "edit",
                  "data-testid": `prompt-polish-edit-${o.id}`,
                  type: "text",
                  size: "small",
                  title: e.editTemplate,
                  icon: Ae ? /* @__PURE__ */ r.createElement(Ae, null) : void 0,
                  onClick: () => g({
                    id: o.id,
                    name: J(o, n),
                    system_prompt: o.system_prompt || ""
                  })
                }
              ),
              o.builtin ? null : /* @__PURE__ */ r.createElement(
                mt,
                {
                  key: "delete",
                  title: e.confirmDelete,
                  okText: e.delete,
                  cancelText: e.cancel,
                  onConfirm: () => {
                    nt(o.id);
                  }
                },
                /* @__PURE__ */ r.createElement(
                  x,
                  {
                    "data-testid": `prompt-polish-delete-${o.id}`,
                    type: "text",
                    size: "small",
                    danger: !0,
                    title: e.delete,
                    icon: Oe ? /* @__PURE__ */ r.createElement(Oe, null) : void 0
                  }
                )
              )
            ].filter(Boolean)
          },
          /* @__PURE__ */ r.createElement(
            wt,
            {
              title: /* @__PURE__ */ r.createElement(ie, null, /* @__PURE__ */ r.createElement("span", null, J(o, n)), o.is_default ? /* @__PURE__ */ r.createElement(le, { color: "gold" }, e.default) : null, o.builtin ? /* @__PURE__ */ r.createElement(le, null, e.builtin) : /* @__PURE__ */ r.createElement(le, { color: "blue" }, e.custom))
            }
          )
        )
      }
    )
  ), /* @__PURE__ */ r.createElement(
    oe,
    {
      open: !!d,
      title: e.result,
      width: 680,
      onCancel: () => M(null),
      footer: /* @__PURE__ */ r.createElement(ie, null, /* @__PURE__ */ r.createElement(
        x,
        {
          "data-testid": "prompt-polish-preview-copy",
          icon: Le ? /* @__PURE__ */ r.createElement(Le, null) : void 0,
          onClick: () => {
            d && Ee(d.text);
          }
        },
        e.copy
      ), /* @__PURE__ */ r.createElement(
        x,
        {
          "data-testid": "prompt-polish-preview-details",
          icon: Fe ? /* @__PURE__ */ r.createElement(Fe, null) : void 0,
          onClick: () => ye((o) => !o)
        },
        e.requestDetails
      ), /* @__PURE__ */ r.createElement(
        x,
        {
          "data-testid": "prompt-polish-preview-refine",
          type: "primary",
          onClick: () => {
            const o = d;
            M(null), o && z({
              mode: "refine",
              textOverride: o.text,
              templateId: we.current || Y
            });
          }
        },
        e.continueRefine
      ), /* @__PURE__ */ r.createElement(x, { onClick: () => M(null) }, e.close)),
      destroyOnHidden: !0
    },
    /* @__PURE__ */ r.createElement(H, { value: (d == null ? void 0 : d.text) || "", readOnly: !0, rows: 12 }),
    We && (d != null && d.debug) ? /* @__PURE__ */ r.createElement("div", { style: { marginTop: 12 } }, /* @__PURE__ */ r.createElement("div", { style: { color: "#666", fontSize: 12, marginBottom: 6 } }, e.template, ":", " ", St(d.debug.template_name, n) || d.debug.template_id, " ", "· ", e.model, ": ", d.debug.model, " · ", e.context, ":", " ", d.debug.context_used ? e.yes : e.no), /* @__PURE__ */ r.createElement("div", { style: { marginBottom: 4 } }, e.systemPrompt), /* @__PURE__ */ r.createElement(
      H,
      {
        value: d.debug.system_prompt,
        readOnly: !0,
        rows: 6
      }
    ), /* @__PURE__ */ r.createElement("div", { style: { margin: "8px 0 4px" } }, e.userPrompt), /* @__PURE__ */ r.createElement(H, { value: d.debug.user_prompt, readOnly: !0, rows: 6 })) : null
  ));
}
let de = null;
function pe() {
  var e;
  const n = de;
  de = null;
  try {
    (e = n == null ? void 0 : n.dispose) == null || e.call(n);
  } catch {
  }
  try {
    window.removeEventListener("pagehide", pe);
  } catch {
  }
}
function $t() {
  var n, e, c, i;
  if (!a || !((c = (e = (n = window.QwenPaw) == null ? void 0 : n.chat) == null ? void 0 : e.sender) != null && c.addPrefix)) {
    console.error(
      `[plugin:${X}] host SDK is unavailable; plugin not registered`
    );
    return;
  }
  try {
    (i = window.__promptPolishCleanup) == null || i.call(window);
  } catch {
  }
  de = window.QwenPaw.chat.sender.addPrefix(
    X,
    /* @__PURE__ */ r.createElement(Rt, null, /* @__PURE__ */ r.createElement(kt, null)),
    { id: "prompt-polish-btn", order: 100 }
  ), window.__promptPolishCleanup = pe, window.addEventListener("pagehide", pe), console.info(`[plugin:${X}] AI prompt polish button registered`);
}
$t();
