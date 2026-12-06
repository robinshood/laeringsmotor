"""Robins agentløkke (R1: ikke endre denne filen etter Fase 0)."""

from __future__ import annotations

from typing import Any, Callable


def run_agent_loop(
    question: str,
    tools: dict[str, Callable[..., Any]],
    model: Any,
    max_steps: int = 5,
) -> dict[str, Any]:
    """Kjører en agentløkke som besvarer spørsmålet ved hjelp av verktøy og en modell.

    Args:
        question: Brukerens spørsmål på tekstform.
        tools: Oppslag fra verktøynavn til kjørbare Python-funksjoner.
        model: Modellgrensesnitt (for eksempel et kallbart objekt eller leverandørklient)
            som kan returnere enten et endelig svar eller et ønske om å kalle et verktøy.
        max_steps: Maksimalt antall iterasjoner løkken får lov til å kjøre før den stopper.

    Returns:
        En dict med minst disse nøklene:
            - "answer": str med det endelige svaret.
            - "tool_calls": list[dict[str, Any]] over utførte verktøykall i rekkefølge,
              hvor hvert element inneholder minst "name", "args" og "result".
            - "steps": int antall steg løkken brukte (<= max_steps).
    """
    raise NotImplementedError("Robin implementerer denne løkken selv (se agent/HINTS.md).")
