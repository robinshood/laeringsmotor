---
id: comparison-memory-layers
title: RAG mot LLM Wiki mot eksterne minnelag
type: comparison
module: M13
sources: [S010, S019, S020, S021, S022]
confidence: high
prereqs: [concept-llm-wiki-memory]
exam_domains: [CCA-F-ContextManagement]
updated: 2026-12-06
---

# RAG mot LLM Wiki mot eksterne minnelag

| Tilnærming | Styrke | Svakhet | Når velge |
|---|---|---|---|
| Klassisk RAG [S010] | Skalerer til store, hyppig endrede dokumentmengder | Fragmenterte tekstbiter, utsatt for Lost in the Middle [S021] | Søk i tusenvis av rådokumenter |
| LLM Wiki (filer + SQLite) [S022] | Kunnskap bearbeides én gang ved ingest, lesbar i Obsidian, lett å linte | Krever strukturert ingest-rutine | Personlig eller teamets fagkunnskap |
| Eksternt minnelag (Mem0, Letta/MemGPT) [S019, S020] | Automatisk faktauttrekk over mange samtaler og brukere | Ekstra infrastruktur og sprikende benchmarktall | Flerbruker-agenter i skala |

## Konklusjon for Læringsmotor
I versjon 1 bruker Læringsmotor lokale markdown-filer pluss SQLite bak grensesnittet `memory/adapter.py` (`remember`, `recall`, `forget`) [S022]. Senere kan en annen adapter (for eksempel Mem0) testes mot de samme 15 eval-tilfellene i modul M13 [S020].
