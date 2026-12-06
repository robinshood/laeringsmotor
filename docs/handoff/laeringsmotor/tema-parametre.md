# Tema: parametre i språkmodeller

Dette er Robins eksempeltekst, gjengitt som han limte den inn (engelsk). Den er et **eksempel på tema**, ikke en kilde. Ingen av lenkene er lest av oss. Før noe herfra står på en side eller i en maskin, hentes kilden til `raw/`, leses, og får en kilde-ID (R3).

Merk: regnestykket 7B x 2 byte = 14 GB er riktig regning, men tallet står ikke i wikien i dag. Der står 27 milliarder parametre, 13,5 GB og 54 GB, merket DERIVED.

## Teksten

In large language models (LLMs), parameters usually mean either the internal numbers the model learns during training or the settings you tweak to control how it replies. [1][2]

### 1. Model Parameters (Weights & Biases)

These are the internal variables, often billions or trillions of them, that shape what the model knows and how it reasons. [3][4]

- **Weights:** Numerical multipliers that decide how strongly one piece of data influences another. [1]
- **Biases:** Extra offset values that give the model flexibility when calculating signals. [1]
- **Total vs. active parameters:** Mixture-of-experts (MoE) models have a large total parameter count for stored knowledge, but only activate a smaller subset per token to save compute. [3][5]
- **Memory impact:** More parameters mean more memory needed. At 16-bit precision (2 bytes per parameter), a 7B model takes roughly 14 GB of memory for weights alone, while quantization (like 4-bit) shrinks that footprint. [6][7]

### 2. Generation / Inference Parameters

When you call an LLM via an API or playground, these settings steer its output: [2]

- **Temperature:** Controls randomness. Lower values make replies more focused and predictable; higher values make them more varied and creative. [2][4]
- **Top-p (nucleus sampling):** Limits word choices to the smallest group of likely tokens whose combined probability hits a set threshold (like `0.9`). [4]
- **Top-k:** Caps the next-token pool to the top k most likely options. [2][4]
- **Max tokens:** Sets the hard limit on how long the generated response can be. [2][4]
- **Frequency & presence penalties:** Push the model away from repeating the same words or bringing up the same topics again. [2][4]

## Lenkene i teksten

1. https://www.ibm.com/think/topics/llm-parameters
2. https://www.vellum.ai/llm-parameters-guide
3. https://iternal.ai/llm-parameter-size-guide
4. https://www.geeksforgeeks.org/artificial-intelligence/what-are-llm-parameters/
5. https://aimultiple.com/llm-parameters
6. https://www.krishnaik.in/ai-tutorials/llm-fundamentals-interview-questions/llm-parameters-memory-requirements
7. https://towardsai.com/p/machine-learning/what-are-llm-parameters-a-simple-explanation-of-weights-biases-and-scale

Dette er oppsummeringssider, ikke førstehåndskilder. Til tall og formler bør det hentes førstehåndskilder i tillegg: artikkelen om kjerneutvalg (top-p), dokumentasjonen til API-et som faktisk brukes, og modellkort for parametertall.

## Hvorfor temaet passer som maskiner

Hvert punkt er en relasjon med én drivende variabel, og det er det en læringsmaskin trenger:

| Punkt | Drivende variabel | Det som følger |
|---|---|---|
| Minne | antall parametre | GB ved valgt presisjon, og om det får plass |
| Kvantisering | bit per parameter | GB, og avstand mellom lagret og opprinnelig verdi |
| MoE | andel aktive eksperter | aktive mot totale parametre |
| Temperatur | temperatur | sannsynlighetsfordelingen over neste token |
| Top-p og top-k | terskel | hvor mange tokens som er igjen å velge blant |
| Straffer | straffens størrelse | sannsynligheten for et token som alt er brukt |
| Maks tokens | grensen | hvor svaret kuttes |

Hvilke som bygges, og i hvilken rekkefølge, står i `OPPDRAG.md` del 6.
