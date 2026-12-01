---
name: VeriMed
description: Verifica, informa, orienta. Il foglietto spiegato bene, sul telefono di chiunque.
colors:
  blu-medico: "#1565c0"
  blu-medico-scuro: "#0f56a8"
  blu-profondo: "#0d2a4a"
  azzurro-aria: "#f2f7fd"
  azzurro-tenue: "#e6f1fc"
  azzurro-bordo: "#bcd8f6"
  onda: "#dcecfc"
  carta: "#ffffff"
  inchiostro: "#0d1b2e"
  grigio-ardesia: "#475a71"
  linea: "#d5e2f1"
  rosso-esito: "#b3202a"
  rosso-velo: "#fdecec"
  verde-esito: "#17683f"
  verde-velo: "#e3f4ea"
  ambra-focus: "#f0a500"
  crema-avviso: "#fff6e5"
typography:
  display:
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "1.9rem"
    fontWeight: 800
    lineHeight: 1.12
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "1.35rem"
    fontWeight: 800
    lineHeight: 1.2
    letterSpacing: "-0.01em"
  title:
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "1.2rem"
    fontWeight: 800
    lineHeight: 1.3
    letterSpacing: "-0.01em"
  body:
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "1rem"
    fontWeight: 700
    lineHeight: 1.4
  nota:
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "0.85rem"
    fontWeight: 400
    lineHeight: 1.5
  leggibile:
    fontFamily: "Verdana, Tahoma, Trebuchet MS, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.75
    letterSpacing: "0.03em"
rounded:
  sm: "8px"
  md: "12px"
  lg: "16px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  xxl: "28px"
components:
  button-primary:
    backgroundColor: "{colors.blu-medico}"
    textColor: "{colors.carta}"
    rounded: "{rounded.md}"
    padding: "12px 16px"
    height: "54px"
  button-primary-hover:
    backgroundColor: "{colors.blu-medico-scuro}"
    textColor: "{colors.carta}"
  button-secondary:
    backgroundColor: "{colors.carta}"
    textColor: "{colors.blu-medico}"
    rounded: "{rounded.md}"
    padding: "12px 16px"
    height: "54px"
  button-secondary-hover:
    backgroundColor: "{colors.azzurro-tenue}"
    textColor: "{colors.blu-medico}"
  input:
    backgroundColor: "{colors.carta}"
    textColor: "{colors.inchiostro}"
    rounded: "{rounded.md}"
    padding: "12px 14px"
  chip:
    backgroundColor: "{colors.carta}"
    textColor: "{colors.blu-profondo}"
    rounded: "{rounded.pill}"
    padding: "6px 14px"
    height: "44px"
  card:
    backgroundColor: "{colors.carta}"
    textColor: "{colors.inchiostro}"
    rounded: "{rounded.lg}"
    padding: "14px 16px"
  a11y-button:
    backgroundColor: "{colors.carta}"
    textColor: "{colors.blu-profondo}"
    rounded: "{rounded.md}"
    padding: "0 10px"
    height: "44px"
  a11y-button-active:
    backgroundColor: "{colors.blu-profondo}"
    textColor: "{colors.carta}"
  result-red:
    backgroundColor: "{colors.rosso-velo}"
    textColor: "{colors.rosso-esito}"
    rounded: "{rounded.lg}"
    padding: "20px"
  result-green:
    backgroundColor: "{colors.verde-velo}"
    textColor: "{colors.verde-esito}"
    rounded: "{rounded.lg}"
    padding: "20px"
---

# Design System: VeriMed

## Overview

**Creative North Star: "Il foglietto spiegato bene"**

VeriMed prende un'informazione ufficiale, fitta e intimidatoria (il foglietto illustrativo, il regime di fornitura, l'elenco dei venditori autorizzati) e la restituisce come la spiegherebbe una persona paziente: carta pulita, una cosa alla volta, la parola giusta al posto giusto. Il sistema è chiaro e luminoso, costruito su un azzurro d'aria e un blu medico, con superfici bianche come fogli appoggiati sul banco.

La densità è bassa per scelta. Testo grande (base 18px), pulsanti alti, molto spazio tra i gruppi: l'utente di riferimento ha 68 anni e non legge testi lunghi. L'unico momento forte è l'esito della verifica, un cerchio rosso o verde con icona, titolo e spiegazione: tutto il resto è morbido e accogliente perché quel momento risalti. Le onde azzurre sullo sfondo si muovono lentissime e si fermano con "riduci movimento".

Il carattere è morbido e accogliente: angoli arrotondati, colori chiari, tono amichevole. Mai allarmistico, mai "tecnologico": nessun effetto vetro, nessun gradiente sul testo, nessun bagliore.

**Key Characteristics:**
- Un solo accento cromatico (Blu Medico) per azioni e stato attivo; rosso e verde riservati agli esiti.
- Superfici piatte a riposo, con bordo sottile; l'ombra compare solo quando una carta si solleva.
- Testo grande e regolabile fino al 150%, alto contrasto bianco/nero, lettura ad alta voce.
- Font di sistema: niente font remoti, funziona senza rete.
- Icone SVG disegnate a tratto (2–2.5), mai emoji o simboli Unicode.

## Colors

Una palette d'aria: sfondo azzurro chiarissimo, fogli bianchi, un blu medico per agire e un blu profondo per farsi leggere; rosso e verde solo per dire l'esito.

### Primary
- **Blu Medico** (#1565c0): pulsanti primari, link, icone delle carte, scheda attiva del menu, parola evidenziata nel titolo. Contrasto 5.75:1 sul bianco. In hover diventa **Blu Medico Scuro** (#0f56a8).

### Secondary
- **Blu Profondo** (#0d2a4a): titoli, nomi delle carte, pulsanti di accessibilità attivi, sfondo dell'avviso di nuova versione. È la voce autorevole del sistema.

### Tertiary
- **Rosso Esito** (#b3202a) su **Velo Rosso** (#fdecec): solo per l'esito rosso e per la sezione "Chiama subito il medico se".
- **Verde Esito** (#17683f) su **Velo Verde** (#e3f4ea): solo per l'esito verde e per il riquadro "Fonte ufficiale".
- **Ambra Focus** (#f0a500): solo per l'anello del focus da tastiera e il bordo dell'avviso "Stai lasciando VeriMed". **Crema Avviso** (#fff6e5) per la sezione "Attenzione" della scheda.

### Neutral
- **Azzurro Aria** (#f2f7fd): sfondo della pagina e dei blocchi interni.
- **Azzurro Tenue** (#e6f1fc): fondo delle icone nelle carte, etichette, hover dei pulsanti secondari. **Azzurro Bordo** (#bcd8f6) per i bordi delle chip.
- **Onda** (#dcecfc): le onde decorative dello sfondo.
- **Carta** (#ffffff): carte, pannelli, campi, schede.
- **Inchiostro** (#0d1b2e): testo corrente.
- **Grigio Ardesia** (#475a71): testo secondario e note. Contrasto 7.07:1 sul bianco, 6.57:1 su Azzurro Aria.
- **Linea** (#d5e2f1): bordi a riposo di carte, pannelli e campi.

### Named Rules
**La regola dell'esito.** Rosso e verde esistono solo per dire un esito (o una sezione di sicurezza). Mai per decorare, mai per un pulsante.

**La regola del colore mai da solo.** Ogni esito è colore + icona + parola + spiegazione. In alto contrasto i colori si spengono e il significato resta.

## Typography

**Display Font:** font di sistema (system-ui, -apple-system, Segoe UI, Roboto, sans-serif)
**Body Font:** lo stesso
**Variante "Più leggibile":** Verdana, Tahoma, con più spazio tra lettere (0.03em), parole e righe (1.75)

**Character:** una sola famiglia, il font che il telefono già conosce: zero attese, zero rete, massima familiarità. La gerarchia nasce dal peso (800 per i titoli, 700 per le etichette) e dalla dimensione, non da caratteri diversi.

### Hierarchy
- **Display** (800, 1.9rem mobile → 2.5rem tablet → 3.2rem desktop, 1.12): solo il titolo della pagina iniziale. Bilanciato su più righe.
- **Headline** (800, 1.35rem → 1.7rem desktop, 1.2): titolo di ogni schermata, accompagnato dall'icona in un riquadro azzurro.
- **Title** (800, 1.2rem): nomi delle carte e titolo dell'esito (che sale a 1.7–2rem).
- **Body** (400, 1rem = 18px, 1.5): testo corrente, spiegazioni, sezioni della scheda. Righe entro 60–70 caratteri.
- **Label** (700, 1rem): etichette dei campi, testo dei pulsanti.
- **Nota** (400, 0.85rem): privacy, fonti, istruzioni secondarie. Mai sotto questa dimensione.

### Named Rules
**La regola del 18.** Il testo base è 18px (html 112.5%) e non si riduce: l'utente può solo ingrandirlo, fino al 150%.

## Layout

Prima il telefono. Una colonna, margini di 18px, un compito per schermata; ogni schermata ha in cima "Torna all'inizio" finché il menu non è visibile.

- **Contenitore:** larghezza piena fino a 1600px; margini 18px (mobile), 28px (da 720px), 40px (da 1024px).
- **Testata:** su mobile logo e riga di icone di accessibilità (circa 118px). Da 600px logo e icone su una riga; da 760px la testata è fissa e il menu a schede compare sotto il logo (copre anche l'app installata in finestra stretta). Le etichette scritte della barra compaiono da 1280px.
- **Pagina iniziale:** titolo, sottotitolo, tre carte principali (impilate su mobile, 1 + 2 su tablet, 3 colonne su desktop), tre carte secondarie, riquadro "Fonti ufficiali" (in fondo su mobile, accanto al titolo su desktop).
- **Schermate di lavoro:** da 1024px due colonne (5/7 o 7/5): il modulo resta fermo a sinistra mentre l'esito o la scheda scorrono a destra. Su desktop "Come decidiamo" occupa la colonna dell'esito finché non c'è un risultato.
- **Ritmo:** gruppi stretti (8–12px), sezioni separate (24–28px). Più spazio sopra un titolo che sotto.
- **App installata:** logo più piccolo, motto nascosto, titolo più contenuto; le note in basso rispettano la zona sicura dello schermo.
- **Punti di rottura:** 420, 600, 720, 760, 1024, 1280, 1400px. A 360px con testo al 150% non deve mai comparire lo scorrimento orizzontale.

## Elevation & Depth

Il sistema è piatto a riposo: la profondità la danno il bianco della carta sull'azzurro dello sfondo e un bordo sottile (1px, Linea). L'ombra è una risposta, non uno stato: compare quando una carta si solleva al passaggio o al focus. Fanno eccezione solo le note fluttuanti in basso (nuova versione, invito a installare), che devono staccarsi dalla pagina.

### Shadow Vocabulary
- **Sollevamento** (`box-shadow: 0 12px 28px -8px rgba(21,101,192,.28)`): carta in hover o focus, insieme a `translateY(-3px)`.
- **Nota fluttuante** (`box-shadow: 0 8px 30px rgba(13,42,74,.3)`): avviso di nuova versione.
- **Foglietto adesivo** (`box-shadow: 0 10px 32px rgba(13,42,74,.22)`): invito a installare l'app, leggermente inclinato (-0.6°).

### Named Rules
**La regola di un solo livello.** Bordo oppure ombra, mai tutti e due a riposo. Niente carte dentro carte con ombra.

## Shapes

Forme morbide e accoglienti, sempre arrotondate ma mai a bolla: 16px per carte, pannelli, esito e schede; 12px per pulsanti, campi e blocchi interni; 8px per le etichette piccole; pillola solo per le chip dei principi attivi e la distanza delle farmacie. I cerchi sono riservati alla luce dell'esito, ai pallini delle regole e all'icona delle fonti. Il logo è una croce con angoli arrotondati, disegnata a tratto.

## Components

### Buttons
Grandi, morbidi e accoglienti: si toccano senza mirare.
- **Shape:** angoli dolci (12px), altezza minima 54px, larghezza piena su mobile.
- **Primary:** Blu Medico, testo bianco 700. Hover: Blu Medico Scuro.
- **Secondary:** bianco, testo e bordo (2px) Blu Medico. Hover: fondo Azzurro Tenue.
- **Focus:** anello Ambra Focus 4px, distanza 2px. In alto contrasto: anello nero 4px con alone giallo.
- **Disabled:** opacità 0.5, cursore non consentito.

### Chips
- **Style:** bianche, bordo 1px Azzurro Bordo, testo Blu Profondo 600, pillola, altezza 44px.
- **Uso:** solo l'elenco dei principi attivi in "Info sul medicinale". Mai nomi commerciali.

### Cards / Containers
- **Corner Style:** 16px.
- **Background:** Carta su Azzurro Aria.
- **Shadow Strategy:** piatte a riposo, Sollevamento in hover e focus; la freccia scorre di 5px.
- **Border:** 1px Linea, Blu Medico in hover.
- **Internal Padding:** 14–16px mobile, 22–26px desktop.
- **Carta di navigazione:** icona in riquadro Azzurro Tenue (56px, 14px di raggio), titolo, descrizione, freccia.

### Inputs / Fields
- **Style:** bianchi, bordo 2px Linea, raggio 12px, padding 12px 14px; menu a tendina alti 54px.
- **Focus:** bordo Blu Medico più anello Ambra Focus.
- **Error:** testo Rosso Esito in grassetto accanto al campo, mai un `alert()`.

### Navigation
- **Mobile:** nessun menu; la pagina iniziale fa da indice, ogni schermata ha "Torna all'inizio".
- **Da 760px:** menu a schede sotto il logo, testo Grigio Ardesia 700; scheda attiva in Blu Medico con sottolineatura di 3px; hover con fondo Azzurro Tenue.

### Barra di accessibilità
- **Style:** pulsanti da 44px con bordo 1.5px, raggio 12px; A− A A+ uniti in un gruppo; contrasto, leggibilità e lettura come icone, con etichette scritte da 1280px.
- **Stato attivo:** fondo Blu Profondo, testo bianco (`aria-pressed`). "Leggi" ha bordo Blu Medico; durante la lettura diventa pieno con l'icona di stop.

### Esito della verifica (componente firma)
Un cerchio pieno da 88px (110px su desktop) con icona bianca (croce, spunta, "i"), titolo Title in colore d'esito, spiegazione e "Cosa fare". Bordo 3px e velo del colore d'esito, raggio 16px. Regione `aria-live`.

### Scheda del farmaco
Bianca dentro l'esito o da sola; dati in tre colonne da tablet. Sintesi del foglietto a fisarmonica: "A cosa serve" e "Chiama subito il medico se" aperte di partenza, ogni sezione con "Ascolta sezione". Chiude il riquadro verde "Fonte ufficiale: AIFA" con il link al foglietto.

## Do's and Don'ts

### Do:
- **Do** usare Blu Medico (#1565c0) per l'unica azione principale di ogni schermata.
- **Do** accompagnare ogni esito con icona, parola e spiegazione, oltre al colore.
- **Do** tenere i pulsanti alti almeno 54px (44px per la barra di accessibilità e le chip).
- **Do** disegnare le icone in SVG a tratto, nello stesso stile del simbolo `#i-croce`.
- **Do** fermare ogni movimento con `prefers-reduced-motion` e spegnere le onde in alto contrasto.
- **Do** citare la fonte ufficiale (AIFA, Ministero della Salute) accanto a ogni dato sui medicinali o sui venditori.

### Don't:
- **Don't** usare rosso o verde fuori dagli esiti e dalle sezioni di sicurezza.
- **Don't** usare emoji o simboli Unicode come icone.
- **Don't** mettere bordo e ombra insieme su una carta a riposo, né carte dentro carte con ombra.
- **Don't** usare finestre modali: avvisi e inviti sono note in basso, non bloccanti e chiudibili.
- **Don't** caricare font remoti o ridurre il testo sotto i 18px di base.
- **Don't** usare gradienti sul testo, effetti vetro decorativi, bagliori colorati o bordi laterali colorati spessi.
