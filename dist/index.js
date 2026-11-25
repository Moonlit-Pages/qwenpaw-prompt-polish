var D;
const i = (D = window.QwenPaw) == null ? void 0 : D.host, c = i == null ? void 0 : i.React, k = (i == null ? void 0 : i.antd) ?? {}, { Button: N, Tooltip: j, message: t } = k, q = (i == null ? void 0 : i.antdIcons) ?? {}, $ = q.HighlightOutlined, E = "prompt-polish", B = "/prompt-polish/polish", m = 12e3, X = 7e4, G = {
  zh: {
    tooltip: "AI 润色提示词",
    empty: "请先输入要润色的提示词",
    tooLong: `提示词超过 ${m} 字，请精简后再润色`,
    noComposer: "没有找到输入框，请先打开一个会话",
    timeout: "润色超时，请稍后重试",
    failed: "润色失败",
    emptyResult: "模型没有返回可用的润色结果",
    success: "已润色，可直接编辑后发送",
    stale: "润色完成，但输入框内容已变化，未自动覆盖",
    undo: "撤销",
    undone: "已恢复原文"
  },
  en: {
    tooltip: "Polish prompt with AI",
    empty: "Enter a prompt to polish first",
    tooLong: `Prompt exceeds ${m} characters; shorten it first`,
    noComposer: "No chat composer found; open a chat first",
    timeout: "Polishing timed out; retry later",
    failed: "Polishing failed",
    emptyResult: "The model returned no usable polished text",
    success: "Polished. Review it, then send.",
    stale: "Polished, but the draft changed meanwhile; it was not overwritten",
    undo: "Undo",
    undone: "Original text restored"
  }
};
function J() {
  return typeof (i == null ? void 0 : i.useLocale) == "function" ? i.useLocale() : "zh";
}
function K(n) {
  return (n || "").toLowerCase().startsWith("zh") ? "zh" : "en";
}
function W(n, e) {
  var r;
  const o = (r = Object.getOwnPropertyDescriptor(
    window.HTMLTextAreaElement.prototype,
    "value"
  )) == null ? void 0 : r.set;
  o ? o.call(n, e) : n.value = e, n.selectionStart = n.selectionEnd = e.length, n.dispatchEvent(new Event("input", { bubbles: !0 }));
}
function y(n) {
  var a;
  let e = n;
  for (let s = 0; e && s < 12; s += 1) {
    if ((a = e.matches) != null && a.call(e, '[class*="sender"]')) {
      const p = e.querySelector("textarea");
      if (p instanceof HTMLTextAreaElement) return p;
    }
    e = e.parentElement;
  }
  const o = document.activeElement instanceof HTMLElement ? document.activeElement.closest('[class*="sender"]') : null, r = o == null ? void 0 : o.querySelector("textarea");
  if (r instanceof HTMLTextAreaElement) return r;
  const l = Array.from(
    document.querySelectorAll('[class*="sender"] textarea')
  );
  return l.find((s) => s.offsetParent !== null) ?? l[l.length - 1] ?? null;
}
function Q() {
  var n, e;
  return (e = (n = window.QwenPaw) == null ? void 0 : n.chat) == null ? void 0 : e.composer;
}
function F(n) {
  const e = Q();
  if (e && typeof e.read == "function")
    try {
      const r = e.read();
      if (r && typeof r.text == "string")
        return {
          text: r.text,
          snapshot: r,
          element: y(n)
        };
    } catch {
    }
  const o = y(n);
  return o ? { text: o.value, snapshot: null, element: o } : null;
}
function z(n, e, o, r) {
  const l = Q();
  if (n.snapshot && l && typeof l.replace == "function")
    try {
      if (l.replace(n.snapshot, o)) return !0;
    } catch {
    }
  const a = n.element && n.element.isConnected ? n.element : y(r);
  return !a || a.value !== e ? !1 : (W(a, o), a.focus(), !0);
}
function V(n, e, o) {
  if (!n) return e;
  const r = o === "en" ? n.message_en : n.message;
  return typeof r == "string" && r ? r : e;
}
function Y() {
  const n = K(J()), e = G[n], o = c.useRef(null), [r, l] = c.useState(!1), [a, s] = c.useState(!1);
  c.useEffect(() => {
    const u = () => {
      const d = y(o.current);
      s(!!(d && d.value.trim()));
    };
    return u(), document.addEventListener("input", u, !0), document.addEventListener("focusin", u, !0), () => {
      document.removeEventListener("input", u, !0), document.removeEventListener("focusin", u, !0);
    };
  }, []);
  const p = async () => {
    var P, v, L, b, A, S, C, H, I, R;
    if (r) return;
    const u = F(o.current);
    if (!u) {
      (P = t == null ? void 0 : t.warning) == null || P.call(t, e.noComposer);
      return;
    }
    if (!i) {
      (v = t == null ? void 0 : t.error) == null || v.call(t, e.failed);
      return;
    }
    const d = u.text, x = d.trim();
    if (!x) {
      (L = t == null ? void 0 : t.warning) == null || L.call(t, e.empty);
      return;
    }
    if (x.length > m) {
      (b = t == null ? void 0 : t.warning) == null || b.call(t, e.tooLong);
      return;
    }
    l(!0);
    const T = new AbortController(), U = window.setTimeout(
      () => T.abort(),
      X
    );
    try {
      const f = await i.fetch(B, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: x,
          locale: n,
          style: "structured"
        }),
        signal: T.signal
      }), h = await f.json().catch(() => null);
      if (!f.ok) {
        (A = t == null ? void 0 : t.error) == null || A.call(
          t,
          V(h, `${e.failed}: HTTP ${f.status}`, n)
        );
        return;
      }
      const w = h && typeof h.text == "string" ? h.text.trim() : "";
      if (!w) {
        (S = t == null ? void 0 : t.error) == null || S.call(t, e.emptyResult);
        return;
      }
      const M = u.element;
      if (!z(u, d, w, o.current)) {
        (C = t == null ? void 0 : t.warning) == null || C.call(t, e.stale);
        return;
      }
      (H = t == null ? void 0 : t.success) == null || H.call(t, {
        content: c.createElement(
          "span",
          null,
          `${e.success} `,
          c.createElement(
            "a",
            {
              role: "button",
              style: { marginLeft: 4 },
              onClick: () => {
                var O, _;
                (M ? z(
                  { text: w, snapshot: null, element: M },
                  w,
                  d,
                  o.current
                ) : !1) ? (O = t == null ? void 0 : t.info) == null || O.call(t, e.undone) : (_ = t == null ? void 0 : t.warning) == null || _.call(t, e.stale);
              }
            },
            e.undo
          )
        ),
        duration: 6
      });
    } catch (f) {
      f && f.name === "AbortError" ? (I = t == null ? void 0 : t.error) == null || I.call(t, e.timeout) : (R = t == null ? void 0 : t.error) == null || R.call(t, e.failed);
    } finally {
      window.clearTimeout(U), l(!1);
    }
  };
  return c.createElement(
    "span",
    {
      ref: o,
      style: { display: "inline-flex", alignItems: "center" }
    },
    c.createElement(
      j,
      { title: e.tooltip },
      c.createElement(
        N,
        {
          id: "prompt-polish-btn",
          type: "text",
          size: "small",
          shape: "circle",
          "aria-label": e.tooltip,
          disabled: !a,
          loading: r,
          icon: $ && !r ? c.createElement($) : void 0,
          onClick: () => {
            p();
          }
        }
      )
    )
  );
}
function Z() {
  var n, e, o;
  if (!i || !((o = (e = (n = window.QwenPaw) == null ? void 0 : n.chat) == null ? void 0 : e.sender) != null && o.addPrefix)) {
    console.error(
      `[plugin:${E}] host SDK is unavailable; plugin not registered`
    );
    return;
  }
  window.QwenPaw.chat.sender.addPrefix(E, c.createElement(Y), {
    id: "prompt-polish-btn",
    order: 100
  }), console.info(`[plugin:${E}] AI prompt polish button registered`);
}
Z();
