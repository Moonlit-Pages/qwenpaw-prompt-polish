var ze;
const a = (ze = window.QwenPaw) == null ? void 0 : ze.host, n = a == null ? void 0 : a.React, ct = (a == null ? void 0 : a.antd) ?? {}, {
  Button: h,
  Tooltip: st,
  message: e,
  Dropdown: G,
  Modal: oe,
  Input: K,
  InputNumber: ut,
  Checkbox: dt,
  Tag: le,
  List: _,
  Popconfirm: pt,
  Space: ae
} = ct, mt = (a == null ? void 0 : a.antdIcons) ?? {}, {
  HighlightOutlined: q,
  DownOutlined: B,
  StarOutlined: Ie,
  StarFilled: Oe,
  EditOutlined: $e,
  DeleteOutlined: Ae,
  PlusOutlined: De,
  CopyOutlined: Le,
  InfoCircleOutlined: Fe
} = mt, X = "prompt-polish", k = "/prompt-polish", ce = 12e3, ft = 7e4, se = 10, U = K == null ? void 0 : K.TextArea, yt = _ == null ? void 0 : _.Item;
var He;
const ht = (He = _ == null ? void 0 : _.Item) == null ? void 0 : He.Meta, Ne = G == null ? void 0 : G.Button, Et = {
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
    modelFallback: "当前会话模型不可用，已用默认模型"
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
    modelFallback: "Session model unavailable; used the default model"
  }
}, xt = [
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
function vt() {
  return typeof (a == null ? void 0 : a.useLocale) == "function" ? a.useLocale() : "zh";
}
function wt(r) {
  return (r || "").toLowerCase().startsWith("zh") ? "zh" : "en";
}
function j(r) {
  try {
    return localStorage.getItem(`prompt-polish:${r}`) || "";
  } catch {
    return "";
  }
}
function Q(r, t) {
  try {
    localStorage.setItem(`prompt-polish:${r}`, t);
  } catch {
  }
}
function J(r, t) {
  return r ? typeof r.name == "string" ? r.name : r.name[t] || r.name.zh || r.name.en || r.id : "";
}
function Tt(r, t) {
  return r ? typeof r == "string" ? r : r[t] || r.zh || r.en || "" : "";
}
function bt(r, t) {
  var c;
  const u = (c = Object.getOwnPropertyDescriptor(
    window.HTMLTextAreaElement.prototype,
    "value"
  )) == null ? void 0 : c.set;
  u ? u.call(r, t) : r.value = t, r.selectionStart = r.selectionEnd = t.length, r.dispatchEvent(new Event("input", { bubbles: !0 }));
}
function V(r) {
  var b;
  let t = r;
  for (let S = 0; t && S < 12; S += 1) {
    if ((b = t.matches) != null && b.call(t, '[class*="sender"]')) {
      const O = t.querySelector(
        'textarea[data-sender-input="true"]'
      );
      if (O) return O;
      const $ = t.querySelector("textarea");
      if ($ instanceof HTMLTextAreaElement) return $;
    }
    t = t.parentElement;
  }
  const c = Array.from(
    document.querySelectorAll(
      'textarea[data-sender-input="true"]'
    )
  ).find((S) => S.offsetParent !== null);
  if (c) return c;
  const v = document.activeElement instanceof HTMLElement ? document.activeElement.closest('[class*="sender"]') : null, w = v == null ? void 0 : v.querySelector("textarea");
  if (w instanceof HTMLTextAreaElement) return w;
  const I = Array.from(
    document.querySelectorAll('[class*="sender"] textarea')
  );
  return I.find((S) => S.offsetParent !== null) ?? I[I.length - 1] ?? null;
}
function pe() {
  var r, t;
  return (t = (r = window.QwenPaw) == null ? void 0 : r.chat) == null ? void 0 : t.composer;
}
function ie(r) {
  const t = pe();
  if (t && typeof t.read == "function")
    try {
      const c = t.read();
      if (c && typeof c.text == "string")
        return {
          text: c.text,
          snapshot: c,
          element: V(r)
        };
    } catch {
    }
  const u = V(r);
  return u ? { text: u.value, snapshot: null, element: u } : null;
}
function Me(r, t, u, c) {
  const v = pe();
  if (r.snapshot && v && typeof v.replace == "function")
    try {
      if (v.replace(r.snapshot, u)) return !0;
    } catch {
    }
  const w = r.element && r.element.isConnected ? r.element : V(c);
  return !w || w.value !== t ? !1 : (bt(w, u), w.focus(), !0);
}
function St() {
  try {
    const r = a == null ? void 0 : a.getCurrentSessionId;
    if (typeof r == "function") {
      const t = r();
      return typeof t == "string" && t ? t : null;
    }
  } catch {
  }
  return null;
}
function Ct(r) {
  return r.length <= 1e3 ? r : `${r.slice(0, 500)}
...(已截断)...
${r.slice(-500)}`;
}
async function Pt(r) {
  try {
    return await navigator.clipboard.writeText(r), !0;
  } catch {
  }
  try {
    const t = document.createElement("textarea");
    t.value = r, t.style.position = "fixed", t.style.opacity = "0", document.body.appendChild(t), t.select();
    const u = document.execCommand("copy");
    return t.remove(), u;
  } catch {
    return !1;
  }
}
function W(r, t, u) {
  if (!r) return t;
  const c = u === "en" ? r.message_en : r.message;
  return typeof c == "string" && c ? c : t;
}
class gt extends n.Component {
  constructor() {
    super(...arguments), this.state = { error: null };
  }
  static getDerivedStateFromError(t) {
    return { error: t };
  }
  componentDidCatch(t) {
    console.error(`[plugin:${X}] UI error`, t);
  }
  render() {
    return this.state.error ? /* @__PURE__ */ n.createElement("span", { title: "AI prompt polish UI failed; refresh the page." }, "⚠️") : this.props.children;
  }
}
function _t() {
  const r = wt(vt()), t = Et[r], u = n.useRef(null), [c, v] = n.useState(!1), [w, I] = n.useState(!1), [b, S] = n.useState(
    xt
  ), [O, $] = n.useState("general"), [Y, Z] = n.useState(
    () => j("selected") || ""
  ), [A, qe] = n.useState(
    () => j("include-context") === "1"
  ), [F, Be] = n.useState(() => {
    const o = parseInt(j("context-rounds") || "3", 10);
    return Number.isFinite(o) ? Math.min(20, Math.max(1, o)) : 3;
  }), [Ue, ee] = n.useState(!1), [je, me] = n.useState(!1), [E, P] = n.useState(null), [Qe, fe] = n.useState(!1), [d, N] = n.useState(null), [Je, ye] = n.useState(!1), [We, Ge] = n.useState(0), Ke = n.useRef(""), Xe = n.useRef(""), he = n.useRef(""), Ee = b.find((o) => o.id === Y) || b.find((o) => o.id === O) || b[0], M = async () => {
    if (a)
      try {
        const o = await a.fetch(`${k}/templates`), l = await o.json().catch(() => null);
        if (!o.ok || !l || !Array.isArray(l.templates)) return;
        const i = l.templates;
        S(i);
        const s = typeof l.default == "string" ? l.default : "general";
        $(s), Z((p) => {
          const m = p || j("selected") || "";
          return i.some((f) => f.id === m) ? m : s;
        });
      } catch {
      }
  };
  n.useEffect(() => {
    M();
  }, []), n.useEffect(() => {
    const o = () => {
      const l = V(u.current);
      I(!!(l && l.value.trim()));
    };
    return o(), document.addEventListener("input", o, !0), document.addEventListener("focusin", o, !0), () => {
      document.removeEventListener("input", o, !0), document.removeEventListener("focusin", o, !0);
    };
  }, []);
  const xe = async (o) => {
    var i, s;
    await Pt(o) ? (i = e == null ? void 0 : e.success) == null || i.call(e, t.copied) : (s = e == null ? void 0 : e.error) == null || s.call(e, t.copyFailed);
  }, Ve = (o) => {
    var i, s;
    const l = ie(u.current);
    if (l && Me(l, l.text, o, u.current)) {
      (i = e == null ? void 0 : e.info) == null || i.call(e, t.undone);
      return;
    }
    (s = e == null ? void 0 : e.warning) == null || s.call(e, t.stale);
  }, Ye = async () => {
    if (!A || !a) return "";
    const o = window.location.pathname.match(/\/chat\/([^/?#]+)/), l = o ? decodeURIComponent(o[1]) : "";
    if (!l) return "";
    try {
      const i = await a.fetch(`/chats/${encodeURIComponent(l)}`);
      if (!i.ok) return "";
      const s = await i.json().catch(() => null), p = Array.isArray(s == null ? void 0 : s.messages) ? s.messages : [], m = [];
      for (const f of p) {
        if (!f || f.type === "reasoning" || f.role !== "user" && f.role !== "assistant") continue;
        const g = (Array.isArray(f.content) ? f.content : []).filter(
          (C) => C && C.type === "text" && typeof C.text == "string"
        ).map((C) => C.text).join("").trim();
        g && m.push(`${f.role}: ${Ct(g)}`);
      }
      const T = m.slice(-F * 2).join(`
`);
      return T.length > 4e3 ? T.slice(-4e3) : T;
    } catch {
      return "";
    }
  }, z = async (o = {}) => {
    var f, R, g, C, we, Te, be, Se, Ce, Pe, ge;
    if (c) return;
    const l = o.textOverride !== void 0, i = l ? null : ie(u.current), s = l ? o.textOverride || "" : (i == null ? void 0 : i.text) || "", p = s.trim();
    if (!p) {
      (f = e == null ? void 0 : e.warning) == null || f.call(e, t.empty);
      return;
    }
    if (p.length > ce) {
      (R = e == null ? void 0 : e.warning) == null || R.call(e, t.tooLong);
      return;
    }
    if (!a) {
      (g = e == null ? void 0 : e.error) == null || g.call(e, t.failed);
      return;
    }
    if (!l && !i) {
      (C = e == null ? void 0 : e.warning) == null || C.call(e, t.noComposer);
      return;
    }
    v(!0);
    const m = new AbortController(), T = window.setTimeout(
      () => m.abort(),
      ft
    );
    try {
      let x = null;
      try {
        const ke = (we = pe()) == null ? void 0 : we.model;
        typeof ke == "function" && (x = await ke());
      } catch {
        x = null;
      }
      const H = o.templateId || Y || O || "general", te = o.mode || "polish", lt = await Ye(), ne = await a.fetch(`${k}/polish`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: p,
          locale: r,
          template_id: H,
          mode: te,
          include_context: A,
          context_rounds: F,
          session_id: St(),
          context_text: lt,
          provider_id: (x == null ? void 0 : x.provider_id) || void 0,
          model_id: (x == null ? void 0 : x.model_id) || void 0
        }),
        signal: m.signal
      }), y = await ne.json().catch(() => null);
      if (!ne.ok) {
        (Te = e == null ? void 0 : e.error) == null || Te.call(
          e,
          W(
            y,
            `${t.failed}: HTTP ${ne.status}`,
            r
          )
        );
        return;
      }
      const L = y && typeof y.text == "string" ? y.text.trim() : "";
      if (!L) {
        (be = e == null ? void 0 : e.error) == null || be.call(e, t.emptyResult);
        return;
      }
      const re = i || ie(u.current);
      if (!re || !Me(re, re.text, L, u.current)) {
        (Se = e == null ? void 0 : e.warning) == null || Se.call(e, t.stale);
        return;
      }
      const _e = te === "refine" ? We + 1 : 0;
      Ge(_e), Z(H), Q("selected", H), Ke.current = L, Xe.current = s, he.current = typeof y.template_id == "string" ? y.template_id : H;
      const at = y && y.debug && typeof y.debug == "object" ? y.debug : null, it = te === "refine" ? `${t.refined} #${_e}` : t.success, Re = y != null && y.model_fallback ? t.modelFallback : "";
      (Ce = e == null ? void 0 : e.success) == null || Ce.call(e, {
        content: n.createElement(
          "span",
          null,
          it,
          Re ? `（${Re}）` : "",
          " ",
          n.createElement(
            "a",
            {
              role: "button",
              style: { marginLeft: 4 },
              onClick: () => {
                xe(L);
              }
            },
            t.copy
          ),
          n.createElement(
            "a",
            {
              role: "button",
              style: { marginLeft: 8 },
              onClick: () => {
                ye(!1), N({ text: L, debug: at });
              }
            },
            t.view
          ),
          n.createElement(
            "a",
            {
              role: "button",
              style: { marginLeft: 8 },
              onClick: () => Ve(s)
            },
            t.undo
          )
        ),
        duration: 8
      });
    } catch (x) {
      x && x.name === "AbortError" ? (Pe = e == null ? void 0 : e.error) == null || Pe.call(e, t.timeout) : (ge = e == null ? void 0 : e.error) == null || ge.call(e, t.failed);
    } finally {
      window.clearTimeout(T), v(!1);
    }
  }, Ze = async (o) => {
    var l, i, s;
    if (a)
      try {
        const p = await a.fetch(`${k}/templates/default`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: o })
        }), m = await p.json().catch(() => null);
        if (!p.ok) {
          (l = e == null ? void 0 : e.error) == null || l.call(e, W(m, t.defaultFailed, r));
          return;
        }
        $(o), (i = e == null ? void 0 : e.success) == null || i.call(e, t.defaultSet), await M();
      } catch {
        (s = e == null ? void 0 : e.error) == null || s.call(e, t.defaultFailed);
      }
  }, et = async () => {
    var i, s, p, m, T;
    if (!a || !E) return;
    const o = E.name.trim(), l = E.system_prompt.trim();
    if (!o) {
      (i = e == null ? void 0 : e.warning) == null || i.call(e, t.templateNameRequired);
      return;
    }
    if (l.length < se) {
      (s = e == null ? void 0 : e.warning) == null || s.call(e, t.templatePromptRequired);
      return;
    }
    fe(!0);
    try {
      const f = E.id ? `${k}/templates/${encodeURIComponent(E.id)}` : `${k}/templates`, R = await a.fetch(f, {
        method: E.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: o, system_prompt: l })
      }), g = await R.json().catch(() => null);
      if (!R.ok) {
        (p = e == null ? void 0 : e.error) == null || p.call(e, W(g, t.saveFailed, r));
        return;
      }
      (m = e == null ? void 0 : e.success) == null || m.call(e, t.templateSaved), P(null), await M();
    } catch {
      (T = e == null ? void 0 : e.error) == null || T.call(e, t.saveFailed);
    } finally {
      fe(!1);
    }
  }, tt = async (o) => {
    var l, i, s;
    if (a)
      try {
        const p = await a.fetch(
          `${k}/templates/${encodeURIComponent(o)}`,
          { method: "DELETE" }
        ), m = await p.json().catch(() => null);
        if (!p.ok) {
          (l = e == null ? void 0 : e.error) == null || l.call(e, W(m, t.deleteFailed, r));
          return;
        }
        (i = e == null ? void 0 : e.success) == null || i.call(e, t.templateDeleted), await M();
      } catch {
        (s = e == null ? void 0 : e.error) == null || s.call(e, t.deleteFailed);
      }
  }, ve = (o) => {
    const l = o == null ? void 0 : o.key;
    if (l === "manage") {
      me(!0);
      return;
    }
    if (l === "settings") {
      ee(!0);
      return;
    }
    typeof l == "string" && l && (Z(l), Q("selected", l), z({ templateId: l }));
  }, D = b.map((o) => ({
    key: o.id,
    label: `${o.is_default ? "⭐ " : ""}${J(o, r)}`
  }));
  D.push({ type: "divider" }), D.push({ key: "manage", label: t.manageTemplates }), D.push({ key: "settings", label: t.settings });
  const nt = () => {
    Q("include-context", A ? "1" : "0"), Q("context-rounds", String(F)), ee(!1);
  }, rt = Ee ? `${t.tooltip} · ${J(Ee, r)}` : t.tooltip, ot = /* @__PURE__ */ n.createElement(
    "span",
    {
      ref: u,
      style: { display: "inline-flex", alignItems: "center" }
    },
    /* @__PURE__ */ n.createElement(st, { title: rt }, Ne ? /* @__PURE__ */ n.createElement(
      Ne,
      {
        type: "text",
        size: "small",
        icon: B ? /* @__PURE__ */ n.createElement(B, null) : void 0,
        menu: { items: D, onClick: ve },
        onClick: () => {
          z();
        },
        buttonsRender: (o) => {
          const [l, i] = o;
          return [
            n.cloneElement(l, {
              id: "prompt-polish-btn",
              "aria-label": t.tooltip,
              disabled: !w || c,
              loading: c
            }),
            i
          ];
        }
      },
      q ? /* @__PURE__ */ n.createElement(q, null) : "✨"
    ) : /* @__PURE__ */ n.createElement("span", { style: { display: "inline-flex", alignItems: "center" } }, /* @__PURE__ */ n.createElement(
      h,
      {
        id: "prompt-polish-btn",
        type: "text",
        size: "small",
        shape: "circle",
        "aria-label": t.tooltip,
        disabled: !w || c,
        loading: c,
        icon: q && !c ? /* @__PURE__ */ n.createElement(q, null) : void 0,
        onClick: () => {
          z();
        }
      }
    ), /* @__PURE__ */ n.createElement(
      G,
      {
        menu: { items: D, onClick: ve },
        trigger: ["click"]
      },
      /* @__PURE__ */ n.createElement(
        h,
        {
          type: "text",
          size: "small",
          shape: "circle",
          "aria-label": t.manageTemplates,
          disabled: c,
          icon: B ? /* @__PURE__ */ n.createElement(B, null) : "▾"
        }
      )
    )))
  );
  return /* @__PURE__ */ n.createElement(n.Fragment, null, ot, /* @__PURE__ */ n.createElement(
    oe,
    {
      open: Ue,
      title: t.settings,
      onCancel: () => ee(!1),
      onOk: nt,
      okText: t.save,
      cancelText: t.cancel,
      okButtonProps: { "data-testid": "prompt-polish-save-settings" },
      destroyOnHidden: !0
    },
    /* @__PURE__ */ n.createElement(
      dt,
      {
        "data-testid": "prompt-polish-context-toggle",
        checked: A,
        onChange: (o) => qe(!!o.target.checked)
      },
      t.includeContext
    ),
    /* @__PURE__ */ n.createElement("div", { style: { marginTop: 10, display: "flex", alignItems: "center", gap: 8 } }, /* @__PURE__ */ n.createElement("span", null, t.contextRounds), /* @__PURE__ */ n.createElement(
      ut,
      {
        min: 1,
        max: 20,
        value: F,
        disabled: !A,
        onChange: (o) => Be(typeof o == "number" ? o : 3)
      }
    )),
    /* @__PURE__ */ n.createElement("div", { style: { marginTop: 10, color: "#888", fontSize: 12 } }, t.contextHint)
  ), /* @__PURE__ */ n.createElement(
    oe,
    {
      open: je,
      title: t.manageTemplates,
      width: 720,
      footer: null,
      onCancel: () => {
        me(!1), P(null);
      },
      destroyOnHidden: !0
    },
    /* @__PURE__ */ n.createElement("div", { style: { marginBottom: 12 } }, /* @__PURE__ */ n.createElement(
      h,
      {
        "data-testid": "prompt-polish-new-template",
        type: "primary",
        icon: De ? /* @__PURE__ */ n.createElement(De, null) : void 0,
        onClick: () => P({ name: "", system_prompt: "" })
      },
      t.newTemplate
    )),
    E ? /* @__PURE__ */ n.createElement(
      "div",
      {
        style: {
          border: "1px solid #e5e7eb",
          borderRadius: 8,
          padding: 12,
          marginBottom: 12
        }
      },
      /* @__PURE__ */ n.createElement(
        K,
        {
          value: E.name,
          placeholder: t.templateName,
          onChange: (o) => P({ ...E, name: o.target.value })
        }
      ),
      /* @__PURE__ */ n.createElement(
        U,
        {
          rows: 6,
          style: { marginTop: 8 },
          value: E.system_prompt,
          placeholder: t.templatePromptHint,
          onChange: (o) => P({ ...E, system_prompt: o.target.value })
        }
      ),
      /* @__PURE__ */ n.createElement(ae, { style: { marginTop: 8 } }, /* @__PURE__ */ n.createElement(
        h,
        {
          "data-testid": "prompt-polish-save-template",
          type: "primary",
          loading: Qe,
          onClick: () => {
            et();
          }
        },
        t.save
      ), /* @__PURE__ */ n.createElement(h, { onClick: () => P(null) }, t.cancel))
    ) : null,
    /* @__PURE__ */ n.createElement(
      _,
      {
        dataSource: b,
        locale: { emptyText: t.noTemplates },
        renderItem: (o) => /* @__PURE__ */ n.createElement(
          yt,
          {
            "data-testid": `prompt-polish-template-${o.id}`,
            actions: [
              /* @__PURE__ */ n.createElement(
                h,
                {
                  key: "star",
                  "data-testid": `prompt-polish-star-${o.id}`,
                  type: "text",
                  size: "small",
                  title: o.is_default ? t.default : t.setDefault,
                  icon: o.is_default ? Oe ? /* @__PURE__ */ n.createElement(Oe, { style: { color: "#f5a623" } }) : "⭐" : Ie ? /* @__PURE__ */ n.createElement(Ie, null) : "☆",
                  onClick: () => {
                    Ze(o.id);
                  }
                }
              ),
              o.builtin ? null : /* @__PURE__ */ n.createElement(
                h,
                {
                  key: "edit",
                  "data-testid": `prompt-polish-edit-${o.id}`,
                  type: "text",
                  size: "small",
                  title: t.editTemplate,
                  icon: $e ? /* @__PURE__ */ n.createElement($e, null) : void 0,
                  onClick: () => P({
                    id: o.id,
                    name: J(o, r),
                    system_prompt: o.system_prompt || ""
                  })
                }
              ),
              o.builtin ? null : /* @__PURE__ */ n.createElement(
                pt,
                {
                  key: "delete",
                  title: t.confirmDelete,
                  okText: t.delete,
                  cancelText: t.cancel,
                  onConfirm: () => {
                    tt(o.id);
                  }
                },
                /* @__PURE__ */ n.createElement(
                  h,
                  {
                    "data-testid": `prompt-polish-delete-${o.id}`,
                    type: "text",
                    size: "small",
                    danger: !0,
                    title: t.delete,
                    icon: Ae ? /* @__PURE__ */ n.createElement(Ae, null) : void 0
                  }
                )
              )
            ].filter(Boolean)
          },
          /* @__PURE__ */ n.createElement(
            ht,
            {
              title: /* @__PURE__ */ n.createElement(ae, null, /* @__PURE__ */ n.createElement("span", null, J(o, r)), o.is_default ? /* @__PURE__ */ n.createElement(le, { color: "gold" }, t.default) : null, o.builtin ? /* @__PURE__ */ n.createElement(le, null, t.builtin) : /* @__PURE__ */ n.createElement(le, { color: "blue" }, t.custom))
            }
          )
        )
      }
    )
  ), /* @__PURE__ */ n.createElement(
    oe,
    {
      open: !!d,
      title: t.result,
      width: 680,
      onCancel: () => N(null),
      footer: /* @__PURE__ */ n.createElement(ae, null, /* @__PURE__ */ n.createElement(
        h,
        {
          "data-testid": "prompt-polish-preview-copy",
          icon: Le ? /* @__PURE__ */ n.createElement(Le, null) : void 0,
          onClick: () => {
            d && xe(d.text);
          }
        },
        t.copy
      ), /* @__PURE__ */ n.createElement(
        h,
        {
          "data-testid": "prompt-polish-preview-details",
          icon: Fe ? /* @__PURE__ */ n.createElement(Fe, null) : void 0,
          onClick: () => ye((o) => !o)
        },
        t.requestDetails
      ), /* @__PURE__ */ n.createElement(
        h,
        {
          "data-testid": "prompt-polish-preview-refine",
          type: "primary",
          onClick: () => {
            const o = d;
            N(null), o && z({
              mode: "refine",
              textOverride: o.text,
              templateId: he.current || Y
            });
          }
        },
        t.continueRefine
      ), /* @__PURE__ */ n.createElement(h, { onClick: () => N(null) }, t.close)),
      destroyOnHidden: !0
    },
    /* @__PURE__ */ n.createElement(U, { value: (d == null ? void 0 : d.text) || "", readOnly: !0, rows: 12 }),
    Je && (d != null && d.debug) ? /* @__PURE__ */ n.createElement("div", { style: { marginTop: 12 } }, /* @__PURE__ */ n.createElement("div", { style: { color: "#666", fontSize: 12, marginBottom: 6 } }, t.template, ":", " ", Tt(d.debug.template_name, r) || d.debug.template_id, " ", "· ", t.model, ": ", d.debug.model, " · ", t.context, ":", " ", d.debug.context_used ? t.yes : t.no), /* @__PURE__ */ n.createElement("div", { style: { marginBottom: 4 } }, t.systemPrompt), /* @__PURE__ */ n.createElement(
      U,
      {
        value: d.debug.system_prompt,
        readOnly: !0,
        rows: 6
      }
    ), /* @__PURE__ */ n.createElement("div", { style: { margin: "8px 0 4px" } }, t.userPrompt), /* @__PURE__ */ n.createElement(U, { value: d.debug.user_prompt, readOnly: !0, rows: 6 })) : null
  ));
}
let ue = null;
function de() {
  var t;
  const r = ue;
  ue = null;
  try {
    (t = r == null ? void 0 : r.dispose) == null || t.call(r);
  } catch {
  }
  try {
    window.removeEventListener("pagehide", de);
  } catch {
  }
}
function Rt() {
  var r, t, u, c;
  if (!a || !((u = (t = (r = window.QwenPaw) == null ? void 0 : r.chat) == null ? void 0 : t.sender) != null && u.addPrefix)) {
    console.error(
      `[plugin:${X}] host SDK is unavailable; plugin not registered`
    );
    return;
  }
  try {
    (c = window.__promptPolishCleanup) == null || c.call(window);
  } catch {
  }
  ue = window.QwenPaw.chat.sender.addPrefix(
    X,
    /* @__PURE__ */ n.createElement(gt, null, /* @__PURE__ */ n.createElement(_t, null)),
    { id: "prompt-polish-btn", order: 100 }
  ), window.__promptPolishCleanup = de, window.addEventListener("pagehide", de), console.info(`[plugin:${X}] AI prompt polish button registered`);
}
Rt();
