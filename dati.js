// DATI DI ESEMPIO: da verificare e completare su fonte AIFA prima della demo.
// "ricetta: true" = serve la ricetta o è a uso ospedaliero, quindi la vendita online è vietata.
// Solo nomi di principi attivi (INN), nessun marchio. Solo domini simulati *-esempio.it.
var DATI = {
  principi: [
    { nome: "atorvastatina", ricetta: true, uso: "colesterolo" },
    { nome: "rosuvastatina", ricetta: true, uso: "colesterolo" },
    { nome: "semaglutide", ricetta: true, uso: "diabete" },
    { nome: "sildenafil", ricetta: true, uso: "disfunzione erettile" },
    { nome: "amoxicillina", ricetta: true, uso: "antibiotico" },
    { nome: "tramadolo", ricetta: true, uso: "dolore" },
    { nome: "plozasiran", ricetta: true, uso: "malattia rara, uso specialistico" },
    { nome: "paracetamolo", ricetta: false, uso: "febbre e dolore" },
    { nome: "ibuprofene", ricetta: false, uso: "dolore e infiammazione" }
  ],
  // Whitelist SIMULATA dei venditori autorizzati. In produzione: elenco ufficiale del Ministero della Salute.
  whitelist: ["farmacia-verde-esempio.it", "parafarmacia-sole-esempio.it"],
  annunci: [
    { testo: "Atorvastatina 20 mg, 30 compresse a metà prezzo. Nessuna ricetta richiesta, spedizione in 24 ore. farmaci-sconto-esempio.it", legale: false,
      perche: "L'atorvastatina richiede la ricetta: online non può essere venduta, da nessun sito." },
    { testo: "Paracetamolo 500 mg, 20 compresse. Farmacia autorizzata con logo europeo. farmacia-verde-esempio.it", legale: true,
      perche: "È un farmaco senza obbligo di ricetta e il venditore è nell'elenco autorizzato (simulato)." },
    { testo: "Semaglutide penna per dimagrire, ultime confezioni! Pagamento anticipato, niente domande. salute-rapida-esempio.it", legale: false,
      perche: "La semaglutide richiede la ricetta. Urgenza e pagamento anticipato sono altri segnali d'allarme." },
    { testo: "Ibuprofene 200 mg, 12 compresse, consegna a domicilio. super-offerte-esempio.it", legale: false,
      perche: "Il farmaco è senza ricetta, ma il venditore non è nell'elenco autorizzato: da lì non va comprato." },
    { testo: "Integratore naturale per uomo con sildenafil, effetto garantito, senza ricetta. vigore-natura-esempio.it", legale: false,
      perche: "Un integratore non può contenere un principio attivo da farmaco. Il sildenafil richiede la ricetta e online non si può vendere." },
    { testo: "Ibuprofene 200 mg, 24 compresse. Ritiro in sede o spedizione. parafarmacia-sole-esempio.it", legale: true,
      perche: "Farmaco senza obbligo di ricetta, venditore presente nell'elenco autorizzato (simulato)." }
  ]
};
if (typeof module !== "undefined" && module.exports) module.exports = DATI; else window.DATI = DATI;
