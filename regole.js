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
    function valuta(testo, sito) {
      var t = norm(testo);
      var p = D.principi.filter(function (x) { return contiene(t, x.nome); })[0], daMarchio = false;
      if (!p) {  // nome commerciale scritto dall'utente, a parola intera
        var parole = " " + t.replace(/[^a-z0-9]+/g, " ") + " ";
        var m = marchi.filter(function (k) { return parole.indexOf(" " + k + " ") >= 0; })[0];
        if (m) { p = D.principi.filter(function (x) { return norm(x.nome) === N[m]; })[0]; daMarchio = !!p; }
      }
      var nota = daMarchio ? "Il principio attivo è " + p.nome + ". " : "";
      var dominio = trovaDominio(sito) || trovaDominio(testo);
      // motivo "sconosciuto": non affermiamo che sia illegale, diciamo che non possiamo confermarlo.
      // Integratore senza principi attivi noti: non è un farmaco, quindi niente verdetto rosso o verde.
      if (!p && /integrator/.test(t)) return { colore: "neutro", motivo: "integratore", titolo: "Sembra un integratore", dominio: dominio,
        perche: "Un integratore è un alimento, non un farmaco: può integrare la dieta ma non cura malattie. VeriMed verifica solo la vendita dei farmaci.",
        fare: "Diffida se promette di curare o guarire. Leggi la sezione \"Farmaco o integratore?\" e chiedi al farmacista." };
      if (!p) return { colore: "rosso", motivo: "sconosciuto", titolo: "Non riconosco questo farmaco", dominio: dominio,
        perche: "Non trovo un principio attivo che conosco, quindi non posso confermare che la vendita sia regolare. Forse hai scritto il nome commerciale.",
        fare: "Scrivi il principio attivo: lo trovi sulla confezione, sotto il nome del farmaco. Nel dubbio, mostra l'annuncio al farmacista." };
      if (p.ricetta) return { colore: "rosso", motivo: "ricetta", titolo: "Non comprare", principio: p.nome, dominio: dominio,
        perche: nota + "Il farmaco con " + p.nome + " richiede la ricetta. In Italia i farmaci con ricetta non possono essere venduti online, da nessun sito.",
        fare: "Parlane con il medico o il farmacista. Puoi segnalare l'annuncio." };
      // Senza sito non diciamo "non comprare qui": chiediamo chi lo vende.
      if (!dominio) return { colore: "rosso", motivo: "venditore", titolo: "Manca il sito del venditore", principio: p.nome, dominio: "",
        perche: nota + "Il farmaco con " + p.nome + " si può comprare online" + (p.misto ? " in alcune confezioni" : "") + ", ma solo da venditori autorizzati. " +
          (norm(sito).trim() ? "Nel campo del sito non trovo un indirizzo come nome-del-sito.it." : "Senza il sito non posso controllare chi lo vende."),
        fare: "Scrivi l'indirizzo del sito nel campo \"Sito che lo vende\" e premi di nuovo Controlla. Oppure compra in farmacia." };
      if (whitelist.indexOf(dominio) < 0) return { colore: "rosso", motivo: "venditore", titolo: "Non comprare qui", principio: p.nome, dominio: dominio,
        perche: nota + "Il farmaco con " + p.nome + " si può vendere online" + (p.misto ? " solo in alcune confezioni" : "") + ", ma " +
          "il sito " + dominio + " non è nel nostro elenco dei venditori autorizzati.",
        fare: "Compra solo da venditori con il logo europeo: cliccandolo deve portare all'elenco del Ministero della Salute. Oppure compra in farmacia." };
      return { colore: "verde", motivo: "ok", titolo: "Vendita consentita", principio: p.nome, dominio: dominio,
        perche: nota + "Il farmaco con " + p.nome + (p.misto ? " esiste anche in confezioni senza ricetta" : " non richiede la ricetta") + " e il venditore è nell'elenco autorizzato.",
        fare: p.misto ? "Alcune confezioni di questo farmaco richiedono la ricetta: chiedi conferma al farmacista." : "Se hai dubbi sull'uso, chiedi al farmacista." };
    }
    return { valuta: valuta, trovaDominio: trovaDominio };
  }
  if (typeof module !== "undefined" && module.exports) module.exports = crea;
  else radice.Regole = crea(radice.DATI, radice.FARMACIE, radice.NOMI);
})(typeof window !== "undefined" ? window : this);
