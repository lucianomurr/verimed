---
name: verimed
description: Usa VeriMed per dire se la vendita online di un farmaco è consentita in Italia. Controlla un sito o il link di un annuncio (è nell'elenco dei venditori autorizzati del Ministero della Salute? il farmaco nel link richiede la ricetta?), controlla un farmaco o principio attivo (si può comprare online o serve la ricetta?), trova farmacie autorizzate alla vendita online per comune, regione o vicino a coordinate, e mostra le informazioni sul farmaco con il link al foglietto ufficiale AIFA. Usala quando l'utente chiede "posso comprare X online?", "questo sito è autorizzato?", "serve la ricetta per X?", incolla il link di un annuncio di farmaci, o cerca una farmacia online autorizzata.
---

# VeriMed

VeriMed applica regole fisse e leggibili ai dati ufficiali (Open Data AIFA, elenco dei venditori online autorizzati del Ministero della Salute). Lo script usa gli stessi file dell'app (`dati.js`, `farmacie.js`, `nomi.js`, `regole.js`) e non fa chiamate di rete.

## Comandi

Esegui dalla radice del progetto (lo script trova da solo i file dell'app):

```bash
node .claude/skills/verimed/verimed.cjs sito "<indirizzo o link completo dell'annuncio>"
node .claude/skills/verimed/verimed.cjs farmaco "<nome del farmaco o principio attivo>"
node .claude/skills/verimed/verimed.cjs farmacie "<comune, regione, nome o sito>"
node .claude/skills/verimed/verimed.cjs vicine <latitudine> <longitudine>
node .claude/skills/verimed/verimed.cjs principi
```

Aggiungi `--json` per l'uscita completa (compresa la sintesi del foglietto, quando c'è).

Quale usare:
- L'utente dà un sito o un link: `sito`. Se nel link c'è il nome di un farmaco, lo controlla insieme al venditore (la ricetta viene prima del sito).
- L'utente dà solo il nome di un farmaco: `farmaco`. Se l'esito è verde, proponi `farmacie` o `vicine` per trovare dove comprarlo.
- L'utente chiede a cosa serve un farmaco: `farmaco ... --json` e leggi `scheda` (uso, ricetta, link al foglietto ufficiale, sintesi).

## Come riportare l'esito

- Riporta esito, titolo, perché e cosa fare **come li dà lo script**. Non cambiare il colore e non aggiungere conclusioni tue.
- Rosso ha tre significati diversi: farmaco con ricetta (certo), venditore non nell'elenco (l'elenco della demo è parziale: 30 venditori), farmaco non riconosciuto (non posso confermare). Non dire "illegale" o "non autorizzato" nei due casi incerti.
- Verde significa solo "vendita consentita secondo le regole di VeriMed". Mai "sito sicuro" o "farmaco garantito".
- **Nomi commerciali:** lo script riconosce il nome commerciale scritto dall'utente ma risponde con il principio attivo. Nella risposta usa solo il principio attivo; non nominare marchi né aziende farmaceutiche, nemmeno ripetendo quello dell'utente.
- **Non diagnostica:** non dire se un farmaco è adatto a qualcuno, non consigliare farmaci, non dare dosi. Rimanda sempre a medico e farmacista; per un'emergenza, al 112.
- Le distanze di `vicine` sono in linea d'aria. Le coordinate della persona non vanno salvate né riportate altrove.
- Elenchi della demo: 20 principi attivi e 30 venditori autorizzati. Se un farmaco o un sito non c'è, dillo, e indica la ricerca ufficiale del Ministero: https://www.salute.gov.it/LogoCommercioElettronico/CercaSitoEComm

## Esempi

- "Posso comprare il paracetamolo online?" → `farmaco "paracetamolo"`: verde, solo da farmacie autorizzate; alcune confezioni richiedono la ricetta, chiedi al farmacista.
- "https://www.super-offerte-esempio.it/ibuprofene-400 è affidabile?" → `sito "..."`: rosso, il sito non è nell'elenco dei venditori autorizzati.
- "Farmacie online autorizzate a Napoli?" → `farmacie "napoli"`.
