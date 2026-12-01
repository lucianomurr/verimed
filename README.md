# VeriMed

Prima di comprare un farmaco online, incolli l'annuncio e vedi rosso o verde, perché, e cosa fare.

Prototipo per Beautiful Hack (challenge "Cure più veloci e sicure"). Progressive web app statica: nessun server, nessuna registrazione, nessun dato lascia il telefono.

## Provarla
- In locale: `python3 -m http.server 8000` nella cartella, poi apri http://localhost:8000
- Pubblica: carica la cartella su GitHub Pages (Settings > Pages > branch main). Serve HTTPS perché sia installabile e funzioni senza rete.

## File
- `dati.js`: il database locale dell'app: 19 principi attivi dagli Open Data AIFA, whitelist simulata per gli annunci della palestra, annunci inventati. Le API pubbliche non sono utilizzabili da privati, quindi i dati stanno in questo file.
- `farmacie.js`: 20 venditori online autorizzati dall'elenco ufficiale del Ministero della Salute, con coordinate.
- `nomi.js`: nomi commerciali -> principio attivo, dall'anagrafica AIFA (`tools/nomi_commerciali.py`). Serve solo a riconoscere quello che scrive l'utente: l'app risponde sempre con il principio attivo e non suggerisce mai farmaci o marchi.
- `tools/converti_aifa.py`: estrae i principi attivi dall'anagrafica AIFA.
- `regole.js`: regole del semaforo, senza interfaccia.
- `app.js`: interfaccia, palestra, segnalazione.
- `test/regole.test.js`: test delle regole (`node test/regole.test.js`).
- `CLAUDE.md`: istruzioni per continuare lo sviluppo con Claude Code.
- `sw.js` e `manifest.webmanifest`: installazione e uso senza rete. Cambia `VERSIONE` in `sw.js` a ogni pubblicazione.

## Regole della verifica
Due soli esiti. Verde solo se tutto torna, altrimenti rosso con il motivo.
1. Farmaco non riconosciuto: rosso ("non posso confermare").
2. Il principio attivo richiede la ricetta o è a uso ospedaliero: rosso.
3. Non richiede la ricetta ma il venditore manca o non è nell'elenco autorizzato: rosso.
4. Non richiede la ricetta e il venditore è nell'elenco autorizzato: verde.

## Limiti dichiarati
- L'elenco dei venditori autorizzati contiene solo 20 venditori presi dall'elenco del Ministero della Salute: un sito che non c'è risulta "non nel nostro elenco", non "non autorizzato". In produzione va usato l'elenco completo.
- L'elenco dei principi attivi è ridotto (19), estratto dagli Open Data AIFA. L'app non distingue i dosaggi: per i principi "misti" rimanda al farmacista.
- La sintesi dei foglietti (paracetamolo, atorvastatina) non è stata controllata da un farmacista.
- Non fa diagnosi e non dà consigli medici. Rimanda sempre a medico, farmacista e 112.
- Solo nomi di principi attivi, nessun marchio.

## Licenza
Non commerciale: CC BY-NC 4.0 (aggiungere il file LICENSE).
