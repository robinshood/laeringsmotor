---
id: concept-gpu-hardware
title: GPU-arkitektur, minnebåndbredde og FlashAttention
type: concept
module: M07
sources: [S014, S015]
confidence: high
as_of: 2026-12-06
prereqs: [concept-kv-cache]
exam_domains: []
updated: 2026-12-06
---

# GPU-arkitektur, minnebåndbredde og FlashAttention

AI-ytelse på GPU begrenses under trening ofte av matriseregning (FLOPS), mens generering av tokens under inferens oftest begrenses av hvor raskt vekter kan leses fra høyhastighetsminnet (HBM-båndbredde) [S014, S015].

## Forklaring
Moderne AI-brikker kombinerer tusenvis av regnekjerner med raskt HBM-minne og høyhastighets sammenkobling mellom brikker [S015]. Fordi lesing fra hovedminnet er tregere enn selve regningen i kjernen, reduserer algoritmer som FlashAttention antall minneoverføringer mellom HBM og rask SRAM på brikken, noe som gir kraftig akselerasjon og lavere minnebruk [S015]. Brikkeøkosystemet domineres av NVIDIA, mens AMD, Intel, Google TPU og TSMC-produserte spesialbrikker utfordrer på pris og strømeffektivitet [S015].

## Konkret eksempel
Når én bruker genererer tekst med en 70B-modell, må hele vekten leses fra HBM for hvert eneste nye token. Derfor øker tokens per sekund nesten proporsjonalt med minnebåndbredden [S014, S015].

## Vanlig misforståelse
Flere TFLOPS i databladet gir ikke automatisk raskere enkeltbruker-inferens hvis minnebåndbredden (GB/s) er flaskehalsen [S015].

## Betydning for kjøpsbeslutning og business case
Ved innkjøp av egen maskinvare til inferens bør minnekapasitet (VRAM) og minnebåndbredde (GB/s) vurderes før topptall for rå regnekraft [S014, S015].

## Forkunnskaper og kilder
- Forkunnskaper: [Modellstørrelse, kvantisering og KV-cache](concept-kv-cache.md)
- Kilder: [S014], [S015]
