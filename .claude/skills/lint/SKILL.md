---
name: lint
description: Kontrollerer LLM-wikien for foreldreløse sider, påstander uten kilde, døde lenker, motsigelser og ferskvare eldre enn 60 dager.
---

# Lint (LLM Wiki)

Kjør `uv run python scripts/lint.py`.
Scriptet sjekker:
- Foreldreløse sider som ikke er lenket i `wiki/index.md`.
- Sider eller påstander uten gyldig kilde-ID (`sources` i frontmatter og kildehenvisninger i tekst).
- Døde interne lenker mellom wikisider.
- Ferskvare med `as_of` eldre enn 60 dager (R6).

Funn skrives til `wiki/_meta/open-questions.md`.
