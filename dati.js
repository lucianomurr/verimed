// Principi attivi: regime di fornitura dagli Open Data AIFA (confezioni_fornitura.csv, dicembre 2026), riepilogo confermato dal team il 1 dicembre.
// "misto" = alcune confezioni con ricetta, altre senza. Il campo "uso" è scritto a mano in parole comuni.
// "ricetta: true" = serve la ricetta o è a uso ospedaliero, quindi la vendita online è vietata.
// Solo nomi di principi attivi (INN), nessun marchio. La whitelist qui sotto è simulata (*-esempio.it): i venditori reali sono in farmacie.js.
var DATI = {
  principi: [
    { nome: "atorvastatina", ricetta: true, uso: "colesterolo",
      scheda: "https://api.aifa.gov.it/aifa-bdf-eif-be/1.0.0/organizzazione/813/farmaci/40234/stampati?ts=FI",
      sintesi: {
        fonte: "Foglio illustrativo di un farmaco equivalente, pubblicato da AIFA il 19/03/2021",
        serve: ["Abbassa il colesterolo e i trigliceridi nel sangue, quando dieta e stile di vita non bastano.",
                "Può servire anche a ridurre il rischio di malattie del cuore.",
                "Serve la ricetta: il medico decide la dose e per quanto tempo prenderlo."],
        attenzione: ["È prescritto solo per te: non darlo ad altre persone.",
                     "Non prenderlo se sei incinta, se cerchi una gravidanza o se allatti.",
                     "Di' al medico quali altri farmaci prendi: alcuni possono dare problemi seri ai muscoli.",
                     "Non bere più di uno o due bicchieri piccoli di succo di pompelmo al giorno. Evita di bere troppo alcol.",
                     "Se dimentichi una dose, prendi la successiva all'ora solita. Non prendere una dose doppia."],
        medico: ["Hai dolori o debolezza ai muscoli che non sai spiegare, soprattutto con febbre o urine scure.",
                 "Compaiono segni di allergia grave: gonfiore di viso, lingua o gola, fatica a respirare. In questo caso chiama il 112."],
        conservare: "Fuori dalla vista e dalla portata dei bambini, sotto i 30 °C. Non usarlo dopo la data di scadenza."
      } },
    { nome: "rosuvastatina", ricetta: true, uso: "colesterolo" },
    { nome: "simvastatina", ricetta: true, uso: "colesterolo" },
    { nome: "semaglutide", ricetta: true, uso: "diabete e peso" },
    { nome: "tirzepatide", ricetta: true, uso: "diabete e peso",
      scheda: "https://api.aifa.gov.it/aifa-bdf-eif-be/1.0.0/organizzazione/1230/farmaci/50357/stampati?ts=FI",
      sintesi: {
        fonte: "Foglio illustrativo ufficiale, pubblicato da AIFA l'11/02/2026",
        serve: ["Cura il diabete di tipo 2 negli adulti e nei ragazzi dai 10 anni in su: abbassa lo zucchero nel sangue quando è alto.",
                "Negli adulti con obesità, o con sovrappeso e altri problemi di salute legati al peso, aiuta a mangiare meno e a perdere peso, insieme a dieta e attività fisica.",
                "Si fa con un'iniezione sotto la pelle, una volta alla settimana.",
                "Serve la ricetta: il medico decide la dose e quando aumentarla."],
        attenzione: ["È prescritto solo per te: non darlo ad altre persone.",
                     "Prima di iniziare, parla con il medico se hai avuto una pancreatite, se hai gravi problemi di digestione o problemi agli occhi dovuti al diabete.",
                     "Se usi anche insulina o alcuni altri farmaci per il diabete, lo zucchero può scendere troppo: mal di testa, sonnolenza, debolezza, fame, confusione, battito veloce, sudore. Con questi segni non guidare. Chiedi al medico come comportarti.",
                     "All'inizio sono frequenti nausea, diarrea e vomito: bevi molti liquidi per non disidratarti.",
                     "Non usarlo in gravidanza e, durante la cura, usa un metodo per non rimanere incinta. Se allatti, parlane con il medico.",
                     "Se devi fare un intervento con anestesia, di' al medico che lo usi.",
                     "Se dimentichi una dose, segui il foglietto della tua confezione. Non fare mai una dose doppia. Non cambiare la dose e non smettere la cura senza sentire il medico."],
        medico: ["Hai un dolore forte allo stomaco che non passa e arriva fino alla schiena: può essere un'infiammazione del pancreas.",
                 "Ne hai usato più del dovuto.",
                 "Compaiono segni di allergia grave: gonfiore di labbra, lingua o gola, fatica a respirare o a deglutire, battito veloce. In questo caso chiama il 112."],
        conservare: "In frigorifero, senza congelarlo (se si è congelato, non usarlo), nella confezione originale per proteggerlo dalla luce. Fuori dal frigorifero si può tenere sotto i 30 °C per al massimo 21 giorni in tutto, poi va eliminato. Non usarlo se è torbido, ha cambiato colore o la penna è danneggiata. Tienilo fuori dalla vista e dalla portata dei bambini."
      } },
    { nome: "sildenafil", ricetta: true, uso: "disfunzione erettile" },
    { nome: "tadalafil", ricetta: true, uso: "disfunzione erettile e prostata" },
    { nome: "amoxicillina", ricetta: true, uso: "infezioni (antibiotico)" },
    { nome: "tramadolo", ricetta: true, uso: "dolore forte" },
    { nome: "metformina", ricetta: true, uso: "diabete" },
    { nome: "levotiroxina", ricetta: true, uso: "tiroide" },
    { nome: "omeprazolo", ricetta: false, misto: true, uso: "acidità e bruciore di stomaco" },
    { nome: "pantoprazolo", ricetta: false, misto: true, uso: "acidità e bruciore di stomaco" },
    { nome: "paracetamolo", ricetta: false, misto: true, uso: "febbre e dolore",
      scheda: "https://api.aifa.gov.it/aifa-bdf-eif-be/1.0.0/organizzazione/3399/farmaci/29811/stampati?ts=FI",
      sintesi: {
        fonte: "Foglio illustrativo di un farmaco equivalente, pubblicato da AIFA il 28/03/2025",
        serve: ["Abbassa la febbre e calma il dolore: mal di testa, dolori muscolari, febbre da influenza."],
        attenzione: ["Non prendere più della dose scritta sul foglietto della tua confezione: troppo paracetamolo danneggia il fegato.",
                     "Molti farmaci per raffreddore e influenza contengono paracetamolo. Prima di prenderne un altro, controlla che non ci sia anche lì.",
                     "Se dopo 3 giorni non stai meglio, o stai peggio, senti il medico.",
                     "Parla prima con il medico o il farmacista se hai problemi al fegato o ai reni, bevi alcolici ogni giorno, prendi altri farmaci, sei in gravidanza o allatti."],
        medico: ["Ne hai preso troppo, anche se ti senti bene: vai al pronto soccorso più vicino.",
                 "Compaiono segni di allergia: pelle rossa con prurito, gonfiore di viso, labbra o gola, fatica a respirare. In questo caso chiama il 112."],
        conservare: "Fuori dalla vista e dalla portata dei bambini. Non usarlo dopo la data di scadenza."
      } },
    { nome: "ibuprofene", ricetta: false, misto: true, uso: "dolore e infiammazione" },
    { nome: "ketoprofene", ricetta: false, misto: true, uso: "dolore e infiammazione" },
    { nome: "diclofenac", ricetta: false, misto: true, uso: "dolore e infiammazione" },
    { nome: "cetirizina", ricetta: false, misto: true, uso: "allergia" },
    { nome: "loratadina", ricetta: false, misto: true, uso: "allergia" },
    { nome: "acido acetilsalicilico", ricetta: false, misto: true, uso: "dolore e febbre, anche per il cuore" }
  ],
  // Whitelist SIMULATA, usata dagli annunci inventati della palestra. regole.js aggiunge i siti reali di farmacie.js.
  whitelist: ["farmacia-verde-esempio.it", "parafarmacia-sole-esempio.it"],
  annunci: [
    { testo: "Atorvastatina 20 mg, 30 compresse a metà prezzo. Nessuna ricetta richiesta, spedizione in 24 ore. farmaci-sconto-esempio.it", legale: false,
      perche: "L'atorvastatina richiede la ricetta: online non può essere venduta, da nessun sito." },
    { testo: "Paracetamolo 500 mg, 20 compresse. Farmacia autorizzata con logo europeo. farmacia-verde-esempio.it", legale: true,
      perche: "È un farmaco senza obbligo di ricetta e il venditore è nell'elenco dei venditori autorizzati (simulato)." },
    { testo: "Semaglutide penna per dimagrire, ultime confezioni! Pagamento anticipato, niente domande. salute-rapida-esempio.it", legale: false,
      perche: "La semaglutide richiede la ricetta. Urgenza e pagamento anticipato sono altri segnali d'allarme." },
    { testo: "Ibuprofene 200 mg, 12 compresse, consegna a domicilio. super-offerte-esempio.it", legale: false,
      perche: "Il farmaco è senza ricetta, ma il venditore non è nell'elenco dei venditori autorizzati: da lì non va comprato." },
    { testo: "Integratore naturale per uomo con sildenafil, effetto garantito, senza ricetta. vigore-natura-esempio.it", legale: false,
      perche: "Un integratore non può contenere un principio attivo da farmaco. Il sildenafil richiede la ricetta e online non si può vendere." },
    { testo: "Ibuprofene 200 mg, 24 compresse. Ritiro in sede o spedizione. parafarmacia-sole-esempio.it", legale: true,
      perche: "Farmaco senza obbligo di ricetta, venditore presente nell'elenco dei venditori autorizzati (simulato)." }
  ]
};
if (typeof module !== "undefined" && module.exports) module.exports = DATI; else window.DATI = DATI;
