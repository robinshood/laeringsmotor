"""Røyktester for Robins agentløkke i agent/loop.py.

Disse tre testene skal feile til Robin implementerer run_agent_loop.
"""

from __future__ import annotations

from typing import Any

from agent.loop import run_agent_loop


class FakeModel:
    """Deterministisk testmodell for røyktester uten nettverkskall."""

    def __init__(self, responses: list[dict[str, Any]]) -> None:
        self._responses = list(responses)
        self.calls = 0

    def __call__(self, messages: list[dict[str, Any]], tools: list[str]) -> dict[str, Any]:
        idx = min(self.calls, len(self._responses) - 1)
        self.calls += 1
        return self._responses[idx]


def test_answers_without_tools_when_sufficient() -> None:
    model = FakeModel([{"type": "final", "answer": "En token er en tekstbit."}])
    tools = {"list_courses": lambda: ["CS50"]}

    result = run_agent_loop("Hva er en token?", tools=tools, model=model, max_steps=4)

    assert "token" in result["answer"].lower()
    assert result["tool_calls"] == []
    assert result["steps"] == 1


def test_calls_at_least_one_tool_when_needed() -> None:
    model = FakeModel(
        [
            {"type": "tool_call", "name": "list_courses", "args": {}},
            {"type": "final", "answer": "Du har 1 kurs tilgjengelig: CS50."},
        ]
    )
    tools = {"list_courses": lambda: [{"id": "cs50-ai", "title": "CS50 AI"}]}

    result = run_agent_loop("Hvilke kurs har jeg?", tools=tools, model=model, max_steps=4)

    assert len(result["tool_calls"]) >= 1
    assert result["tool_calls"][0]["name"] == "list_courses"
    assert "cs50" in result["answer"].lower()


def test_stops_at_max_steps() -> None:
    model = FakeModel([{"type": "tool_call", "name": "ping", "args": {}}])
    tools = {"ping": lambda: "pong"}

    result = run_agent_loop("Kjør evig", tools=tools, model=model, max_steps=3)

    assert result["steps"] <= 3
    assert len(result["tool_calls"]) <= 3
    assert isinstance(result["answer"], str)
