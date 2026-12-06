---
id: concept-eval-harness
title: Evals og regresjonstesting
type: concept
module: M11
sources: [S003, S025]
confidence: high
prereqs: [concept-agent-loop]
exam_domains: [CCA-F-AgentArchitecture]
updated: 2026-12-06
---

# Evals og regresjonstesting

Et eval-sett er en fast samling representative testtilfeller med klare vurderingskriterier som kjøres før og etter hver endring i prompt, verktøy eller modell [S003, S025].

## Forklaring
Språkmodeller er stokastiske, så én vellykket demo beviser ikke at et system tåler produksjon [S025]. Gode evals kombinerer deterministiske sjekker (inneholder riktig faktum, riktig kilde-ID, gyldig JSON eller beståtte enhetstester som i SWE-bench) med målrettet kvalitetsvurdering [S003]. Når alle kjøringer logges mot git-commit, ser teamet umiddelbart om en endring forbedret treffsikkerheten eller introduserte regresjon i eldre tilfeller [S003, S025].

## Konkret eksempel
Robins 15 testtilfeller i `evals/cases.yaml` kjøres av `evals/run.py` før og etter en prompt-endring. Hvis E01 til E15 går fra 11/15 til 14/15 uten tap på gamle tester, er forbedringen dokumentert [S003].

## Vanlig misforståelse
Offentlige rangeringslister (leaderboards) sier sjelden hvor godt en modell løser dine egne forretningsoppgaver. I tillegg forekommer «agent washing», der leverandører viser håndplukkede eksempler uten åpen metodikk [S003].

## Betydning for kjøpsbeslutning og business case
Et lite, domenespesifikt eval-sett på 15 til 50 realistiske oppgaver gir tryggere leverandørvalg og forhindrer dyre feilkjøp basert på markedsføringstall [S003, S025].

## Forkunnskaper og kilder
- Forkunnskaper: [Agentløkke og verktøybruk](concept-agent-loop.md)
- Kilder: [S003], [S025]
