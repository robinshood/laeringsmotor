---
id: concept-unfiltered-models
title: Abliterated og ufiltrerte modeller (konsept og risiko)
type: concept
module: M12
sources: [S018]
confidence: high
prereqs: [concept-security]
exam_domains: []
updated: 2026-12-06
---

# Abliterated og ufiltrerte modeller (konsept og risiko)

Abliterated og ufiltrerte modeller er språkmodeller med åpne vekter der innebygd nektelsesatferd (refusal) er redusert eller fjernet, noe som endrer risikoprofilen dramatisk i virksomhetsbruk [S018].

## Forklaring
Forskning har vist at nektelse av skadelige forespørsler i mange språkmodeller i stor grad medieres langs en identifiserbar retning i modellens interne aktiveringsrom [S018]. Begrepet «abliterated» beskriver modeller der denne nektelsesmekanismen er svekket på vektnivå, mens «ufiltrerte» modeller også omfatter modeller trent uten sikkerhetsjustering eller eksterne filtre [S018]. Slike modeller brukes i akademisk sikkerhetsforskning for å studere robusthet, men mangler grunnsikring mot misbruk, skadelig output og omdømmeskade (konseptuell gjennomgang etter R10) [S018].

## Konkret eksempel
En bedrift som ukritisk laster ned en populær åpen modellvariant fra et modellregister uten å sjekke sikkerhetsjustering kan eksponere kunder eller ansatte for usikre svar og brudd på interne retningslinjer [S018].

## Vanlig misforståelse
Å fjerne innebygd nektelse gjør ikke en modell «smartere» eller mer faktatro. Det fjerner et sikkerhetslag, og i produksjon må virksomheter uansett ha eksterne guardrails og styring [S017, S018].

## Betydning for kjøpsbeslutning og business case
Virksomheter bør ha godkjent modellregister, sjekke opphav og sikkerhetskort før opptak av åpne vekter, og kombinere modellvalg med eksterne sikkerhetsfiltre [S018].

## Forkunnskaper og kilder
- Forkunnskaper: [Prompt injection, guardrails og API-sikkerhet](concept-security.md)
- Kilder: [S018]
