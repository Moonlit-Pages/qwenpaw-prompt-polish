# -*- coding: utf-8 -*-
"""Live E2E: polish uses the conversation model and follows model switches.

Prerequisites:
  - QwenPaw is running on QWENPAW_BASE (default http://127.0.0.1:8088).
  - A valid auth token is available at QWENPAW_E2E_TOKEN_FILE
    (default /tmp/qwenpaw_e2e_token).
  - Playwright Chromium is available; override QWENPAW_CHROMIUM if needed.

The test performs a few short live model calls. tests/test_backend.py covers
the backend forwarding with a fake model, so this test focuses on the
frontend's provider/model selection and the no-model guard.
"""

from __future__ import annotations

import json
import os
import sys
import time
import urllib.request
import uuid
from pathlib import Path

from playwright.sync_api import sync_playwright

BASE = os.environ.get("QWENPAW_BASE", "http://127.0.0.1:8088").rstrip("/")
TOKEN_FILE = Path(
    os.environ.get("QWENPAW_E2E_TOKEN_FILE", "/tmp/qwenpaw_e2e_token"),
)
CHROMIUM = os.environ.get(
    "QWENPAW_CHROMIUM",
    "/root/.cache/ms-playwright/chromium-1228/chrome-linux64/chrome",
)
MODEL_A = ("zhipu-cn", "glm-5.3-flashx")
MODEL_B = ("deepseek", "deepseek-flash")


def _token() -> str:
    return TOKEN_FILE.read_text().strip()


def api(method: str, path: str, body=None):
    data = json.dumps(body).encode() if body is not None else None
    request = urllib.request.Request(
        BASE + path,
        data=data,
        method=method,
        headers={
            "Authorization": f"Bearer {_token()}",
            "Content-Type": "application/json",
        },
    )
    with urllib.request.urlopen(request, timeout=30) as response:
        raw = response.read().decode()
        return response.status, json.loads(raw) if raw else None


def wait_capture(captured: list, count: int, timeout: float = 15.0) -> None:
    deadline = time.time() + timeout
    while len(captured) < count and time.time() < deadline:
        time.sleep(0.2)
    if len(captured) < count:
        raise AssertionError(f"polish request was not sent (got {len(captured)})")


def fill_and_polish(page, text: str, captured: list) -> dict:
    textarea = page.locator('textarea[data-sender-input="true"]').first
    textarea.fill(text)
    page.wait_for_function(
        "() => { const b = document.querySelector('#prompt-polish-btn');"
        " return b && !b.disabled; }",
        timeout=15_000,
    )
    page.wait_for_timeout(300)
    before = len(captured)
    started = time.time()
    page.locator("#prompt-polish-btn").click()
    page.wait_for_timeout(1000)
    wait_capture(captured, before + 1, timeout=30.0)
    print(f"captured in {time.time() - started:.1f}s")
    # Let the live call finish so the button leaves its loading state.
    page.wait_for_function(
        "() => { const b = document.querySelector('#prompt-polish-btn');"
        " return b && !b.disabled; }",
        timeout=120_000,
    )
    return captured[-1]


def main() -> int:
    chat_id = None
    try:
        _, chat = api(
            "POST",
            "/api/chats",
            {
                "name": "prompt-polish-e2e",
                "session_id": f"console:default:pp-e2e-{uuid.uuid4().hex}",
                "user_id": "default",
                "channel": "console",
            },
        )
        chat_id = chat["id"]
        api(
            "PUT",
            f"/api/chats/{chat_id}/model",
            {"provider_id": MODEL_A[0], "model": MODEL_A[1]},
        )
        _, thinking = api("GET", f"/api/chats/{chat_id}/thinking")
        assert (thinking["provider_id"], thinking["model"]) == MODEL_A, thinking
        print("temp chat:", chat_id, "model A:", MODEL_A)

        captured: list[dict] = []
        with sync_playwright() as p:
            browser = p.chromium.launch(
                headless=True,
                executable_path=CHROMIUM,
                args=["--no-sandbox"],
            )
            context = browser.new_context(viewport={"width": 1440, "height": 950})
            context.add_init_script(
                f"localStorage.setItem('qwenpaw_auth_token', {json.dumps(_token())});",
            )
            page = context.new_page()

            def on_request(request):
                if (
                    request.method == "POST"
                    and request.url.endswith("/api/prompt-polish/polish")
                ):
                    captured.append(request.post_data_json or {})

            context.on("request", on_request)
            page.goto(f"{BASE}/chat/{chat_id}", wait_until="domcontentloaded", timeout=60_000)
            page.wait_for_selector('textarea[data-sender-input="true"]', timeout=30_000)
            page.wait_for_selector("#prompt-polish-btn", timeout=30_000)

            first = fill_and_polish(page, "E2E model A", captured)
            assert (first.get("provider_id"), first.get("model_id")) == MODEL_A, first
            print("A payload:", first.get("provider_id"), first.get("model_id"))

            api(
                "PUT",
                f"/api/chats/{chat_id}/model",
                {"provider_id": MODEL_B[0], "model": MODEL_B[1]},
            )
            second = fill_and_polish(page, "E2E model B", captured)
            assert (second.get("provider_id"), second.get("model_id")) == MODEL_B, second
            print("B payload:", second.get("provider_id"), second.get("model_id"))

            # New chat: the pick lives in sessionStorage until the first message.
            page.goto(f"{BASE}/chat", wait_until="domcontentloaded", timeout=60_000)
            page.wait_for_selector('textarea[data-sender-input="true"]', timeout=30_000)
            agent_id = page.evaluate(
                "() => window.QwenPaw?.host?.getSelectedAgentId?.() || 'default'",
            )
            page.evaluate(
                """([agentId, model]) => sessionStorage.setItem(
                    `qwenpaw-session-model:${agentId}:new`,
                    JSON.stringify(model),
                )""",
                [agent_id, {"provider_id": MODEL_A[0], "model": MODEL_A[1]}],
            )
            third = fill_and_polish(page, "E2E new chat", captured)
            assert (third.get("provider_id"), third.get("model_id")) == MODEL_A, third
            print("new-chat payload:", third.get("provider_id"), third.get("model_id"))

            # No host model info: fail visibly and do not send a polish request.
            page.goto(f"{BASE}/chat/{chat_id}", wait_until="domcontentloaded", timeout=60_000)
            page.wait_for_selector('textarea[data-sender-input="true"]', timeout=30_000)
            page.evaluate(
                """() => {
                    const host = window.QwenPaw.host;
                    const original = host.fetch;
                    host.fetch = (url, options) => {
                        if (String(url).includes("/thinking")) {
                            return Promise.reject(new Error("E2E: no model info"));
                        }
                        return original(url, options);
                    };
                }""",
            )
            before = len(captured)
            page.locator('textarea[data-sender-input="true"]').first.fill("E2E no model")
            page.wait_for_function(
                "() => { const b = document.querySelector('#prompt-polish-btn');"
                " return b && !b.disabled; }",
                timeout=15_000,
            )
            page.locator("#prompt-polish-btn").click()
            page.wait_for_timeout(1200)
            assert len(captured) == before, captured[-1]
            assert page.get_by_text("无法读取当前会话模型", exact=False).count() > 0
            print("no-model path: blocked without a polish request")

            context.close()
            browser.close()

        print("PASS: model follow + switch + new chat + no-model guard")
        return 0
    finally:
        if chat_id:
            try:
                api("POST", "/api/chats/batch-delete", [chat_id])
                print("cleaned temp chat:", chat_id)
            except Exception as exc:  # noqa: BLE001 - cleanup is best-effort
                print("cleanup failed:", type(exc).__name__, file=sys.stderr)


if __name__ == "__main__":
    raise SystemExit(main())
