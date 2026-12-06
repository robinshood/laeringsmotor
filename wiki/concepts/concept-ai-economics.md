---
id: concept-ai-economics
title: AI-økonomi, tokenpriser og prompt caching
type: concept
module: M14
sources: [S027]
confidence: high
as_of: 2026-12-06
prereqs: [concept-open-vs-closed]
exam_domains: []
updated: 2026-12-06
---

# AI-økonomi, tokenpriser og prompt caching

Kostnaden ved AI i drift styres av modellnivå (liten mot stor), forholdet mellom inn- og utdatatokens, og bruk av teknikker som prompt caching og batch-kjøring [S027].

## Forklaring
De fleste API-leverandører priser utdatatokens tre til fem ganger høyere enn inndatatokens [S027]. Ved å rute enkle klassifiseringsoppgaver til rimelige modeller og spare toppmodeller til kompleks resonnering, kuttes kostnaden kraftig uten kvalitetstap [S027]. Prompt caching reduserer prisen for gjentatte systemprompter og dokumentprefikser, mens asynkron batch-prosessering typisk halverer tokenprisen for jobber som ikke krever sanntidssvar [S027]. Alle priser er ferskvare og må logges med `as_of` (R6) [S027].

## Konkret eksempel
Læringsmotor logger hvert kall i tabellen `llm_calls` (modell, tokens inn/ut, beregnet USD og varighet) slik at Robin kan sammenligne faktisk kost per oppgavetype [S027].

## Vanlig misforståelse
Å bare sammenligne listepris per million input-tokens gir feil bilde hvis én modell bruker ti ganger flere resonneringstokens i utdata for å løse samme oppgave [S027].

## Betydning for kjøpsbeslutning og business case
Mål alltid kost per vellykket oppgave (koblet mot eval-sett) i stedet for bare pris per token, og vurder «kjøp mot bygg» ut fra strategisk differensiering [S027].

## Forkunnskaper og kilder
- Forkunnskaper: [Åpne vekter mot lukkede API-er (lisens og drift)](concept-open-vs-closed.md)
- Kilder: [S027]
