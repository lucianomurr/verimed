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

## Architettura

```mermaid
flowchart LR
  subgraph Fonti["Fonti ufficiali (una tantum, fuori dall'app)"]
    AIFA["Open Data AIFA<br/>confezioni_fornitura.csv"]
    MIN["Ministero della Salute<br/>venditori online autorizzati"]
    OSM["Nominatim / OpenStreetMap<br/>coordinate degli indirizzi"]
  end

  subgraph Strumenti["tools/ (Python)"]
    CONV["converti_aifa.py"]
    NOMI["nomi_commerciali.py"]
  end

  AIFA --> CONV --> DATI["dati.js<br/>principi attivi, ricetta, foglietti"]
  AIFA --> NOMI --> NOMIJS["nomi.js<br/>nome commerciale → principio<br/>(solo per riconoscere)"]
  MIN --> FARM["farmacie.js<br/>venditori + coordinate"]
  OSM --> FARM

  subgraph Telefono["Sul telefono (GitHub Pages + service worker)"]
    DATI --> REG["regole.js<br/>valuta · valutaFarmaco · valutaSito"]
    NOMIJS --> REG
    FARM --> REG
    REG --> APP["app.js<br/>schermate, esito, farmacie vicine,<br/>accessibilità, lettura vocale"]
    FARM --> APP
    APP --> UI["index.html + style.css"]
    SW["sw.js<br/>cache offline, avviso nuova versione"] -.-> UI
  end

  UTENTE(["Utente"]) -- "annuncio, farmaco o sito<br/>(non lascia il telefono)" --> UI
  GPS(["Posizione del telefono"]) -. "solo calcolo locale" .-> APP
  APP -. "Portami qui: solo la destinazione" .-> GMAPS["Google Maps"]
  TEST["test/regole.test.js (Node)"] -.-> REG
```

Flusso di una verifica: l'utente scrive il testo, `regole.js` riconosce il principio attivo (anche dal nome commerciale, che non viene mai mostrato), legge il dominio e lo confronta con l'elenco dei venditori, poi restituisce `colore`, `motivo`, `titolo`, `perche`, `fare`. `app.js` mostra l'esito in una regione `aria-live` e, se c'è, la scheda del farmaco.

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
- `tools/`: conversione dati AIFA, nomi commerciali, generazione icone.
- `test/regole.test.js`: test delle regole.
- `CLAUDE.md`, `PRODUCT.md`, `DESIGN.md`: vincoli, prodotto e sistema visivo.

## Limiti dichiarati
- L'elenco dei venditori autorizzati contiene solo 30 venditori presi dall'elenco del Ministero della Salute: un sito che non c'è risulta "non nel mio elenco", non "non autorizzato". In produzione va usato l'elenco completo.
- L'elenco dei principi attivi è ridotto (20), estratto dagli Open Data AIFA. L'app non distingue i dosaggi: per i principi "misti" rimanda al farmacista.
- La sintesi dei foglietti (paracetamolo, atorvastatina, tirzepatide) non è stata controllata da un farmacista.
- Non fa diagnosi e non dà consigli medici. Rimanda sempre a medico, farmacista e 112.
- Solo nomi di principi attivi, nessun marchio.

## Usare VeriMed da Claude Code
Il progetto contiene una skill di Claude Code in `.claude/skills/verimed/`. Aprendo la cartella con Claude Code basta chiedere, per esempio, "posso comprare il paracetamolo online?" o "questo link è di un venditore autorizzato?". Claude usa lo script, che applica le stesse regole e gli stessi dati dell'app, senza chiamate di rete. Si può usare anche da terminale:

```bash
node .claude/skills/verimed/verimed.cjs sito "https://www.super-offerte-esempio.it/ibuprofene-400"
node .claude/skills/verimed/verimed.cjs farmaco "paracetamolo"
node .claude/skills/verimed/verimed.cjs farmacie "napoli"
node .claude/skills/verimed/verimed.cjs vicine 41.9 12.5
```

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
