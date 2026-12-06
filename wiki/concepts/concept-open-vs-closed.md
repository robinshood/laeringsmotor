---
id: concept-open-vs-closed
title: Åpne vekter mot lukkede API-er (lisens og drift)
type: concept
module: M05
sources: [S008, S014, S027]
confidence: high
as_of: 2026-12-06
prereqs: [concept-attention]
exam_domains: []
updated: 2026-12-06
---

# Åpne vekter mot lukkede API-er (lisens og drift)

Valg av AI-modell skjer langs to uavhengige akser: lisens (åpne vekter eller lukket modell) og drift (egen maskinvare eller administrert sky-API) [S014, S027].

## Forklaring
En modell med åpne vekter kan kjøres lokalt på egen GPU/CPU, men kan også leies som et sky-API uten å kjøpe maskinvare [S008, S014]. Lukkede modeller leveres derimot nesten alltid kun som betalt API per million tokens [S027]. Ved lavt eller ujevnt volum er API nesten alltid billigst fordi du slipper faste maskinvare- og driftskostnader. Ved høyt, jevnt volum eller strenge krav til lokal datalagring kan egen drift med åpne vekter nå break-even over maskinvarens levetid [S014, S027].

## Konkret eksempel
En utvikler som bruker 500 000 input-tokens daglig betaler relativt lite via API [S027], mens en virksomhet som prosesserer ti millioner interne dokumenter månedlig kan spare betydelig på egen GPU-server med vLLM [S014].

## Vanlig misforståelse
«Åpne vekter» betyr ikke «gratis drift». Maskinvare, strøm, kjøling, vedlikehold og ingeniørtid må alltid regnes inn i total eierkostnad (TCO) [S014].

## Betydning for kjøpsbeslutning og business case
Skill tydelig mellom personvernkrav og kostnadskrav. Bruk kalkulatoren «Lokal mot API» i Læringsmotor for å beregne faktisk break-even før maskinvarekjøp [S014, S027].

## Forkunnskaper og kilder
- Forkunnskaper: [Self-Attention og transformere](concept-attention.md)
- Kilder: [S008], [S014], [S027]
