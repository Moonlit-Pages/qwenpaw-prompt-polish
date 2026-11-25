import json
import os
import sys
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

TOKEN = Path("/tmp/qwenpaw_e2e_token").read_text().strip()
BASE = "http://127.0.0.1:8088"
OUT = Path(os.environ.get("QWENPAW_E2E_EVIDENCE", "/tmp/qwenpaw-e2e-evidence"))
OUT.mkdir(parents=True, exist_ok=True)
ORIGINAL = "深度研究看一下服务器负载"


def wait_value(page, locator, predicate, timeout_s=120):
    deadline = time.time() + timeout_s
    last = None
    while time.time() < deadline:
        try:
            last = locator.input_value()
        except Exception:
            last = None
        if last is not None and predicate(last):
            return last
        page.wait_for_timeout(1000)
    return last


def main() -> int:
    logs = []
    api_calls = []
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        context = browser.new_context(viewport={"width": 1440, "height": 950})
        context.add_init_script(
            f"localStorage.setItem('qwenpaw_auth_token', {json.dumps(TOKEN)});"
        )
        page = context.new_page()
        page.on("console", lambda m: logs.append(f"{m.type}: {m.text}"))
        page.on("pageerror", lambda e: logs.append(f"pageerror: {e}"))
        page.on(
            "response",
            lambda r: api_calls.append((r.status, r.url))
            if "/prompt-polish/polish" in r.url
            else None,
        )

        page.goto(BASE + "/", wait_until="domcontentloaded", timeout=60_000)
        page.wait_for_timeout(5000)
        page.get_by_text("新建任务", exact=True).first.click(timeout=15_000)
        page.wait_for_timeout(3000)

        textarea = page.locator('[class*="sender"] textarea').first
        button = page.locator("#prompt-polish-btn")
        print("button count:", button.count())
        print("empty disabled:", button.is_disabled())

        textarea.fill(ORIGINAL)
        page.wait_for_timeout(500)
        print("filled disabled:", button.is_disabled())
        page.screenshot(path=str(OUT / "e2e-before.png"))

        button.click()
        polished = wait_value(page, textarea, lambda v: v.strip() and v.strip() != ORIGINAL)
        toast = page.locator(".ant-message").inner_text() if page.locator(".ant-message").count() else ""
        print("API calls:", api_calls)
        print("toast:", toast.replace("\n", " | ")[:300])
        print("ORIGINAL:", ORIGINAL)
        print("POLISHED:", polished)
        page.screenshot(path=str(OUT / "e2e-after.png"))

        # Undo through the success toast action.
        undo = page.get_by_text("撤销", exact=True)
        undo_ok = False
        if undo.count():
            undo.first.click()
            page.wait_for_timeout(1000)
            restored = textarea.input_value()
            undo_ok = restored.strip() == ORIGINAL
            print("UNDO restored:", undo_ok, "| value:", restored)
        else:
            print("UNDO link not found")

        # 2.3.1+ composer branch: inject a mock composer and verify replace() is used.
        page.evaluate(
            """() => {
                window.__composerCalls = [];
                window.QwenPaw.chat.composer = {
                    read: () => ({agentId: 'e2e', sessionId: null, chatId: null,
                                  text: '深度研究看一下服务器负载', revision: 7}),
                    replace: (snap, text) => {
                        window.__composerCalls.push({text, revision: snap && snap.revision});
                        return true;
                    },
                };
            }"""
        )
        textarea.fill(ORIGINAL)
        page.wait_for_timeout(500)
        button.click()
        deadline = time.time() + 120
        while time.time() < deadline:
            calls = page.evaluate("window.__composerCalls")
            if calls:
                break
            page.wait_for_timeout(1000)
        calls = page.evaluate("window.__composerCalls")
        print("composer replace calls:", len(calls))
        if calls:
            print("composer replaced text:", calls[0]["text"][:200])
            print("composer snapshot revision:", calls[0]["revision"])

        print("--- plugin console lines ---")
        for line in logs:
            if "prompt-polish" in line or "pageerror" in line or "error" in line.lower():
                print("  ", line[:400])

        context.close()
        browser.close()
    return 0


if __name__ == "__main__":
    sys.exit(main())
