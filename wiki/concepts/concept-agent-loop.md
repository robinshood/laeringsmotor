---
id: concept-agent-loop
title: Agentløkke og verktøybruk
type: concept
module: M08
sources: [S001, S002, S025]
confidence: high
prereqs: [concept-attention]
exam_domains: [CCA-F-AgentArchitecture]
updated: 2026-12-06
---

# Agentløkke og verktøybruk

En AI-agent er et system der en språkmodell kjører i en løkke, velger og kaller eksterne verktøy basert på observasjoner, og gjentar til oppgaven er løst eller maks antall steg er nådd [S001, S025].

## Forklaring
Et vanlig modellkall tar inn én prompt og gir ett tekstsvar uten å sjekke virkeligheten underveis [S025]. I en agentløkke (som ReAct-mønsteret) veksler modellen mellom å resonnere, kalle verktøy (for eksempel filoppslag, søk eller databasekall) og lese svaret fra verktøyet før neste beslutning [S001, S002]. Løkken krever tydelige stoppkrav, feilhåndtering og et fast øvre tak på steg (`max_steps`) for å hindre evige løkker og løpsk kostnad [S025].

## Konkret eksempel
Når Robin spør «Hvilke gratis kurs har jeg i modul M08?», kaller agentløkken `list_courses(module="M08", free_only=True)`, leser listen fra SQLite og svarer med nøyaktige lenker i stedet for å gjette fra treningsdata [S001, S025].

## Vanlig misforståelse
Mange kaller enhver fast arbeidsflyt med to modellkall i kjede for en «agent». En ekte agent lar modellen dynamisk styre verktøyvalg og antall steg basert på mellomresultater [S025].

## Betydning for kjøpsbeslutning og business case
Enkle oppgaver bør løses med ett deterministisk modellkall eller en fast arbeidsflyt fordi agentløkker øker latens, tokenbruk og feilflate [S025]. Kjøp eller bygg agenter kun når oppgaven krever åpne oppslag og iterativ verifisering [S025].

## Forkunnskaper og kilder
- Forkunnskaper: [Self-Attention og transformere](concept-attention.md)
- Kilder: [S001], [S002], [S025]
