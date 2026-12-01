# VeriMed: istruzioni per Claude Code

Leggi tutto questo file prima di toccare il codice. Contiene il contesto, i vincoli che non si discutono e l'elenco ordinato del lavoro da fare.

## 1. Cos'è

Il nome dell'app è **VeriMed** (con la i, da "verifica"). La funzione principale è la verifica, con due soli esiti: rosso o verde.

Una progressive web app statica. Chi sta per comprare un farmaco online incolla l'annuncio (o scrive il nome del farmaco) e riceve un esito rosso o verde, con il perché e cosa fare.

- **Contesto:** hackathon Beautiful Hack, 1 dicembre 2026, MAXXI Roma. Challenge "Cure più veloci e sicure: accelerare l'accesso alle nuove cure e assicurare l'acquisto di farmaci da canali sicuri, non illegali".
- **Scadenza:** consegna alle 16:00 di oggi. Obiettivo interno: app pubblica e stabile entro le 14:00, poi solo rifinitura, video e pitch.
- **Utente principale:** Giorgio, 68 anni, prende farmaci ogni giorno, usa il telefono per i messaggi e poco altro, non legge testi lunghi. Se una schermata funziona per lui, va bene per tutti.
- **Altri utenti:** Sara (27, compra tutto online), Lucia (45, gestisce i farmaci dei genitori), il farmacista al banco che vuole uno strumento da mostrare al cliente.

## 2. Vincoli del regolamento (violarli significa squalifica)

1. **Non commerciale e open source.** Nessun modello di business, nessuna vendita, nessun link di affiliazione, nessuna pubblicità. Licenze (vedi `LICENSE.md`): codice sorgente PolyForm Noncommercial 1.0.0; documentazione, testi, grafiche, video e altri materiali CC BY-NC 4.0.
2. **Nessun marchio.** Solo nomi dei principi attivi (INN). Mai nomi commerciali di farmaci, mai nomi di aziende farmaceutiche, farmacie o siti reali. Unica eccezione, decisa dal team il 1 dicembre: l'elenco ufficiale dei venditori online autorizzati del Ministero della Salute in `farmacie.js` (vedi 5 ter), mostrato in modo neutro, in ordine di distanza, senza promozione. Seconda eccezione, decisa il 1 dicembre: `nomi.js` contiene i nomi commerciali dall'anagrafica AIFA, solo per RICONOSCERE quello che scrive l'utente. L'app non mostra, non suggerisce e non completa mai un nome commerciale o un farmaco: risponde sempre con il principio attivo.
3. **Non diagnostica.** L'app non interpreta sintomi, non consiglia farmaci, non dice se un farmaco è adatto a qualcuno.
4. **Accanto a medico e farmacista.** Ogni schermata rimanda a medico, farmacista del SSN e, per le emergenze, al 112. Il piè di pagina con questi contatti non si toglie.
5. **Nessun dato reale.** Nessun dato sanitario. Annunci e siti di esempio sono inventati e usano solo domini `*-esempio.it`. Non accusare mai siti reali.

Se una richiesta dell'utente porta a violare uno di questi punti, fermati e dillo.

## 3. Vincoli tecnici

- **Nessun backend, nessun framework, nessun passo di build.** HTML, CSS e JavaScript semplici. Deve funzionare aprendo la cartella con un server statico.
- **Nessuna dipendenza esterna** a runtime: niente CDN, niente font remoti. Deve funzionare senza rete dopo la prima visita.
- **Nessun dato lascia il telefono.** Niente analytics, niente chiamate di rete con il testo incollato. È un argomento del pitch.
- **Nessun modello linguistico.** Le regole sono deterministiche e leggibili. Non chiamarle "AI" in nessun testo.
- **Testi in italiano**, frasi corte, parole comuni, niente gergo regolatorio nelle schermate. Voce (decisa dal team il 1 dicembre): l'app parla in prima persona singolare ("Non riconosco", "ti dico", "nel mio elenco") e dà del tu. Per l'utente si dice sempre "farmaco", mai "medicinale" (resta solo nei documenti ufficiali, per esempio il testo della segnalazione ad AIFA).
- **JavaScript compatibile** con browser mobili comuni: niente sintassi sperimentale. `app.js` e `regole.js` usano `var` e funzioni classiche; mantieni lo stile del file che modifichi.

## 4. File

| File | Contenuto |
|---|---|
| `index.html` | Pagina unica con quattro sezioni: `#controlla`, `#palestra`, `#integratori`, `#aiuto` |
| `style.css` | Stile. Testo grande, pulsanti alti almeno 54px, contrasto alto |
| `dati.js` | Database locale: principi attivi, whitelist simulata, annunci della palestra |
| `nomi.js` | Nomi commerciali -> principio attivo, generato da `tools/nomi_commerciali.py`. Solo per riconoscere l'input, mai mostrato |
| `farmacie.js` | Venditori online autorizzati (estratto dall'elenco del Ministero), con coordinate, per "Trova farmacia" |
| `regole.js` | Regole del semaforo, senza interfaccia. Usato dal browser e dai test |
| `app.js` | Interfaccia: navigazione, semaforo, segnalazione, palestra, registrazione del service worker |
| `sw.js` | Service worker, prima la rete poi la copia salvata |
| `manifest.webmanifest`, `icon-*.png` | Installazione come app |
| `test/regole.test.js` | Test delle regole, si esegue con Node |
| `tools/converti_aifa.py` | Converte il CSV dell'anagrafica AIFA nei principi attivi per `dati.js` |
| `tools/principi_scelti.txt` | I principi attivi da estrarre, uno per riga |
| `.claude/skills/verimed/` | Skill di Claude Code: `verimed.cjs` usa gli stessi file dell'app per verificare sito o farmaco e cercare farmacie da riga di comando. Se cambi le regole o i testi, la skill si aggiorna da sola |
| `.claude/agents/copywriter-it.md` | Agente che rivede i testi italiani |
| `mcp/verimed-mcp.cjs` | Server MCP locale (stdio, senza dipendenze) con gli stessi file dell'app |
| `tools/pacchetto_skill.py` | Crea `dist/verimed-skill.zip` per la chat di Claude Desktop |

## 5. Regole della verifica (in `regole.js`)

**Due soli esiti: rosso o verde. Il giallo non esiste** (deciso dal team il 1 dicembre alle 11:47). Verde solo se tutto torna; in ogni altro caso rosso, con il motivo. Si applicano in quest'ordine:

1. Nessun principio attivo riconosciuto: **rosso**, `motivo: "sconosciuto"`. Il testo dice "non posso confermare", mai "illegale".
2. Il principio attivo ha `ricetta: true`: **rosso**, `motivo: "ricetta"`, qualunque sia il sito.
3. `ricetta: false` e dominio assente o non in whitelist: **rosso**, `motivo: "venditore"`.
4. `ricetta: false` e dominio in whitelist: **verde**, `motivo: "ok"`.

Il rosso ha quindi tre significati diversi: il titolo e il perché devono sempre farlo capire. Non scrivere mai che una vendita è illegale nei casi 1 e 3 senza che sia vero: nel caso 1 non lo sappiamo.

Il pulsante di segnalazione compare solo con `motivo: "ricetta"`, l'unico caso certo. Nella scheda "Il farmaco" non compare: non c'è un annuncio da segnalare.

**Due schede nella verifica (deciso dal team il 1 dicembre): "Il sito" e "Il farmaco".** Niente più campo unico per l'annuncio.
- `valutaSito(sito)`: accetta anche il link completo dell'annuncio. Se nel percorso del link c'è un farmaco riconosciuto, valgono le regole 1-4 qui sopra (`valuta`), quindi la ricetta prima del sito (test 18). Altrimenti: in whitelist verde "Venditore autorizzato" (con nome e comune se è in `farmacie.js`); fuori elenco rosso "Sito non nel mio elenco", mai "non autorizzato"; senza dominio rosso "Manca il sito del venditore". Test 17.
- `valutaFarmaco(testo)`: sconosciuto rosso; `ricetta: true` rosso "Non si compra online"; altrimenti verde "Si può comprare online", `motivo: "online"`, solo da farmacie autorizzate, con rimando a "Trova una farmacia" (pulsante primario). Integratore neutro. Test 16.
- `valuta(testo, sito)` resta per la palestra e per "Info sul medicinale".

Nei testi delle regole `*parola*` diventa grassetto (`app.js`, senza `innerHTML`).

**Eccezione, gli integratori.** Se il testo parla di un integratore e non contiene principi attivi noti, l'esito è `colore: "neutro"`, `motivo: "integratore"`: non è un verdetto, perché un integratore non è un farmaco e VeriMed verifica solo i farmaci. Se invece un "integratore" dichiara un principio attivo con ricetta, vale la regola 2: rosso. Il team ha chiesto solo rosso e verde per i farmaci: se chiede di togliere anche il neutro, sostituiscilo con il rosso "sconosciuto" e aggiorna i test 9 e 10.

Il dominio si legge dal campo "sito" o, se vuoto, dal testo dell'annuncio. Il confronto ignora maiuscole, accenti e `www.`.

Ogni risultato ha: `colore`, `motivo`, `titolo`, `perche`, `fare`, più `principio` e `dominio` quando disponibili.

## 5 bis. Dati: database locale, nessuna API

Le API pubbliche trovate dal team non sono utilizzabili da privati. Su indicazione dei tutor, tutti i dati stanno in un database locale dentro `dati.js`. Non aggiungere chiamate di rete per recuperare dati.

Schema attuale e campi previsti:

```js
principi: [{
  nome: "atorvastatina",      // INN, minuscolo, obbligatorio
  ricetta: true,               // true = serve la ricetta o uso ospedaliero, obbligatorio
  uso: "colesterolo",          // poche parole, linguaggio comune
  misto: true,                 // facoltativo: alcune confezioni richiedono la ricetta, altre no
  scheda: "https://...",       // facoltativo: link al foglio illustrativo ufficiale (LINK_FI di AIFA, PDF di una confezione equivalente)
  sintesi: { fonte, serve, attenzione, medico, conservare }  // facoltativo: foglietto in parole semplici, vedi 8 bis
}],
whitelist: ["farmacia-verde-esempio.it"],   // solo domini *-esempio.it
annunci: [{ testo: "...", legale: false, perche: "..." }]
```

Importazione dagli Open Data AIFA (deciso dal team il 1 dicembre alle 11:39, solo per la demo):

1. Il team scarica a mano `confezioni_fornitura.csv` da https://www.aifa.gov.it/it/liste-dei-farmaci, sezione "Anagrafica dei farmaci". Il file non è stato ancora visto da nessuno: nomi delle colonne e valori sono da scoprire.
2. `python3 tools/converti_aifa.py confezioni_fornitura.csv` cerca le colonne del principio attivo e della fornitura, stampa un riepilogo per ogni nome in `tools/principi_scelti.txt` e scrive `tools/principi.json`. Se non trova le colonne, stampa l'intestazione: rilancia con `--col-principio` e `--col-fornitura`.
3. Fai controllare il riepilogo a una persona del team prima di copiare i dati in `dati.js`. Aggiungi a mano il campo `uso`.
4. Solo dopo l'importazione, aggiungi nel piè di pagina di `index.html`: "Dati sui medicinali: Open Data AIFA, licenza CC BY 4.0".
5. Non committare il CSV: contiene nomi commerciali e aziende. Aggiungilo a `.gitignore`.

Un principio attivo con confezioni sia con ricetta sia senza (per esempio per dosaggi diversi) è "misto": `ricetta: false, misto: true`. Un misto dà verde solo dal venditore in elenco, con l'avviso di chiedere conferma al farmacista; altrimenti rosso per il venditore. L'app non distingue i dosaggi.

Regole per i dati:
- Ogni principio attivo aggiunto deve avere `ricetta` confermato dal team su fonte AIFA.
- Il campo `scheda` si mostra solo se presente e solo se inizia con `https://`.
- Se il team fornisce un file JSON esportato da un'altra fonte, convertilo in questo schema invece di cambiare le regole.
- Niente dati su persone, nessun dato sanitario individuale.

## 5 ter. Farmacie autorizzate (deciso dal team il 1 dicembre)

- Fonte: elenco ufficiale dei venditori online autorizzati del Ministero della Salute, https://www.salute.gov.it/LogoCommercioElettronico/CercaSitoEComm. Il team ha fornito `farmacie_database.json` (20 venditori del Lazio e del Piemonte). Il 1 dicembre si sono aggiunte 10 farmacie di Lombardia, Toscana e Campania, prese a mano dalla ricerca ufficiale (prima pagina dei risultati, filtro Farmacia), scartando quelle con nomi di persone nel nome dell'esercizio, sottodomini o sito non raggiungibile. Coordinate da Nominatim: Lavorini, Mascia, Maggiore e Savorani solo al livello della via.
- Il file originale contiene partita IVA e nomi di persone: resta in locale, escluso da git. In `farmacie.js` vanno solo nome dell'esercizio, tipo (farmacia o parafarmacia), indirizzo, comune, provincia, sito, coordinate. Il test 11 lo controlla.
- Coordinate ricavate una volta sola dagli indirizzi con Nominatim (OpenStreetMap). Nel file del team "via di Torrevicchia" è un refuso per via di Torrevecchia. Da controllare a campione.
- I siti di questo elenco valgono come venditori autorizzati nella verifica (deciso dal team il 1 dicembre): `regole.js` li aggiunge alla whitelist simulata di `dati.js`, che resta solo per gli annunci inventati della palestra. Test 12.
- L'elenco è parziale (30 venditori): per un sito che non c'è, il testo dice "non è nel mio elenco", mai "non è autorizzato".

## 6. Comandi

```bash
python3 -m http.server 8000     # avvio in locale, poi http://localhost:8000
node test/regole.test.js        # test delle regole: deve stampare "Tutte le regole passano."
```

Esegui i test dopo ogni modifica a `dati.js` o `regole.js`. Se aggiungi una regola, aggiungi il suo test.

**Pubblicazione:** GitHub Pages dal branch principale, già attivo: https://lucianomurr.github.io/verimed/. Ogni push su `main` aggiorna il sito in 1-2 minuti. **Dopo ogni modifica verificata (test e browser), fai commit e push su `main`** (deciso dal team il 1 dicembre). A ogni pubblicazione aumenta `VERSIONE` in `sw.js`: è quello che fa comparire a chi ha l'app aperta l'avviso "È disponibile una nuova versione". Se aggiungi file, inseriscili nell'elenco `FILE`. Le icone si rigenerano con `python3 tools/icone.py`.

## 7. Stato

**Fatto e verificato con i test:** le quattro regole con i due soli esiti, la coerenza tra palestra e semaforo, il controllo che la whitelist contenga solo domini simulati.

**Scritto ma mai provato in un browser:** tutta l'interfaccia, compresi la scheda del farmaco, il pulsante "Trova una farmacia vicino a te" (geolocalizzazione e link a una mappa aperta), la sezione sugli integratori, l'installazione come app, l'uso senza rete. La prima cosa da fare è aprirla e correggere quello che non funziona.

**Dati:** i 20 principi attivi in `dati.js` vengono dagli Open Data AIFA con `tools/converti_aifa.py`, riepilogo confermato dal team il 1 dicembre. Il campo `uso` è scritto a mano. Tirzepatide aggiunto il 1 dicembre su richiesta del team: 60 confezioni nell'anagrafica AIFA, tutte con ricetta (in parte limitativa, da centri ospedalieri o specialisti), quindi `ricetta: true`; nome commerciale in `nomi.js`. Plozasiran è stato tolto: non è nell'anagrafica AIFA e la lista Cnn non riporta il regime di fornitura.

## 8. Lavoro da fare, in ordine

Fai un punto alla volta. Dopo ognuno, verifica e fermati a riferire.

1. **Prova in browser.** Avvia in locale, percorri le quattro sezioni, prova il pulsante della farmacia con e senza permesso di posizione, controlla la console. Correggi gli errori. Criterio: nessun errore in console, ogni pulsante fa quello che dice.
2. **Prova a larghezza telefono (360px).** Criterio: nessuno scorrimento orizzontale, il risultato del semaforo si vede senza scorrere dopo aver premuto "Controlla".
3. **Controlla le parole.** Il rosso copre tre casi diversi (ricetta, venditore non in elenco, farmaco non riconosciuto). Verifica che titolo e spiegazione li distinguano bene, e che la palestra usi le stesse parole.
4. **Dati.** Importa i principi attivi dagli Open Data AIFA con la procedura della sezione 5 bis. Sostituisci quelli di esempio. Non aggiungerne di tuoi senza una fonte indicata dal team.
5. **Segnalazione.** Chiedi al team quale canale AIFA può usare un cittadino (l'indirizzo noto è una casella PEC). Solo dopo la conferma, mostra l'indirizzo come testo. Non usare `mailto:` come unica via.
6. **Palestra: prima e dopo.** A fine quiz mostra il punteggio e la regola da ricordare (già presente). Se avanza tempo: salva il miglior punteggio in `localStorage`, con `try/catch`.
7. **Pubblicazione e prova di installazione** su un telefono Android e uno iPhone. Criterio: si apre dal link, si aggiunge alla schermata Home, si riapre in modalità aereo.
8. **Solo se tutto il resto è fatto:** lista illustrata per controllare la confezione (codice Data Matrix, sigillo integro, bollino con codice AIC), come quarta sezione statica.

## 8 bis. Funzioni decise dal team e loro stato

| Funzione | Stato |
|---|---|
| Verifica di un annuncio o sito, rosso o verde | Scritta, test superati |
| Farmacia vicina | Scritta: chiede la posizione al telefono, calcola sul telefono le 3 farmacie autorizzate più vicine da `farmacie.js` e per ognuna offre "Portami qui" (link a Google Maps, solo la destinazione). Resta il link a OpenStreetMap per tutte le farmacie. VeriMed non riceve né salva la posizione. Niente mappa incorporata: servirebbero chiave API e script esterni |
| Scheda del farmaco | Scritta: principio attivo, a cosa serve, serve la ricetta, link al foglio illustrativo ufficiale AIFA con la fonte ben visibile |
| Farmaco o integratore | Scritta: sezione fissa, esito neutro nella verifica, un annuncio in palestra. Le definizioni vanno rilette sulle pagine del Ministero della Salute |
| Scheda leggibile del foglietto illustrativo | Solo per i 2 o 3 principi attivi della demo (oggi paracetamolo, atorvastatina e tirzepatide). Bozza preparata da Claude dal foglio illustrativo ufficiale AIFA, punto per punto con il paragrafo di origine (`foglietti/sintesi_bozza.md`). Deciso dal team il 1 dicembre: per la demo va in app senza il controllo di un farmacista, con la dicitura "Sintesi del foglietto in parole semplici" (prima era "Sintesi non ufficiale", cambiata dal team il 1 dicembre); prima di un uso reale serve il controllo di un farmacista. Mai dosi in numeri: rimando al foglietto della propria confezione. Mai nomi commerciali o aziende |
| Foto della confezione | Rinviata, solo nel pitch come sviluppo futuro |
| Area privata, login, allergie | Rinviati: dati sanitari e regola "non diagnostica" |

Descrizione inviata al programma dell'hackathon: verifica dell'attendibilità di un sito di vendita, ricerca di una farmacia autorizzata, informazioni comprensibili sul medicinale. Queste tre cose devono funzionare in demo.

## 9. Accessibilità (è un criterio della giuria)

- Il colore non è mai l'unico segnale: ogni esito ha icona, parola e spiegazione.
- Tutti i campi hanno una `label`. Gli errori sono testo accanto al campo, non `alert()`.
- Tutto si usa da tastiera, con il fuoco visibile.
- Il risultato è in una regione `aria-live`.
- Dimensione minima del testo: quella attuale. Non ridurla.
- Barra di accessibilità in testata: testo A− A A+ (100-150%, mai sotto il 100%), alto contrasto bianco/nero, "Più leggibile" (spaziatura), "Leggi ad alta voce" con la sintesi vocale del dispositivo, preferendo le voci locali. Legge solo i testi dell'app, mai i campi compilati dall'utente. Preferenze salvate in `localStorage`. Al 150% a 360px non deve comparire lo scorrimento orizzontale.
- Una cosa per schermata. Niente menu nascosti, niente finestre modali.
- Gli avvisi (nuova versione, invito a installare l'app) sono note in basso non modali: non bloccano la pagina e si chiudono. L'invito a installare compare solo se l'app non è installata e, se chiuso, torna dopo 7 giorni.

## 10. Cosa non fare

- Non aggiungere React, Vue, Tailwind, bundler o TypeScript.
- Non aggiungere login, account, database o chiamate a servizi esterni.
- Non aggiungere l'analisi di immagini, foto o screenshot: la foto della confezione è rinviata (serve un server, e sulla confezione c'è un marchio).
- Non riscrivere file che funzionano per "migliorarne lo stile".
- Non inventare statistiche, indirizzi, norme o regimi di fornitura. Se un dato manca, chiedilo.
- Non scrivere testi che promettono sicurezza ("sito sicuro", "farmaco garantito"). Il verde significa solo "vendita consentita secondo le nostre due regole".

## 11. Limiti da dichiarare, anche nel README e nel pitch

- L'elenco dei venditori autorizzati contiene solo 30 venditori presi dall'elenco ufficiale del Ministero della Salute. In produzione si userebbe l'elenco completo.
- L'elenco dei principi attivi è piccolo (20), estratto dagli Open Data AIFA. In produzione si userebbe l'anagrafica completa.
- Le regole sulla vendita online vanno rilette sulla pagina del Ministero della Salute e sul D.Lgs. 17/2014: durante la preparazione non è stato possibile leggerle direttamente.

## 12. Numeri per i testi e il pitch

Usa solo questi, con la fonte. Non arrotondare in modo diverso.

- 69% degli utenti internet intervistati in Italia ha comprato farmaci online. Il campione era di persone che già conoscevano l'acquisto online: non scrivere "il 69% degli italiani".
- 85% ha visto almeno un annuncio di farmaci online.
- Solo il 43% degli annunci illeciti viene riconosciuto in Italia.
- 73% sa che online si possono vendere solo i farmaci senza ricetta.
- Le persone anziane riconoscono peggio gli annunci illegali; i più giovani si fidano meno di medico e farmacista.
- In Italia online si comprano soprattutto antinfluenzali, poi farmaci per dolore cronico e colesterolo.

Fonte: AIFA, progetto CAPSULE (Transcrime, Università Cattolica), rilevazione gennaio 2024, pubblicato il 3 luglio 2024.
https://www.aifa.gov.it/-/farmaci-contraffatti-sei-annunci-online-illeciti-su-dieci-non-vengono-riconosciuti

Altre fonti utili:
- AIFA, contrasto al crimine farmaceutico: https://www.aifa.gov.it/it/web/guest/contrasto-al-crimine-farmaceutico
- Ministero della Salute, vendita online di medicinali senza ricetta: https://www.salute.gov.it/new/it/tema/farmacie/autorizzazione-alla-vendita-line/
- D.Lgs. 19 febbraio 2014, n. 17: https://www.gazzettaufficiale.it/eli/id/2014/03/07/14G00027/sg

## 13. Come lavorare con il team

- Il tempo è poco: proponi sempre la soluzione più semplice che funziona.
- Prima di una modifica che tocca più di un file, di' in una riga cosa farai.
- Se qualcosa non è verificabile (per esempio l'installazione su iPhone), dillo invece di darlo per fatto.
- I messaggi di commit in italiano, una riga, al presente.
- **README sempre allineato:** ogni modifica a funzioni, regole, dati, file o modo d'uso aggiorna nello stesso commit anche `README.md` (cosa fa, regole, file, limiti, architettura). Se cambiano dati o regole, rigenera anche lo zip della skill con `python3 tools/pacchetto_skill.py` (non va in git).
- **Revisione dei testi:** dopo ogni modifica ai testi visibili o al README, fai girare l'agente `copywriter-it` (`.claude/agents/copywriter-it.md`): controlla grammatica, struttura, coerenza dei termini e i vincoli della sezione 2. Restituisce correzioni puntuali, che applichi tu.
