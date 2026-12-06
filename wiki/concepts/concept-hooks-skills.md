---
id: concept-hooks-skills
title: Deterministiske hooks, instruksfiler og skills
type: concept
module: M09
sources: [S024]
confidence: high
prereqs: [concept-agent-loop]
exam_domains: [CCA-F-ClaudeCodeSetup]
updated: 2026-12-06
---

# Deterministiske hooks, instruksfiler og skills

Styring av en kodeagent skiller mellom veiledning som modellen oppfordres til å følge (instruksfiler og skills) og deterministiske kontroller som håndheves av kode uansett hva modellen ønsker (hooks og tillatelser) [S024].

## Forklaring
Instruksfiler som `AGENTS.md` og `CLAUDE.md` lastes i konteksten og former agentens vaner, mens skills pakker gjenbrukbare arbeidsflyter med stegvise prosedyrer [S024]. Begge deler er sannsynlighetsbaserte bønner til modellen. Hooks (for eksempel `PreToolUse`, `PostToolUse` og `Stop`) kjører derimot som vanlige programmer i vertsmiljøet og kan fysisk blokkere skriving til beskyttede filer eller kjøre formatering og tester automatisk [S024].

## Konkret eksempel
I Læringsmotor gir `AGENTS.md` regelen R1 (ikke rør `agent/loop.py`), mens `.claude/hooks/protect_files.py` deterministisk avslutter med kode 2 hvis agenten likevel forsøker å redigere filen [S024].

## Vanlig misforståelse
Å skrive «ALDRI gjør X» med store bokstaver i en systemprompt er ikke en sikkerhetsgrense. Kritiske grenser mot hemmeligheter, produksjonsdata eller beskyttede filer må ligge i hooks og tilgangsstyring [S024].

## Betydning for kjøpsbeslutning og business case
Ved innkjøp av agentverktøy i virksomheter bør støtte for deterministiske hooks, revisjonslogg og filtilgangskontroll veie tyngre enn rene prompt-funksjoner [S024].

## Forkunnskaper og kilder
- Forkunnskaper: [Agentløkke og verktøybruk](concept-agent-loop.md)
- Kilder: [S024]
