---
id: concept-reasoning
title: Chain of Thought og resonneringsmodeller
type: concept
module: M02
sources: [S006, S007, S009]
confidence: high
prereqs: [concept-attention]
exam_domains: [CCA-F-Prompting]
updated: 2026-12-06
---

# Chain of Thought og resonneringsmodeller

Chain of Thought (CoT) lar en språkmodell bruke ekstra utdatatokens på mellomsteg før det endelige svaret, mens resonneringsmodeller er trent spesifikt til å søke og verifisere slike steg [S006, S007].

## Forklaring
Ved å bryte sammensatte problemer ned i trinn øker treffsikkerheten dramatisk på logikk, matematikk og kodeoppgaver [S006]. Self-consistency forbedrer dette videre ved å generere flere uavhengige resonneringsstier og velge flertallssvaret [S007]. Nyere forskning viser imidlertid at den synlige tankerekken ikke alltid er en tro gjengivelse av hvilke signaler som faktisk styrte svaret (faithfulness) [S009].

## Konkret eksempel
I stedet for å svare direkte på en break-even-beregning, regner modellen først ut daglig API-kostnad, deretter strømkostnad per måned, og til slutt nedbetalingstid [S006].

## Vanlig misforståelse
Mange tror en synlig tankerekke garanterer full etterprøvbarhet i revisjon. Forskning viser at modeller kan utelate hint eller faktorer som faktisk påvirket konklusjonen [S009].

## Betydning for kjøpsbeslutning og business case
Resonneringsmodeller bruker flere utdatatokens (som ofte er dyrest) og gir høyere svartid. Bruk dem på komplekse avgjørelser, kode og analyse, ikke på enkel klassifisering [S006, S009].

## Forkunnskaper og kilder
- Forkunnskaper: [Self-Attention og transformere](concept-attention.md)
- Kilder: [S006], [S007], [S009]
