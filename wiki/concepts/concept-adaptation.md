---
id: concept-adaptation
title: RAG, LoRA, QLoRA og destillering
type: concept
module: M03
sources: [S010, S011, S012, S013]
confidence: high
prereqs: [concept-attention]
exam_domains: []
updated: 2026-12-06
---

# RAG, LoRA, QLoRA og destillering

Tilpasning av en språkmodell til et fagområde skjer i stigende rekkefølge av kompleksitet: god instruks, henting av ferske dokumenter (RAG), parameter-effektiv finjustering (LoRA og QLoRA) eller kunnskapsdestillering [S010, S011, S012, S013].

## Forklaring
RAG (Retrieval-Augmented Generation) kobler modellen til oppdaterte eksterne dokumenter i svarøyeblikket, slik at ny kunnskap ikke krever ny trening [S010]. LoRA fryser grunnvekter og trener små lavrang-matriser for å lære stil, format eller fagmønstre billig [S011], mens QLoRA kombinerer dette med 4-bit kvantisering av grunnmodellen slik at finjustering får plass på én enkelt GPU [S012]. Destillering trener en mindre og raskere studentmodell på utdataene fra en større lærermodell [S013]. Åpent spørsmål (MISSING): hvorvidt Google tilbyr direkte tilpasning av Gemini 4 Neon eller krever åpen modell, må verifiseres mot offisiell dokumentasjon [needs new evidence].

## Konkret eksempel
Et kundesenter bruker RAG for oppdaterte prislister og brukervilkår, mens LoRA brukes for å få modellen til å skrive konsekvent i selskapets tone og malformat [S010, S011].

## Vanlig misforståelse
Mange starter med finjustering for å «lære modellen bedriftens dokumenter». Finjustering er dyrt å holde ferskt og dårlig på kildehenvisninger; bruk RAG for fakta og finjustering for atferd [S010, S011].

## Betydning for kjøpsbeslutning og business case
Begynn alltid med prompt + RAG + evals. Invester i QLoRA eller destillering først når evals viser et målbart gap i kvalitet eller høyt volum gjør en mindre spesialmodell lønnsom [S010, S012, S013].

## Forkunnskaper og kilder
- Forkunnskaper: [Self-Attention og transformere](concept-attention.md)
- Kilder: [S010], [S011], [S012], [S013]
