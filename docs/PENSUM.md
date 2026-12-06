# Pensum: Læringsmotor (M01 til M15)

Kriterium for mestring i hver modul: kan forklare kjernebegrepene med ett konkret eksempel uten å slå opp, og oppnå mestring >= 0,8 etter drill på to ulike dager.
Prioritert ingest-rekkefølge: M08, M11, M09, M01, M02, deretter øvrige moduler.

| Nr | Modul | Nøkkelspørsmål | Kjernebegreper |
|---|---|---|---|
| M01 | Modellen innenfra | Hva er tokens, embeddings og attention? Hva skjer i trening og inferens? | Tokenization, Embeddings, Self-Attention, Scaling Laws |
| M02 | Resonnering | Hva er chain of thought? Hva skiller resonneringsmodeller fra vanlige? Viser tankerekken det modellen faktisk gjorde? | Chain of Thought, Self-Consistency, Reasoning Faithfulness |
| M03 | Tilpasning til et fagområde | Når holder instruks, når trengs RAG, når lønner finjustering (LoRA, QLoRA) eller destillering seg? Åpent spørsmål (MISSING): tilbyr Google tilpasning av Gemini 4 Neon, eller må man finjustere en åpen modell? | RAG, LoRA, QLoRA, Knowledge Distillation |
| M04 | Data som gir forsprang | Hvilke datasett gir forsprang? Egne data, eval-data, syntetiske data, lisensiering. | Proprietary Data, Synthetic Data, Data Licensing |
| M05 | Åpne vekter mot lukkede API-er | To akser: lisens (åpne vekter eller lukket) og drift (egen maskin eller API). Kost, ROI, break-even. | Open Weights, Closed API, Break-even ROI |
| M06 | Modellstørrelse og kapasitet | Hvor mye minne krever en modell? Regel: parametere x bit per vekt / 8 + KV-cache (f.eks. 27B på 4 bit ca. 13,5 GB vekter, DERIVED). | Quantization, KV-cache, PagedAttention, Tokens per Second |
| M07 | GPU og brikker | Hvordan er en GPU bygget for AI? Minne, båndbredde, sammenkobling. Trening mot inferens. | HBM Bandwidth, FlashAttention, GPU Interconnect |
| M08 | Agenten | Løkke, verktøy, MCP, kontekst, subagenter. Hva skiller en agent fra ett modellkall? | Agent Loop, Tool Use, ReAct, Model Context Protocol |
| M09 | Styring av agenten | Instruksfiler, skills, hooks, plugins, markedsplasser, tillatelser. Hva er deterministisk og hva er bare en bønn? | Instruction Files, Agent Skills, Deterministic Hooks, Plugins |
| M10 | Infrastruktur og sikkerhet | API-gateway, nøkkelhåndtering, privat kobling og VPN, guardrails, prompt injection, logging. | Indirect Prompt Injection, Guardrails, API Gateway |
| M11 | Evals | Testtilfeller, vurderingsmåter, regresjon, modell som dommer. Hvordan lese rangeringslister? Hva er agent washing? | Eval Harness, Regression Testing, LLM-as-a-Judge, SWE-bench |
| M12 | Abliterated og ufiltrerte modeller | Konseptuelt (R10): hva betyr begrepene, hvorfor finnes modellene, hvilken risiko gir de en virksomhet? | Refusal Direction, Unfiltered Model Risk |
| M13 | Minne og kunnskap | RAG mot LLM-wiki mot minnelag. Hva måler LoCoMo og LongMemEval, og hvorfor spriker tallene? | LLM Wiki, Hierarchical Memory, Lost in the Middle |
| M14 | Økonomi og marked | Pris per million tokens, modellnivåer, caching og batch, bygg mot kjøp, leverandørlandskap. | Token Pricing, Prompt Caching, Build vs Buy |
| M15 | Regulering | EU AI Act, GDPR og datalagring i Norden for AI-løsninger. | EU AI Act Risk Tiers, GDPR AI Compliance, Nordic Data Residency |

## Sertifiseringskobling (ESTIMERT)

CCA-F vekter agentarkitektur (M08), Claude Code-oppsett (M09), prompt og strukturert output (M02), verktøy og MCP (M08), kontekststyring (M13). Status: avventer partnerstatus. Microsoft AB-620, AB-731 og AB-100 vises parallelt i oversikten.
