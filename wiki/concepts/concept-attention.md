---
id: concept-attention
title: Self-Attention og transformere
type: concept
module: M01
sources: [S004, S005]
confidence: high
prereqs: []
exam_domains: []
updated: 2026-12-06
---

# Self-Attention og transformere

Self-attention er mekanismen i transformer-arkitekturen som lar hvert token vekte betydningen av alle andre tokens i kontekstvinduet parallelt [S004].

## Forklaring
Tekst deles først i tokens som mappes til numeriske vektorer (embeddings) [S004]. I hvert transformer-lag regner modellen ut Query-, Key- og Value-vektorer slik at et ord kan hente relevant informasjon fra helt andre deler av teksten, uavhengig av avstand [S004]. Under trening justeres vektene for å predikere neste token over enorme datamengder, der skaleringslover viser forutsigbar forbedring med mer regnekraft, data og parametere [S005]. Under inferens genererer modellen ett og ett token tilbake i konteksten [S004].

## Konkret eksempel
I setningen «Banken stengte tidlig fordi den manglet bemanning» knytter self-attention pronomenet «den» sterkt til «Banken» og velger riktig betydning ut fra sammenhengen [S004].

## Vanlig misforståelse
En språkmodell lagrer ikke tekster som en database med eksakte dokumenter. Kunnskapen er komprimert som statistiske sammenhenger i milliarder av vekter [S004, S005].

## Betydning for kjøpsbeslutning og business case
Kostnaden i self-attention øker raskt med lengden på kontekstvinduet. Lange dokumenter bør derfor kombineres med målrettet oppslag (RAG eller wiki) fremfor å sende alt i hver forespørsel [S004].

## Forkunnskaper og kilder
- Kilder: [S004], [S005]
