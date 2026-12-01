# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Giorgio, 68 anni** (utente guida): prende farmaci ogni giorno, usa il telefono per i messaggi e poco altro, non legge testi lunghi. Se una schermata funziona per lui, va bene per tutti.
- **Sara, 27 anni**: compra tutto online.
- **Lucia, 45 anni**: gestisce i farmaci dei genitori.
- **Il farmacista al banco**: vuole uno strumento da mostrare al cliente.

Il lavoro da fare per tutti: prima di comprare un farmaco online, capire se quella vendita è consentita, perché, e cosa fare.

## Product Purpose

VeriMed ("Verifica, informa, orienta.") è una progressive web app statica. Chi sta per comprare un farmaco online incolla l'annuncio o scrive il nome del farmaco e riceve un esito rosso o verde, con il perché e cosa fare. In più: trova una farmacia autorizzata vicina, mostra informazioni comprensibili sul medicinale, allena a riconoscere gli annunci illeciti.

Nato per l'hackathon Beautiful Hack (MAXXI, Roma, 1 dicembre 2026), challenge "Cure più veloci e sicure". Successo: le tre funzioni dichiarate al programma (verifica del sito di vendita, farmacia autorizzata, informazioni sul medicinale) funzionano in demo davanti alla giuria.

## Positioning

- **Verifica l'annuncio, non solo il sito:** guarda insieme farmaco e venditore (serve la ricetta? il venditore è autorizzato?) e spiega l'esito in parole semplici. Un elenco di siti autorizzati non lo fa.
- **Nulla lascia il telefono:** regole fisse e leggibili, nessun modello linguistico, nessun dato inviato, funziona senza rete dopo la prima visita.
- **Dati ufficiali:** Open Data AIFA per i principi attivi e i foglietti, elenco del Ministero della Salute per i venditori autorizzati, sempre citati come fonte.

## Operating Context

- Uso tipico: dal telefono, nel momento in cui si guarda un annuncio o un sito; oppure al banco della farmacia, mostrato dal farmacista.
- Valutazione: demo dal vivo alla giuria, link pubblico su GitHub Pages, installazione come app su Android e iPhone.
- Sempre accanto a medico e farmacista: ogni schermata rimanda a loro e al 112.

## Capabilities and Constraints

- Due soli esiti per i farmaci, rosso o verde; "neutro" solo per gli integratori. Le regole e i vincoli completi sono in `CLAUDE.md`, che resta l'autorità tecnica e regolamentare.
- Regolamento: non commerciale (codice PolyForm Noncommercial 1.0.0, materiali CC BY-NC 4.0, vedi `LICENSE.md`), non diagnostica, nessun dato sanitario. Nomi commerciali solo per riconoscere ciò che scrive l'utente, mai mostrati o suggeriti.
- Tecnica: HTML, CSS e JavaScript semplici, nessun framework, nessun build, nessuna dipendenza o font remoto, nessuna chiamata di rete con il testo dell'utente.
- Mai testi che promettono sicurezza ("sito sicuro"): il verde significa solo "vendita consentita secondo le nostre regole".
- **Solo demo:** VeriMed è un prototipo per la giuria, non un progetto da continuare. Le scorciatoie della demo sono accettate e dichiarate: 20 venditori autorizzati su tutto l'elenco, 20 principi attivi, sintesi dei foglietti non controllata da un farmacista.

## Brand Commitments

- Nome **VeriMed** (con la i, da "verifica"), payoff "Verifica, informa, orienta.", logo a croce blu.
- Voce: italiano, frasi corte, parole comuni, niente gergo regolatorio. Nel dubbio dice "non posso confermare", mai "illegale".

## Evidence on Hand

- Dati: `dati.js` (20 principi attivi da Open Data AIFA), `farmacie.js` (20 venditori dall'elenco del Ministero), `nomi.js` (nomi commerciali, solo per il riconoscimento), foglietti AIFA di paracetamolo, atorvastatina e tirzepatide con sintesi in `foglietti/sintesi_bozza.md`.
- Numeri per testi e pitch: solo quelli in `CLAUDE.md` sezione 12 (AIFA, progetto CAPSULE, 2024), con la fonte.
- Assenti, da non inventare: testimonianze, utenti reali, statistiche d'uso, partner, regimi di fornitura senza fonte AIFA.

## Product Principles

1. Una persona anziana deve capire l'esito senza aiuto: prima il colore, l'icona e una parola, poi il perché.
2. Dire solo ciò che i dati ufficiali sostengono; il resto è "non posso confermare".
3. Mai sostituirsi a medico e farmacista: orientare verso di loro.
4. La riservatezza è una funzione: ciò che si scrive resta sul telefono.

## Accessibility & Inclusion

L'accessibilità è un criterio della giuria. Requisiti in `CLAUDE.md` sezione 9: il colore non è mai l'unico segnale, testo grande e regolabile fino al 150%, alto contrasto, lettura ad alta voce, tutto usabile da tastiera, esito in regione `aria-live`, nessuna finestra modale, una cosa per schermata.
