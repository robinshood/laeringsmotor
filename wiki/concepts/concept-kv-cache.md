---
id: concept-kv-cache
title: Modellstørrelse, kvantisering og KV-cache
type: concept
module: M06
sources: [S008, S014]
confidence: high
prereqs: [concept-attention]
exam_domains: []
updated: 2026-12-06
---

# Modellstørrelse, kvantisering og KV-cache

Minnebehovet til en språkmodell ved inferens bestemmes av to hoveddeler: vektenes størrelse (parametere x bit per vekt / 8) pluss KV-cachen som lagrer konteksttilstanden for aktive forespørsler [S008, S014].

## Forklaring
En modell i 16-bit (FP16) bruker 2 byte per parameter. Kvantisering (som GPTQ) komprimerer vekter ned til 4 bit (0,5 byte per parameter) med lite kvalitetstap [S008]. Tommelfingerregel (DERIVED): 27 milliarder parametere på 4 bit krever omtrent 13,5 GB bare for vektene [S008]. I tillegg vokser KV-cachen med kontekstlengde og antall samtidige brukere. Serveringsmotorer som vLLM bruker PagedAttention for å fordele KV-cache uten minnesløsing [S014].

## Konkret eksempel
En 27B-modell i 4-bit (13,5 GB vekter) får plass i et 24 GB GPU-kort med rom for KV-cache, mens samme modell i FP16 (54 GB) krever flere GPU-er [S008, S014].

## Vanlig misforståelse
Mange regner kun på vektstørrelsen og glemmer KV-cachen, slik at serveren går tom for minne når flere brukere sender lange dokumenter samtidig [S014].

## Betydning for kjøpsbeslutning og business case
4-bit kvantisering og effektiv KV-cache-håndtering kan halvere eller firedoble gjennomstrømmingen på samme maskinvare og avgjøre om lokal drift er lønnsom [S008, S014].

## Forkunnskaper og kilder
- Forkunnskaper: [Self-Attention og transformere](concept-attention.md)
- Kilder: [S008], [S014]
