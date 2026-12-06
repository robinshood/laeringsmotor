# Maskinvareprofil (HARDWARE.md)

Registrert: 2026-12-06 (VERIFISERT via `nvidia-smi` og `lspci`).

- **Operativsystem:** Linux (Ubuntu)
- **GPU (dedikert NVIDIA):** Ingen funnet (`nvidia-smi` er ikke installert)
- **Integrert grafikk:** Intel Corporation WhiskeyLake-U GT2 [UHD Graphics 620] (rev 02)
- **Python:** 3.14.4 (med `uv`)

## Konsekvens for modul M06 og lokal modell

Maskinen har ingen dedikert NVIDIA-GPU. Praktiske øvelser i modul M06 (lokal modellkjøring, kvantisering og måling av tokens per sekund) kjøres derfor på CPU med en liten kvantisert modell (for eksempel 1B til 3B parametere i 4-bit GGUF via lokalt OpenAI-kompatibelt endepunkt som `ollama` eller `llama.cpp`). Kalkulatoren i appen lar Robin sammenligne både lokal CPU/GPU-investering og API-kostnad.
