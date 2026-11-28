# -*- coding: utf-8 -*-
"""Backend tests for the AI Prompt Polish plugin, using the public test host."""

from __future__ import annotations

import asyncio
import tempfile
from pathlib import Path

import pytest

from qwenpaw.plugins.messages import ContentBlock
from qwenpaw.plugins.providers import ModelChunk
from qwenpaw.plugins.testing import PluginTestHost

PLUGIN_DIR = Path(__file__).resolve().parents[1]
ENDPOINT = "/api/prompt-polish/polish"


def _run(coro):
    return asyncio.run(coro)


async def _host_roundtrip(payload: dict):
    with tempfile.TemporaryDirectory() as directory:
        async with PluginTestHost(Path(directory)) as host:
            await host.load(PLUGIN_DIR)
            response = await host.request("POST", ENDPOINT, json=payload)
            return response.status, response.json()


def test_polish_success(monkeypatch):
    import qwenpaw.plugins.models as models_module

    captured: dict = {}

    async def fake_complete(self, messages, **kwargs):
        captured["messages"] = messages
        captured["kwargs"] = kwargs
        return ModelChunk(
            content=(
                ContentBlock(
                    text="```\n润色后的提示词：\n分析服务器负载：采集 1h/24h 指标，输出瓶颈结论。\n```",
                ),
            ),
            is_last=True,
        )

    monkeypatch.setattr(models_module.ModelService, "complete", fake_complete)

    status, body = _run(
        _host_roundtrip(
            {"text": "深度研究看一下服务器负载", "locale": "zh", "style": "structured"},
        ),
    )

    assert status == 200, body
    assert body["text"] == "分析服务器负载：采集 1h/24h 指标，输出瓶颈结论。"
    assert body["locale"] == "zh"
    assert body["style"] == "structured"
    messages = captured["messages"]
    assert messages[0].role == "system"
    assert "提示词润色助手" in messages[0].content[0].text
    assert messages[1].role == "user"
    assert messages[1].content[0].text == "深度研究看一下服务器负载"
    assert captured["kwargs"]["timeout"] == 60.0


def test_english_locale_and_style(monkeypatch):
    import qwenpaw.plugins.models as models_module

    captured: dict = {}

    async def fake_complete(self, messages, **kwargs):
        captured["system"] = messages[0].content[0].text
        return ModelChunk(
            content=(ContentBlock(text="Rewrite the deploy runbook."),),
            is_last=True,
        )

    monkeypatch.setattr(models_module.ModelService, "complete", fake_complete)

    status, body = _run(
        _host_roundtrip(
            {"text": "rewrite the deploy runbook", "locale": "en", "style": "concise"},
        ),
    )

    assert status == 200, body
    assert body["text"] == "Rewrite the deploy runbook."
    assert body["locale"] == "en"
    assert "You polish prompts." in captured["system"]
    assert "concise" in captured["system"].lower()


def test_empty_text_is_rejected():
    status, body = _run(_host_roundtrip({"text": "   "}))
    assert status == 400
    assert body["error"] == "empty_text"


def test_missing_text_is_rejected():
    status, body = _run(_host_roundtrip({}))
    assert status == 400
    assert body["error"] == "empty_text"


def test_too_long_text_is_rejected():
    status, body = _run(_host_roundtrip({"text": "x" * 12_001}))
    assert status == 413
    assert body["error"] == "text_too_long"


def test_invalid_style_is_rejected():
    status, body = _run(_host_roundtrip({"text": "hello", "style": "poetic"}))
    assert status == 400
    assert body["error"] == "invalid_style"


def test_model_failure_is_reported(monkeypatch):
    import qwenpaw.plugins.models as models_module

    async def fake_complete(self, messages, **kwargs):
        raise RuntimeError("provider exploded")

    monkeypatch.setattr(models_module.ModelService, "complete", fake_complete)

    status, body = _run(_host_roundtrip({"text": "hello"}))
    assert status == 502
    assert body["error"] == "model_failed"


def test_empty_model_output_is_reported(monkeypatch):
    import qwenpaw.plugins.models as models_module

    async def fake_complete(self, messages, **kwargs):
        return ModelChunk(content=(ContentBlock(text="```\n\n```"),), is_last=True)

    monkeypatch.setattr(models_module.ModelService, "complete", fake_complete)

    status, body = _run(_host_roundtrip({"text": "hello"}))
    assert status == 502
    assert body["error"] == "empty_result"


@pytest.mark.parametrize(
    ("raw", "expected"),
    [
        ("plain prompt", "plain prompt"),
        ("```\nfenced prompt\n```", "fenced prompt"),
        ("```text\nfenced prompt 2\n```", "fenced prompt 2"),
        ("润色后的提示词：目标明确", "目标明确"),
        ("Polished prompt: Clear goal", "Clear goal"),
        ("  多行\n提示词  ", "多行\n提示词"),
    ],
)
def test_clean_output(raw, expected):
    import importlib.util

    spec = importlib.util.spec_from_file_location("prompt_polish_plugin", PLUGIN_DIR / "plugin.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    assert module._clean_output(raw) == expected


# ---------------------------------------------------------------------------
# v1.2.0: templates, model follow, context, refine, debug
# ---------------------------------------------------------------------------

ENDPOINT_TEMPLATES = "/api/prompt-polish/templates"


async def _scenario(fn):
    with tempfile.TemporaryDirectory() as directory:
        async with PluginTestHost(Path(directory)) as host:
            await host.load(PLUGIN_DIR)
            return await fn(host)


def test_templates_list_has_builtins():
    async def scenario(host):
        return await host.request("GET", ENDPOINT_TEMPLATES)

    response = _run(_scenario(scenario))
    assert response.status == 200
    body = response.json()
    ids = [item["id"] for item in body["templates"]]
    assert ids == ["general", "coding", "writing", "analysis", "translate"]
    assert body["default"] == "general"
    assert all(item["builtin"] for item in body["templates"])


def test_template_crud_and_default():
    async def scenario(host):
        created = await host.request(
            "POST",
            ENDPOINT_TEMPLATES,
            json={"name": "我的模板", "system_prompt": "你是我的专属提示词润色专家，请保持简洁。"},
        )
        assert created.status == 200, created.text
        template_id = created.json()["template"]["id"]

        listed = await host.request("GET", ENDPOINT_TEMPLATES)
        item = next(x for x in listed.json()["templates"] if x["id"] == template_id)
        assert item["name"] == "我的模板"
        assert item["builtin"] is False

        updated = await host.request(
            "PUT",
            f"{ENDPOINT_TEMPLATES}/{template_id}",
            json={"name": "我的模板 2", "system_prompt": "你是我的专属提示词润色专家，请保持简洁并输出列表。"},
        )
        assert updated.status == 200, updated.text
        assert updated.json()["template"]["name"] == "我的模板 2"

        defaulted = await host.request(
            "POST",
            f"{ENDPOINT_TEMPLATES}/default",
            json={"id": template_id},
        )
        assert defaulted.status == 200
        assert defaulted.json()["default"] == template_id

        deleted = await host.request("DELETE", f"{ENDPOINT_TEMPLATES}/{template_id}")
        assert deleted.status == 200
        assert deleted.json()["default"] == "general"

        missing = await host.request("DELETE", f"{ENDPOINT_TEMPLATES}/{template_id}")
        assert missing.status == 404

    _run(_scenario(scenario))


def test_builtin_templates_are_read_only():
    async def scenario(host):
        updated = await host.request(
            "PUT",
            f"{ENDPOINT_TEMPLATES}/coding",
            json={"name": "x", "system_prompt": "1234567890"},
        )
        deleted = await host.request("DELETE", f"{ENDPOINT_TEMPLATES}/coding")
        return updated, deleted

    updated, deleted = _run(_scenario(scenario))
    assert updated.status == 400
    assert updated.json()["error"] == "builtin_readonly"
    assert deleted.status == 400
    assert deleted.json()["error"] == "builtin_readonly"


def test_custom_template_validation():
    async def scenario(host):
        empty_name = await host.request(
            "POST", ENDPOINT_TEMPLATES, json={"name": " ", "system_prompt": "1234567890"},
        )
        short_prompt = await host.request(
            "POST", ENDPOINT_TEMPLATES, json={"name": "abc", "system_prompt": "short"},
        )
        return empty_name, short_prompt

    empty_name, short_prompt = _run(_scenario(scenario))
    assert empty_name.status == 400
    assert empty_name.json()["error"] == "invalid_template_name"
    assert short_prompt.status == 400
    assert short_prompt.json()["error"] == "invalid_template_prompt"


def test_polish_with_coding_template(monkeypatch):
    import qwenpaw.plugins.models as models_module

    captured: dict = {}

    async def fake_complete(self, messages, **kwargs):
        captured["system"] = messages[0].content[0].text
        return ModelChunk(
            content=(ContentBlock(text="请用 Python 3.12 实现并给出测试。"),),
            is_last=True,
        )

    monkeypatch.setattr(models_module.ModelService, "complete", fake_complete)

    status, body = _run(
        _host_roundtrip(
            {"text": "写个排序", "locale": "zh", "template_id": "coding"},
        ),
    )
    assert status == 200, body
    assert body["template_id"] == "coding"
    assert "场景：代码任务" in captured["system"]
    assert body["debug"]["template_id"] == "coding"


def test_polish_custom_template(monkeypatch):
    import qwenpaw.plugins.models as models_module

    captured: dict = {}

    async def fake_complete(self, messages, **kwargs):
        captured["system"] = messages[0].content[0].text
        return ModelChunk(content=(ContentBlock(text="自定义结果"),), is_last=True)

    monkeypatch.setattr(models_module.ModelService, "complete", fake_complete)

    async def scenario(host):
        created = await host.request(
            "POST",
            ENDPOINT_TEMPLATES,
            json={"name": "法务模板", "system_prompt": "你是法务提示词专家，请输出风险清单。"},
        )
        tid = created.json()["template"]["id"]
        return await host.request(
            "POST",
            ENDPOINT,
            json={"text": "审一下合同", "locale": "zh", "template_id": tid},
        )

    response = _run(_scenario(scenario))
    assert response.status == 200, response.text
    body = response.json()
    assert body["template_id"].startswith("custom-")
    assert "你是法务提示词专家" in captured["system"]
    assert "硬性要求" in captured["system"]


def test_model_selection_is_forwarded(monkeypatch):
    import qwenpaw.plugins.models as models_module

    captured: dict = {}

    async def fake_complete(self, messages, **kwargs):
        captured.update(kwargs)
        return ModelChunk(content=(ContentBlock(text="ok"),), is_last=True)

    monkeypatch.setattr(models_module.ModelService, "complete", fake_complete)

    status, body = _run(
        _host_roundtrip(
            {
                "text": "hello world",
                "provider_id": "demo",
                "model_id": "demo-model",
            },
        ),
    )
    assert status == 200, body
    assert captured["provider_id"] == "demo"
    assert captured["model_id"] == "demo-model"
    assert body["model"] == "demo/demo-model"
    assert body["model_fallback"] is False


def test_single_model_field_is_rejected():
    status, body = _run(_host_roundtrip({"text": "hello", "provider_id": "demo"}))
    assert status == 400
    assert body["error"] == "invalid_model"


def test_model_fallback_to_default(monkeypatch):
    import qwenpaw.plugins.models as models_module

    calls = {"n": 0}

    async def fake_complete(self, messages, **kwargs):
        calls["n"] += 1
        if kwargs.get("provider_id") or kwargs.get("model_id"):
            raise RuntimeError("selected model down")
        return ModelChunk(content=(ContentBlock(text="fallback ok"),), is_last=True)

    monkeypatch.setattr(models_module.ModelService, "complete", fake_complete)

    status, body = _run(
        _host_roundtrip(
            {
                "text": "hello",
                "provider_id": "demo",
                "model_id": "down",
            },
        ),
    )
    assert status == 200, body
    assert calls["n"] == 2
    assert body["model"] == "default"
    assert body["model_fallback"] is True


def test_context_injection(monkeypatch):
    import qwenpaw.plugins.models as models_module
    from qwenpaw.plugins.apps import AppContext
    from qwenpaw.plugins.events import StreamContent, StreamMessage

    captured: dict = {}

    async def fake_complete(self, messages, **kwargs):
        captured["user"] = messages[1].content[0].text
        return ModelChunk(content=(ContentBlock(text="已润色"),), is_last=True)

    async def fake_history(self, session_id=None):
        return (
            StreamMessage(
                id="m1", type="message", role="user", status="completed",
                content=(StreamContent(type="text", text="上一轮问题：分析服务器负载"),),
            ),
            StreamMessage(
                id="m2", type="message", role="assistant", status="completed",
                content=(StreamContent(type="text", text="上一轮回答：采集 CPU/内存指标"),),
            ),
        )

    monkeypatch.setattr(models_module.ModelService, "complete", fake_complete)
    monkeypatch.setattr(AppContext, "history", fake_history)

    status, body = _run(
        _host_roundtrip(
            {
                "text": "再深入一点",
                "locale": "zh",
                "include_context": True,
                "context_rounds": 2,
                "session_id": "s1",
            },
        ),
    )
    assert status == 200, body
    assert "上一轮问题" in captured["user"]
    assert "上一轮回答" in captured["user"]
    assert body["debug"]["context_used"] is True
    assert body["debug"]["context_chars"] > 0


def test_context_off_by_default(monkeypatch):
    import qwenpaw.plugins.models as models_module

    captured: dict = {}

    async def fake_complete(self, messages, **kwargs):
        captured["user"] = messages[1].content[0].text
        return ModelChunk(content=(ContentBlock(text="ok"),), is_last=True)

    monkeypatch.setattr(models_module.ModelService, "complete", fake_complete)
    status, body = _run(_host_roundtrip({"text": "hello world"}))
    assert status == 200, body
    assert "最近对话" not in captured["user"]
    assert body["debug"]["context_used"] is False


def test_refine_mode(monkeypatch):
    import qwenpaw.plugins.models as models_module

    captured: dict = {}

    async def fake_complete(self, messages, **kwargs):
        captured["system"] = messages[0].content[0].text
        return ModelChunk(content=(ContentBlock(text="进一步精炼"),), is_last=True)

    monkeypatch.setattr(models_module.ModelService, "complete", fake_complete)
    status, body = _run(
        _host_roundtrip({"text": "已经润色过的提示词", "mode": "refine"}),
    )
    assert status == 200, body
    assert "进一步精炼" in captured["system"]
    assert body["mode"] == "refine"


def test_debug_contains_rendered_prompts(monkeypatch):
    import qwenpaw.plugins.models as models_module

    async def fake_complete(self, messages, **kwargs):
        return ModelChunk(content=(ContentBlock(text="ok"),), is_last=True)

    monkeypatch.setattr(models_module.ModelService, "complete", fake_complete)
    status, body = _run(_host_roundtrip({"text": "hello world", "locale": "en"}))
    assert status == 200, body
    assert "you polish prompts" in body["debug"]["system_prompt"].lower()
    assert body["debug"]["user_prompt"] == "hello world"
    assert body["debug"]["locale"] == "en"


def test_unknown_template_is_rejected():
    status, body = _run(_host_roundtrip({"text": "hello", "template_id": "nope"}))
    assert status == 400
    assert body["error"] == "unknown_template"


def test_context_text_from_frontend(monkeypatch):
    import qwenpaw.plugins.models as models_module

    captured: dict = {}

    async def fake_complete(self, messages, **kwargs):
        captured["user"] = messages[1].content[0].text
        return ModelChunk(content=(ContentBlock(text="ok"),), is_last=True)

    monkeypatch.setattr(models_module.ModelService, "complete", fake_complete)
    status, body = _run(
        _host_roundtrip(
            {
                "text": "再深入一点",
                "locale": "zh",
                "include_context": True,
                "context_rounds": 3,
                "context_text": "user: 上一轮问题\nassistant: 上一轮回答",
            },
        ),
    )
    assert status == 200, body
    assert "上一轮问题" in captured["user"]
    assert "上一轮回答" in captured["user"]
    assert body["debug"]["context_used"] is True
    assert body["debug"]["context_chars"] > 0
