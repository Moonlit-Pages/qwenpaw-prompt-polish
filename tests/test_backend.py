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
