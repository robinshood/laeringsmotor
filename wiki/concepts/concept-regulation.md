---
id: concept-regulation
title: EU AI Act, GDPR og datalagring i Norden
type: concept
module: M15
sources: [S026]
confidence: high
as_of: 2026-12-06
prereqs: [concept-security]
exam_domains: []
updated: 2026-12-06
---

# EU AI Act, GDPR og datalagring i Norden

EU AI Act regulerer AI-systemer etter risikonivå (uforholdsmessig risiko, høy risiko, begrenset risiko og minimal risiko), og virker side om side med GDPRs krav til behandlingsgrunnlag og dataminimering [S026].

## Forklaring
EU AI Act forbyr visse bruksområder helt og stiller strenge krav til risikostyring, dokumentasjon, datakvalitet og menneskelig tilsyn for høyrisikosystemer (for eksempel rekruttering, kredittvurdering og kritisk infrastruktur) [S026]. Generelle språkmodeller (GPAI) har egne transparenskrav [S026]. Under GDPR gjelder krav til rettslig grunnlag, databehandleravtaler, ingen trening på kundedata uten samtykke, samt kontroll på dataoverføring og lagringsregion (EU/EØS eller Norden) [S026].

## Konkret eksempel
En norsk bedrift som bruker en AI-assistent til å oppsummere interne møtenotater må dokumentere behandlingsgrunnlag, inngå databehandleravtale med API-leverandør om null-lagring, og avklare om saken faller i begrenset eller høy risiko [S026].

## Vanlig misforståelse
Mange tror EU AI Act kun gjelder modellutviklere i USA. Loven stiller klare plikter også til virksomheter i Europa som tar i bruk (deployer) AI-systemer [S026].

## Betydning for kjøpsbeslutning og business case
Klassifiser alltid bruksområdet etter EU AI Act og avklar databehandleravtale og EU/nordisk datalagring før pilot settes i produksjon [S026].

## Forkunnskaper og kilder
- Forkunnskaper: [Prompt injection, guardrails og API-sikkerhet](concept-security.md)
- Kilder: [S026]
