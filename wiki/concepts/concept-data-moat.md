---
id: concept-data-moat
title: Data som gir forsprang og eval-datasett
type: concept
module: M04
sources: [S003, S005]
confidence: medium
prereqs: [concept-adaptation]
exam_domains: []
updated: 2026-12-06
---

# Data som gir forsprang og eval-datasett

Konkurransefortrinnet i anvendt AI ligger sjelden i tilgangen til grunnmodellen, men i egne domenedata, tilbakemeldingsløkker og kvalitetssikrede eval-datasett [S003, S005].

## Forklaring
Alle konkurrenter kan leie samme toppmodell over API. Det som skiller en middels løsning fra en ledende løsning er rene, strukturerte fagdata, domenespesifikke testsett som måler faktisk feilrate [S003], og lovlig innsamlede eksempler fra reell bruk [S005]. Syntetiske data kan brukes til å dekke sjeldne kanttilfeller og utvide trenings- eller testsett, men må alltid kvalitetssikres mot ekte fasit for å unngå selvforsterkende feil [S003].

## Konkret eksempel
Et regnskapsteam samler 200 anonymiserte bilagsavvik med riktig kontering fra egne revisorer. Dette eval-settet avdekker hvilken modell og prompt som faktisk sparer tid i produksjon [S003].

## Vanlig misforståelse
Mer data er ikke automatisk bedre. Ustrukturerte, dupliserte eller utdaterte dokumenter svekker både RAG-oppslag og finjustering [S005].

## Betydning for kjøpsbeslutning og business case
Avklar alltid datalisensiering og eierskap til logger og tilbakemeldinger i leverandøravtaler, slik at verdifulle driftsdata ikke låses inne hos tredjepart [S005].

## Forkunnskaper og kilder
- Forkunnskaper: [RAG, LoRA, QLoRA og destillering](concept-adaptation.md)
- Kilder: [S003], [S005]
