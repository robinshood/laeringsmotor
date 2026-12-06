# Fem hint til `agent/loop.py`

Les ett hint om gangen, i rekkefølge fra 1 til 5. Ingen ferdig kode, kun spørsmål som leder deg til din egen løsning.

## Hint 1: Tilstand og stoppkrav
Hva må løkken huske fra én runde til neste, og hvilke to hendelser skal alltid avslutte løkken?

## Hint 2: Kontrakt med modellen
Hvordan vet løkken om modellen vil gi et endelig svar til brukeren, eller om den ber om å kjøre et bestemt verktøy med gitte argumenter?

## Hint 3: Utføre et verktøykall trygt
Hva bør skje hvis modellen ber om et verktøynavn som ikke finnes i `tools`, eller hvis et verktøy kaster et unntak? Hvordan kan du gi den feilen tilbake til modellen i neste runde i stedet for å krasje?

## Hint 4: Logg og returformat
Når hvert verktøy er kjørt og resultatet lagt til i historikken, hvordan bygger du opp listen `tool_calls` slik at den som kaller `run_agent_loop` kan se nøyaktig hvilke verktøy som ble kalt, med hvilke argumenter og hvilke resultater?

## Hint 5: Maks antall steg
Hvis telleren når `max_steps` uten at modellen har gitt et endelig svar, hvordan avslutter du rent uten å kjøre ett steg for mye, og hva bør `answer`, `tool_calls` og `steps` inneholde da?
