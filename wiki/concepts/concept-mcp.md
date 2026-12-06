---
id: concept-mcp
title: Model Context Protocol (MCP)
type: concept
module: M08
sources: [S023, S025]
confidence: high
prereqs: [concept-agent-loop]
exam_domains: [CCA-F-ToolsAndMCP]
updated: 2026-12-06
---

# Model Context Protocol (MCP)

Model Context Protocol (MCP) er en åpen standard som lar språkmodeller og agentklienter koble seg til verktøy, datakilder og ressurser gjennom ett felles grensesnitt [S023].

## Forklaring
Uten en felles protokoll må hver agentklient skrive egen spesialkode for hver database, hvert API og hvert fagsystem [S023]. MCP skiller mellom en MCP-klient (agenten) og én eller flere MCP-servere som eksponerer verktøy (`tools/list`, `tools/call`) og ressurser over JSON-RPC, enten lokalt via stdio eller over HTTP [S023]. Dermed kan samme verktøypakke gjenbrukes på tvers av ulike modeller og verktøy som Claude Code og Antigravity [S023, S025].

## Konkret eksempel
Læringsmotor eksponerer `search_wiki`, `get_progress` og `log_error` som en lokal MCP-server i `scripts/mcp_server.py`. Enhver kompatibel agent på Robins maskin kan kalle disse verktøyene uten ny integrasjonskode [S023].

## Vanlig misforståelse
MCP gjør ikke verktøy automatisk sikre. Tilgangskontroll, validering av parametere og vern mot prompt injection må fortsatt ligge i serveren og vertsmiljøet [S023, S025].

## Betydning for kjøpsbeslutning og business case
Standardisering på MCP reduserer innlåsing til én enkelt modell- eller plattformleverandør, fordi verktøyintegrasjonene kan flyttes når modellpris eller kvalitet endrer seg [S023].

## Forkunnskaper og kilder
- Forkunnskaper: [Agentløkke og verktøybruk](concept-agent-loop.md)
- Kilder: [S023], [S025]
