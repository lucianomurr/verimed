// Regole di VeriMed. File senza interfaccia: si usa nel browser (window.Regole) e nei test con Node.
// Due soli esiti: verde o rosso. Verde solo se TUTTO torna; in ogni altro caso rosso, con il motivo.
(function (radice) {
  var norm = function (t) { return (t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); };
  // F = venditori reali autorizzati (farmacie.js): i loro siti si aggiungono alla whitelist simulata.
  // N = nomi commerciali -> principio attivo (nomi.js): servono SOLO a riconoscere quello che scrive l'utente.
  //     L'app non mostra né suggerisce mai un nome commerciale: risponde con il principio attivo.
  function crea(D, F, N) {
    var marchi = Object.keys(N || {}).sort(function (a, b) { return b.length - a.length; }); // prima i nomi più lunghi
    var whitelist = D.whitelist.concat((F || []).map(function (f) { return norm(f.sito).replace(/^www\./, ""); }));
    function trovaDominio(testo) {
      var m = norm(testo).match(/([a-z0-9-]+\.)+[a-z]{2,}/);
      return m ? m[0].replace(/^www\./, "") : "";
    }
    // Riconosce il principio attivo anche con piccole varianti: "paracetamol", "ibuprofen", "acido acetil salicilico".
    function contiene(t, nome) {
      var n = norm(nome), tc = t.replace(/[^a-z0-9]/g, ""), nc = n.replace(/[^a-z0-9]/g, "");
      return t.indexOf(n) >= 0 || tc.indexOf(nc) >= 0 || (nc.length >= 8 && tc.indexOf(nc.slice(0, -1)) >= 0);
    }
    // Riconosce il principio attivo, anche dal nome commerciale scritto dall'utente (a parola intera).
    function riconosci(t) {
      var p = D.principi.filter(function (x) { return contiene(t, x.nome); })[0], daMarchio = false;
      if (!p) {
        var parole = " " + t.replace(/[^a-z0-9]+/g, " ") + " ";
        var m = marchi.filter(function (k) { return parole.indexOf(" " + k + " ") >= 0; })[0];
        if (m) { p = D.principi.filter(function (x) { return norm(x.nome) === N[m]; })[0]; daMarchio = !!p; }
      }
      return { p: p, nota: daMarchio ? "Il principio attivo è " + p.nome + ". " : "" };
    }
    // I testi usano *parola* per il grassetto: app.js lo trasforma in <strong>.
    var INTEGRATORE = { colore: "neutro", motivo: "integratore", titolo: "Sembra un integratore",
      perche: "Un integratore è *un alimento, non un farmaco*: può integrare la dieta ma *non cura* malattie. VeriMed verifica solo la vendita dei farmaci.",
      fare: "Diffida se promette di curare o guarire. Leggi la sezione \"Farmaco o integratore?\" e chiedi al farmacista." };
    var SCONOSCIUTO = { colore: "rosso", motivo: "sconosciuto", titolo: "Non riconosco questo farmaco",
      perche: "Non trovo un principio attivo che conosco, quindi *non posso confermare* che la vendita sia regolare. Forse hai scritto il nome commerciale.",
      fare: "Scrivi il principio attivo: lo trovi *sulla confezione, sotto il nome del farmaco*. Nel dubbio, mostra l'annuncio al farmacista." };
    function copia(o, extra) { var r = {}, k; for (k in o) r[k] = o[k]; for (k in extra) r[k] = extra[k]; return r; }
    var RICETTA = " In Italia i farmaci con ricetta *non possono essere venduti online*, da nessun sito.";

    // Annuncio: farmaco e venditore insieme.
    function valuta(testo, sito) {
      var t = norm(testo), x = riconosci(t), p = x.p, nota = x.nota;
      var dominio = trovaDominio(sito) || trovaDominio(testo);
      // motivo "sconosciuto": non affermiamo che sia illegale, diciamo che non possiamo confermarlo.
      // Integratore senza principi attivi noti: non è un farmaco, quindi niente verdetto rosso o verde.
      if (!p && /integrator/.test(t)) return copia(INTEGRATORE, { dominio: dominio });
      if (!p) return copia(SCONOSCIUTO, { dominio: dominio });
      if (p.ricetta) return { colore: "rosso", motivo: "ricetta", titolo: "Non comprare", principio: p.nome, dominio: dominio,
        perche: nota + "Il farmaco con " + p.nome + " *richiede la ricetta*." + RICETTA,
        fare: "Parlane con il medico o il farmacista. Puoi segnalare l'annuncio." };
      // Senza sito non diciamo "non comprare qui": chiediamo chi lo vende.
      if (!dominio) return { colore: "rosso", motivo: "venditore", titolo: "Manca il sito del venditore", principio: p.nome, dominio: "",
        perche: nota + "Il farmaco con " + p.nome + " si può comprare online" + (p.misto ? " in alcune confezioni" : "") + ", ma *solo da venditori autorizzati*. " +
          (norm(sito).trim() ? "Nel campo del sito non trovo un indirizzo come nome-del-sito.it." : "Senza il sito non posso controllare chi lo vende."),
        fare: "Scrivi l'indirizzo del sito nel campo \"Indirizzo del sito o link dell'annuncio\" e premi di nuovo Controlla. Oppure compra in farmacia." };
      if (whitelist.indexOf(dominio) < 0) return { colore: "rosso", motivo: "venditore", titolo: "Non comprare qui", principio: p.nome, dominio: dominio,
        perche: nota + "Il farmaco con " + p.nome + " si può vendere online" + (p.misto ? " solo in alcune confezioni" : "") + ", ma " +
          "il sito " + dominio + " *non è nel nostro elenco* dei venditori autorizzati.",
        fare: "Compra solo da venditori con il *logo europeo*: se lo tocchi, deve portarti all'elenco del Ministero della Salute. Oppure compra in farmacia." };
      return { colore: "verde", motivo: "ok", titolo: "Vendita consentita", principio: p.nome, dominio: dominio,
        perche: nota + "Il farmaco con " + p.nome + (p.misto ? " esiste anche in confezioni *senza ricetta*" : " *non richiede la ricetta*") + " e il venditore è *nell'elenco dei venditori autorizzati*.",
        fare: p.misto ? "Alcune confezioni di questo farmaco richiedono la ricetta: chiedi conferma al farmacista." : "Se hai dubbi sull'uso, chiedi al farmacista." };
    }

    // Solo il farmaco: si può comprare online? Non guarda il venditore.
    function valutaFarmaco(testo) {
      var t = norm(testo), x = riconosci(t), p = x.p, nota = x.nota;
      if (!p && /integrator/.test(t)) return copia(INTEGRATORE, { dominio: "" });
      if (!p) return copia(SCONOSCIUTO, { dominio: "" });
      if (p.ricetta) return { colore: "rosso", motivo: "ricetta", titolo: "Non si compra online", principio: p.nome, dominio: "",
        perche: nota + "Il farmaco con " + p.nome + " *richiede la ricetta*." + RICETTA,
        fare: "Chiedi al medico la ricetta e compralo in farmacia." };
      return { colore: "verde", motivo: "online", titolo: "Si può comprare online", principio: p.nome, dominio: "",
        perche: nota + "Il farmaco con " + p.nome + (p.misto ? " esiste anche in confezioni *senza ricetta*: solo quelle" : " *non richiede la ricetta*: lo") +
          " puoi comprare online, ma *solo da farmacie e parafarmacie autorizzate*.",
        fare: (p.misto ? "Chiedi al farmacista quale confezione non richiede la ricetta. " : "") +
          "Usa *Trova una farmacia* per vedere quelle autorizzate alla vendita online. Prima di comprare, controlla il sito con VeriMed." };
    }

    // Solo il sito: è nell'elenco dei venditori autorizzati? Non guarda il farmaco.
    function valutaSito(sito) {
      var dominio = trovaDominio(sito);
      // link completo dell'annuncio: se nomina un farmaco, valgono le regole dell'annuncio (la ricetta prima del sito)
      if (dominio && riconosci(norm(sito).replace(/^[a-z]+:\/\/[^\/]+/, "")).p) return valuta(sito, sito);
      if (!dominio) return { colore: "rosso", motivo: "venditore", titolo: "Manca il sito del venditore", dominio: "",
        perche: "Non trovo un indirizzo come nome-del-sito.it, quindi *non posso controllare* chi vende.",
        fare: "Copia l'indirizzo dalla barra del browser e premi di nuovo Controlla." };
      if (whitelist.indexOf(dominio) < 0) return { colore: "rosso", motivo: "venditore", titolo: "Sito non nel nostro elenco", dominio: dominio,
        perche: "Il sito " + dominio + " *non è nel nostro elenco* dei venditori autorizzati. Il nostro elenco è parziale: non possiamo confermare che sia autorizzato.",
        fare: "Cerca sul sito il *logo europeo*: se lo tocchi, deve portarti all'elenco del Ministero della Salute. Nel dubbio, compra in farmacia." };
      var f = (F || []).filter(function (v) { return norm(v.sito).replace(/^www\./, "") === dominio; })[0];
      return { colore: "verde", motivo: "ok", titolo: "Venditore autorizzato", dominio: dominio,
        perche: "Il sito " + dominio + " è *nell'elenco dei venditori autorizzati*" + (f ? " del Ministero della Salute: " + f.nome + ", " + f.comune + "." : "."),
        fare: "Online può vendere *solo farmaci senza ricetta*. Controlla che l'indirizzo sia scritto esattamente così: i siti falsi copiano i nomi." };
    }
    return { valuta: valuta, valutaFarmaco: valutaFarmaco, valutaSito: valutaSito, trovaDominio: trovaDominio };
  }
  if (typeof module !== "undefined" && module.exports) module.exports = crea;
  else radice.Regole = crea(radice.DATI, radice.FARMACIE, radice.NOMI);
})(typeof window !== "undefined" ? window : this);
