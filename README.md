# VeriMed

**Verifica, informa, orienta.** Prima di comprare un farmaco online, incolli l'annuncio (o scrivi il farmaco, o il sito) e vedi rosso o verde, perché, e cosa fare.

**Prova l'app: https://lucianomurr.github.io/verimed/**

Prototipo per Beautiful Hack (MAXXI, Roma, 1 dicembre 2026), challenge "Cure più veloci e sicure". Progressive web app statica: nessun server, nessuna registrazione, nessun dato lascia il telefono.

## Cosa fa
- **Verifica:** il sito (anche incollando il link completo dell'annuncio: è nell'elenco dei venditori autorizzati? il farmaco nel link richiede la ricetta?) oppure il farmaco (si compra online o serve la ricetta?).
- **Trova una farmacia:** le farmacie e parafarmacie autorizzate alla vendita online più vicine, con "Portami qui" su Google Maps. La distanza si calcola sul telefono.
- **Info sul farmaco:** a cosa serve, se serve la ricetta, link al foglietto ufficiale AIFA e, per paracetamolo, atorvastatina e tirzepatide, il foglietto in parole semplici.
- **Allenati:** riconoscere gli annunci illeciti. **Farmaco o integratore?** e **Non lo trovi?**: pagine informative.
- **Accessibilità:** testo fino al 150%, alto contrasto, modalità "Più leggibile", lettura ad alta voce, uso da tastiera, nessuna finestra modale.

## Stack
| Parte | Scelta | Perché |
|---|---|---|
| Interfaccia | HTML, CSS e JavaScript semplici (ES5: `var`, funzioni classiche) | Nessun framework, nessun passo di build: si apre con un server statico e gira sui telefoni meno recenti |
| Regole | `regole.js`, deterministico | Leggibile e testabile; nessun modello linguistico |
| Dati | File JavaScript locali (`dati.js`, `farmacie.js`, `nomi.js`) | Le API pubbliche non sono utilizzabili da privati; nessuna chiamata di rete con il testo dell'utente |
| Offline e installazione | Service worker (prima la rete, poi la copia salvata) + Web App Manifest | Installabile su Android e iPhone, funziona senza rete dopo la prima visita |
| Icone | SVG disegnati a mano; PNG generati da `tools/icone.py` (Python puro) | Nessuna libreria esterna, nessun font remoto |
| Strumenti dati | Python 3 (`tools/converti_aifa.py`, `tools/nomi_commerciali.py`) | Conversione una tantum degli Open Data AIFA |
| Test | Node.js, `assert` integrato | Nessuna dipendenza |
| Pubblicazione | GitHub Pages dal branch `main` | Ogni push aggiorna il sito in 1-2 minuti |
| Assistenti | Skill di Claude Code e server MCP locale in Node, senza dipendenze | Le stesse regole e gli stessi dati dell'app, usabili da Claude Code e Claude Desktop |

## Architettura attuale

Tutto è statico: nessun server, nessun database online, nessun dato dell'utente in rete. I dati ufficiali vengono convertiti una volta sola con gli script in `tools/` e finiscono in file JavaScript che il telefono scarica con l'app.

```mermaid
flowchart LR
  subgraph Fonti["Fonti ufficiali (scaricate a mano, una tantum)"]
    AIFA["Open Data AIFA<br/>confezioni_fornitura.csv"]
    FI["AIFA, banca dati farmaci<br/>foglietti illustrativi (PDF)"]
    MIN["Ministero della Salute<br/>ricerca venditori online autorizzati"]
    OSM["Nominatim / OpenStreetMap<br/>coordinate degli indirizzi"]
  end

  subgraph Strumenti["tools/ (Python, sul computer del team)"]
    CONV["converti_aifa.py"]
    NOMI["nomi_commerciali.py"]
    PACK["pacchetto_skill.py"]
  end

  AIFA --> CONV --> DATI["dati.js<br/>principi attivi, ricetta,<br/>link e sintesi dei foglietti"]
  FI -. "sintesi scritta a mano" .-> DATI
  AIFA --> NOMI --> NOMIJS["nomi.js<br/>nome commerciale → principio<br/>(solo per riconoscere)"]
  MIN --> FARM["farmacie.js<br/>venditori + coordinate"]
  OSM --> FARM

  subgraph Telefono["Sul telefono (GitHub Pages + service worker)"]
    REG["regole.js<br/>valuta · valutaFarmaco · valutaSito"]
    APP["app.js<br/>schermate, esito, farmacie vicine,<br/>accessibilità, lettura vocale"]
    UI["index.html + style.css"]
    SW["sw.js<br/>uso senza rete, avviso nuova versione"]
    REG --> APP --> UI
    SW -.-> UI
  end
  DATI --> REG
  NOMIJS --> REG
  FARM --> REG
  FARM --> APP

  subgraph Assistenti["Con Claude (sul computer)"]
    SKILL[".claude/skills/verimed<br/>skill di Claude Code"]
    MCP["mcp/verimed-mcp.cjs<br/>server MCP locale"]
    ZIP["dist/verimed-skill.zip<br/>skill per Claude Desktop"]
  end
  REG --> SKILL
  REG --> MCP
  PACK --> ZIP

  UTENTE(["Utente"]) -- "sito, link o farmaco<br/>(non lascia il telefono)" --> UI
  GPS(["Posizione del telefono"]) -. "solo calcolo locale" .-> APP
  APP -. "Portami qui: solo la destinazione" .-> GMAPS["Google Maps"]
  TEST["test/regole.test.js (Node)"] -.-> REG
```

Flusso di una verifica: `regole.js` riconosce il principio attivo (anche dal nome commerciale, che non viene mai mostrato), legge il dominio dal sito o dal link e lo confronta con l'elenco dei venditori, poi restituisce `colore`, `motivo`, `titolo`, `perche`, `fare`. `app.js` mostra l'esito in una regione `aria-live` e, se c'è, la scheda del farmaco. La skill e il server MCP caricano gli stessi file: un solo insieme di regole per l'app e per gli assistenti.

## Architettura futura (to-be)

**Proposta, non realizzata.** Come passare dalla demo (30 venditori, 20 principi attivi, dati copiati a mano) all'elenco completo, aggiornato in automatico. Due principi non cambiano:

- **I dati viaggiano in un solo verso:** dal server al telefono. Il telefono scarica pacchetti di dati pubblici e firmati; il testo che l'utente scrive e la sua posizione non salgono mai.
- **Regole deterministiche e leggibili**, controllate dai test, e una persona del team che approva ogni aggiornamento prima della pubblicazione. Le sintesi dei foglietti passano sempre da un farmacista.

Rispetto a oggi, l'app scaricherebbe i dati da file statici versionati invece di averli dentro il codice: è un cambio di regola (`CLAUDE.md` sezioni 3 e 5 bis: "nessun backend" e "nessuna chiamata di rete per i dati") che va deciso dal team.

```mermaid
flowchart TB
  subgraph Fonti["Fonti ufficiali"]
    S1["Open Data AIFA<br/>anagrafica confezioni, regime di fornitura,<br/>classi A e H, equivalenti, farmaci carenti"]
    S2["AIFA, banca dati farmaci<br/>foglietti illustrativi e schede tecniche (RCP)"]
    S3["AIFA e Gazzetta Ufficiale<br/>determine sui farmaci nuovi"]
    S4["Ministero della Salute<br/>elenco dei venditori online autorizzati<br/>(dataset aperto o API da concordare)"]
    S5["Ministero della Salute, dati aperti<br/>anagrafe delle farmacie"]
    S6["OpenStreetMap<br/>geocodifica con Nominatim in casa"]
  end

  subgraph Pipeline["Server batch: aggiornamento del database"]
    P0["Pianificatore<br/>controllo giornaliero delle fonti"]
    P1["Acquisizione<br/>scarica, calcola l'impronta,<br/>archivia l'originale"]
    P2["Validazione<br/>colonne, formati, conteggi,<br/>variazioni anomale bloccano"]
    P3["Trasformazione<br/>converti_aifa, nomi commerciali,<br/>geocodifica solo indirizzi nuovi"]
    P4["Confronto con la versione precedente<br/>rapporto delle differenze"]
    P5{"Revisione umana<br/>team; farmacista per le sintesi"}
    P6["Costruzione dei pacchetti<br/>JSON per regione + manifesto<br/>con versione, data e firma"]
    P0 --> P1 --> P2 --> P3 --> P4 --> P5
    P5 -- "approvato" --> P6
    P5 -- "respinto" --> P1
  end

  subgraph Infra["Infrastruttura (in UE)"]
    OBJ[("Archivio a oggetti versionato<br/>originali + pacchetti pubblicati")]
    DB[("Database di lavoro<br/>PostgreSQL + PostGIS,<br/>solo per la pipeline")]
    CDN["Hosting statico + CDN<br/>app e pacchetti di dati"]
    MON["Monitoraggio e allarmi<br/>job falliti, fonte cambiata,<br/>dati troppo vecchi"]
    CI["Repository + CI<br/>test delle regole, accessibilità,<br/>revisione dei testi"]
  end

  subgraph Utenti["Chi usa i dati"]
    PWA["App VeriMed sul telefono<br/>scarica solo la sua regione,<br/>funziona senza rete"]
    API["API pubblica in sola lettura<br/>stesse regole, nessun dato personale"]
    AI["Assistenti (server MCP, skill)<br/>farmacisti, siti istituzionali"]
  end

  S1 & S2 & S3 & S4 & S5 & S6 --> P1
  P1 --> OBJ
  P3 <--> DB
  P6 --> OBJ --> CDN
  CDN --> PWA
  CDN --> API --> AI
  CI --> CDN
  Pipeline -.-> MON
  PWA -. "nessun dato dell'utente" .-x CDN
```

### Ciclo di aggiornamento

Così funzionerebbe il ciclo proposto. Oggi non esiste.

1. **Ogni giorno** il pianificatore controlla se le fonti sono cambiate (data, dimensione, impronta del file). Se non è cambiato nulla, si ferma.
2. **Acquisizione:** scarica il file ufficiale e ne conserva l'originale, con data e impronta, nell'archivio versionato. Così ogni dato pubblicato si può ricondurre alla sua fonte.
3. **Validazione:** controlla nomi delle colonne, formati e conteggi. Una variazione anomala (per esempio metà dei venditori spariti) blocca il ciclo e manda un allarme invece di pubblicare.
4. **Trasformazione:** gli stessi script di oggi (`converti_aifa.py`, `nomi_commerciali.py`) girano sul server. La geocodifica lavora solo sugli indirizzi nuovi o cambiati, con una cache.
5. **Confronto e revisione:** un rapporto mostra cosa cambia (principi attivi nuovi, regime di fornitura cambiato, venditori aggiunti o tolti). Una persona del team approva. Le sintesi dei foglietti nuovi o cambiati vanno in una coda per il farmacista.
6. **Pubblicazione:** pacchetti JSON per regione più un manifesto con versione, data e firma, sull'hosting statico. I test delle regole girano sui dati nuovi prima della pubblicazione.
7. **Sul telefono:** il service worker legge il manifesto, scarica solo i pacchetti cambiati della regione scelta, controlla la firma e li tiene per l'uso senza rete. L'app mostra "dati aggiornati al …" e, se sono troppo vecchi, lo dice.

### Componenti

Componenti proposti, nessuno è ancora realizzato.

| Componente | Ruolo | Note |
|---|---|---|
| Pianificatore e job batch | Eseguono acquisizione, validazione, trasformazione | Contenitori senza stato, avviati a orario |
| Archivio a oggetti versionato | Originali delle fonti e pacchetti pubblicati | Serve a ricostruire ogni versione |
| Database di lavoro (PostgreSQL + PostGIS) | Unisce le fonti, confronta le versioni, calcoli geografici | Mai esposto agli utenti |
| Geocodifica (Nominatim in casa) | Coordinate delle farmacie | Niente limiti d'uso del servizio pubblico |
| Interfaccia di revisione | Rapporto delle differenze, approvazione, coda per il farmacista | Può essere una richiesta di modifica sul repository |
| Hosting statico + CDN | App e pacchetti di dati | Nessun cookie, nessuna analisi del traffico |
| API in sola lettura | Stesse regole per altri servizi e assistenti | Senza registrazione degli input |
| Monitoraggio | Allarmi su job falliti, formato delle fonti cambiato, dati vecchi | I log non contengono dati personali |
| CI | Test delle regole, controlli di accessibilità, revisione dei testi | Blocca la pubblicazione se un test fallisce |

### Cosa serve dalle istituzioni

- Dal **Ministero della Salute**: l'elenco dei venditori online autorizzati come dataset aperto o API. Oggi c'è solo una pagina di ricerca, che blocca lo scaricamento automatico (verificato il 1 dicembre 2026).
- Da **AIFA**: un modo stabile per scaricare l'anagrafica e i foglietti (indirizzi e formati che non cambiano senza preavviso).
- Da un **farmacista**: la revisione delle sintesi dei foglietti prima della pubblicazione.

## Regole della verifica
Due schede, due soli esiti per i farmaci (rosso o verde); "neutro" solo per gli integratori.

**Il sito** (indirizzo o link completo dell'annuncio):
1. Se il link nomina un farmaco che richiede la ricetta: rosso, da qualunque sito.
2. Se il link nomina un farmaco senza ricetta: verde solo se il venditore è nell'elenco dei venditori autorizzati, altrimenti rosso.
3. Senza farmaco nel link: verde se il sito è nell'elenco ("venditore autorizzato"), rosso se non c'è ("non nel mio elenco", mai "non autorizzato").

**Il farmaco:** non riconosciuto rosso ("non posso confermare"); con ricetta rosso ("non si compra online"); senza ricetta verde, solo da farmacie autorizzate, con rimando a "Trova una farmacia".

## Provarla in locale
```bash
python3 -m http.server 8000     # poi http://localhost:8000
node test/regole.test.js        # deve stampare "Tutte le regole passano."
```

## File
- `index.html`, `style.css`, `app.js`: interfaccia, una pagina con più schermate.
- `regole.js`: regole del semaforo, senza interfaccia (browser e test).
- `dati.js`: 20 principi attivi dagli Open Data AIFA, whitelist simulata per la palestra, annunci inventati.
- `farmacie.js`: 30 venditori online autorizzati dall'elenco del Ministero della Salute, con coordinate. Niente partita IVA, niente nomi di persone.
- `nomi.js`: nomi commerciali -> principio attivo. Solo per riconoscere quello che scrive l'utente: l'app risponde sempre con il principio attivo e non suggerisce mai farmaci o marchi.
- `sw.js`, `manifest.webmanifest`, icone: installazione e uso senza rete. Cambia `VERSIONE` in `sw.js` a ogni pubblicazione.
- `tools/`: conversione dati AIFA, nomi commerciali, generazione icone, pacchetto della skill per Claude Desktop.
- `.claude/skills/verimed/`, `mcp/verimed-mcp.cjs`: VeriMed per Claude (skill e server MCP), vedi sotto.
- `.claude/agents/copywriter-it.md`: agente di Claude Code che rivede i testi italiani.
- `test/regole.test.js`: test delle regole.
- `CLAUDE.md`, `PRODUCT.md`, `DESIGN.md`: vincoli, prodotto e sistema visivo.

## Limiti dichiarati
- L'elenco dei venditori autorizzati contiene solo 30 venditori presi dall'elenco del Ministero della Salute: un sito che non c'è risulta "non nel mio elenco", non "non autorizzato". In produzione va usato l'elenco completo.
- L'elenco dei principi attivi è ridotto (20), estratto dagli Open Data AIFA. L'app non distingue i dosaggi: per i principi "misti" rimanda al farmacista.
- La sintesi dei foglietti (paracetamolo, atorvastatina, tirzepatide) non è stata controllata da un farmacista.
- Non fa diagnosi e non dà consigli medici. Rimanda sempre a medico, farmacista e 112.
- Solo nomi di principi attivi, nessun marchio.

## Usare VeriMed con Claude

Tre modi, tutti con le stesse regole e gli stessi dati dell'app e senza chiamate di rete.

**1. Skill di Claude Code** (`.claude/skills/verimed/`). Aprendo la cartella con Claude Code basta chiedere, per esempio, "posso comprare il paracetamolo online?" o "questo link è di un venditore autorizzato?". Lo script si usa anche da terminale:

```bash
node .claude/skills/verimed/verimed.cjs sito "https://www.super-offerte-esempio.it/ibuprofene-400"
node .claude/skills/verimed/verimed.cjs farmaco "paracetamolo"
node .claude/skills/verimed/verimed.cjs farmacie "napoli"
node .claude/skills/verimed/verimed.cjs vicine 41.9 12.5
```

**2. Server MCP locale** (`mcp/verimed-mcp.cjs`, Node, nessuna dipendenza). Offre cinque strumenti: `verifica_sito`, `verifica_farmaco`, `cerca_farmacie`, `farmacie_vicine`, `elenco_principi`. Legge i file dell'app a ogni chiamata, quindi è sempre aggiornato.

- Claude Code:
  ```bash
  claude mcp add verimed -- node /percorso/di/verimed/mcp/verimed-mcp.cjs
  ```
  Aggiungi `--scope user` per averlo in tutti i progetti. Controlla con `claude mcp list` o `/mcp`.
- Claude Desktop: in `~/Library/Application Support/Claude/claude_desktop_config.json`
  ```json
  { "mcpServers": { "verimed": { "command": "/percorso/completo/di/node", "args": ["/percorso/di/verimed/mcp/verimed-mcp.cjs"] } } }
  ```
  Usa il percorso completo di Node (`which node`): Claude Desktop non sempre vede quello del terminale, per esempio con Volta o nvm. Chiudi l'app con Cmd+Q e riaprila; in Impostazioni → Sviluppatore il server deve risultare attivo. I log sono in `~/Library/Logs/Claude/mcp-server-verimed.log`.

**3. Skill per la chat di Claude Desktop** (zip da caricare). Lo zip contiene la skill e una copia dei dati; va rigenerato quando cambiano dati o regole:

```bash
python3 tools/pacchetto_skill.py      # scrive dist/verimed-skill.zip (escluso da git)
```

In Claude Desktop: Impostazioni → Capacità, attiva l'esecuzione del codice, poi Skills → carica lo zip.

## Fonti
| Dato | Fonte | Uso nell'app |
|---|---|---|
| Principi attivi e regime di fornitura (ricetta sì/no) | AIFA, Open Data "Liste dei farmaci", https://www.aifa.gov.it/it/liste-dei-farmaci (licenza CC BY 4.0) | `dati.js`, `nomi.js` |
| Foglietti illustrativi ufficiali (PDF) | AIFA, Banca dati farmaci, https://api.aifa.gov.it | Link nella scheda del farmaco, sintesi in `foglietti/sintesi_bozza.md` |
| Farmacie e parafarmacie autorizzate alla vendita online | Ministero della Salute, ricerca ufficiale dei siti autorizzati, https://www.salute.gov.it/LogoCommercioElettronico/CercaSitoEComm | `farmacie.js`, verifica del sito, "Trova una farmacia" |
| Coordinate degli indirizzi delle farmacie | Nominatim, © OpenStreetMap contributors (ODbL), https://nominatim.openstreetmap.org | `farmacie.js`, calcolate una sola volta |
| Regole sulla vendita online di medicinali | Ministero della Salute, https://www.salute.gov.it/new/it/tema/farmacie/autorizzazione-alla-vendita-line/ ; D.Lgs. 19 febbraio 2014, n. 17, https://www.gazzettaufficiale.it/eli/id/2014/03/07/14G00027/sg | Regole in `regole.js`, da rileggere (vedi Limiti) |
| Numeri per il pitch | AIFA, progetto CAPSULE (Transcrime, Università Cattolica), 2024, https://www.aifa.gov.it/-/farmaci-contraffatti-sei-annunci-online-illeciti-su-dieci-non-vengono-riconosciuti | Solo testi e presentazione |
| Contrasto al crimine farmaceutico e segnalazioni | AIFA, https://www.aifa.gov.it/it/web/guest/contrasto-al-crimine-farmaceutico | Testo della segnalazione |

## Licenza
Progetto non commerciale, dettagli in [LICENSE.md](LICENSE.md):
- **codice sorgente:** [PolyForm Noncommercial License 1.0.0](LICENSES/PolyForm-Noncommercial-1.0.0.md);
- **documentazione, testi, grafiche, video e altri materiali:** [Creative Commons Attribuzione – Non commerciale 4.0 Internazionale (CC BY-NC 4.0)](LICENSES/CC-BY-NC-4.0.txt);
- **dati di terzi** (AIFA, Ministero della Salute, OpenStreetMap): licenza della fonte, vedi [Fonti](#fonti).
