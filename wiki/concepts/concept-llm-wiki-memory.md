---
id: concept-llm-wiki-memory
title: LLM Wiki, RAG og minnelag for agenter
type: concept
module: M13
sources: [S019, S020, S021, S022]
confidence: high
prereqs: [concept-adaptation]
exam_domains: [CCA-F-ContextManagement]
updated: 2026-12-06
---

# LLM Wiki, RAG og minnelag for agenter

Et godt minnesystem skiller mellom råkilder, bearbeidet kunnskap (LLM Wiki), og brukerens elevmodell og episodiske historikk, slik at kunnskap foredles én gang ved ingest i stedet for å gjenoppdages ved hvert spørsmål [S022].

## Forklaring
Klassisk RAG søker i rå tekstbiter ved hvert spørsmål, men lange kontekster lider ofte av «Lost in the Middle» der informasjon midt i konteksten overses [S021]. Karpathys LLM Wiki-mønster innfører tre lag: uforanderlige råkilder (`raw/`), en strukturert wiki (`wiki/`) med `index.md` og `log.md`, og faste operasjoner (`ingest`, `query`, `lint`) [S022]. Spesialiserte minnesystemer som MemGPT/Letta [S019] og Mem0 [S020] tilbyr hierarkisk eller grafbasert langtidshukommelse, men leverandørbenchmarks (LoCoMo, LongMemEval) spriker avhengig av oppsett [S020]. For én bruker gir lokale markdown-filer pluss SQLite bak et rent adaptergrensesnitt full transparens og enkel feilsøking [S022].

## Konkret eksempel
Læringsmotor henter først `memory/profile.md`, mestring for relevante begreper og de tre siste feilene fra SQLite før et spørsmål besvares mot `wiki/index.md` [S022].

## Vanlig misforståelse
Å kjøpe en kompleks vektordatabase eller ekstern minnetjeneste løser ikke rotete kilder. Kuraterte markdown-sider med kilde-ID-er og lint slår ofte rå RAG på presisjon [S021, S022].

## Betydning for kjøpsbeslutning og business case
Bygg minnelaget bak et enkelt grensesnitt (`remember`, `recall`, `forget`) slik at du kan starte enkelt med filer og SQLite, og senere sammenligne Mem0 eller Graphiti mot de samme eval-testene [S020, S022].

## Forkunnskaper og kilder
- Forkunnskaper: [RAG, LoRA, QLoRA og destillering](concept-adaptation.md)
- Kilder: [S019], [S020], [S021], [S022]
