// Regole di VeriMed. File senza interfaccia: si usa nel browser (window.Regole) e nei test con Node.
// Due soli esiti: verde o rosso. Verde solo se TUTTO torna; in ogni altro caso rosso, con il motivo.
(function (radice) {
  var norm = function (t) { return (t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); };
  // F = venditori reali autorizzati (farmacie.js): i loro siti si aggiungono alla whitelist simulata.
  function crea(D, F) {
    var whitelist = D.whitelist.concat((F || []).map(function (f) { return norm(f.sito).replace(/^www\./, ""); }));
    function trovaDominio(testo) {
      var m = norm(testo).match(/([a-z0-9-]+\.)+[a-z]{2,}/);
      return m ? m[0].replace(/^www\./, "") : "";
    }
    function valuta(testo, sito) {
      var t = norm(testo);
      var p = D.principi.filter(function (x) { return t.indexOf(norm(x.nome)) >= 0; })[0];
      var dominio = trovaDominio(sito) || trovaDominio(testo);
      // motivo "sconosciuto": non affermiamo che sia illegale, diciamo che non possiamo confermarlo.
      // Integratore senza principi attivi noti: non è un farmaco, quindi niente verdetto rosso o verde.
      if (!p && /integrator/.test(t)) return { colore: "neutro", motivo: "integratore", titolo: "Sembra un integratore", dominio: dominio,
        perche: "Un integratore è un alimento, non un farmaco: può integrare la dieta ma non cura malattie. VeriMed verifica solo la vendita dei farmaci.",
        fare: "Diffida se promette di curare o guarire. Leggi la sezione \"Farmaco o integratore?\" e chiedi al farmacista." };
      if (!p) return { colore: "rosso", motivo: "sconosciuto", titolo: "Non comprare qui", dominio: dominio,
        perche: "Non riconosco questo farmaco, quindi non posso confermare che la vendita sia regolare.",
        fare: "Mostra l'annuncio al tuo farmacista prima di comprare." };
      if (p.ricetta) return { colore: "rosso", motivo: "ricetta", titolo: "Non comprare", principio: p.nome, dominio: dominio,
        perche: "Il farmaco con " + p.nome + " richiede la ricetta. In Italia i farmaci con ricetta non possono essere venduti online, da nessun sito.",
        fare: "Parlane con il medico o il farmacista. Puoi segnalare l'annuncio." };
      if (!dominio || whitelist.indexOf(dominio) < 0) return { colore: "rosso", motivo: "venditore", titolo: "Non comprare qui", principio: p.nome, dominio: dominio,
        perche: "Il farmaco con " + p.nome + " si può vendere online" + (p.misto ? " solo in alcune confezioni" : "") + ", ma " +
          (dominio ? "il sito " + dominio + " non è nel nostro elenco dei venditori autorizzati." : "non so chi lo vende: senza il sito non posso controllare l'elenco dei venditori autorizzati."),
        fare: "Compra solo da venditori con il logo europeo: cliccandolo deve portare all'elenco del Ministero della Salute. Oppure compra in farmacia." };
      return { colore: "verde", motivo: "ok", titolo: "Vendita consentita", principio: p.nome, dominio: dominio,
        perche: "Il farmaco con " + p.nome + (p.misto ? " esiste anche in confezioni senza ricetta" : " non richiede la ricetta") + " e il venditore è nell'elenco autorizzato.",
        fare: p.misto ? "Alcune confezioni di questo farmaco richiedono la ricetta: chiedi conferma al farmacista." : "Se hai dubbi sull'uso, chiedi al farmacista." };
    }
    return { valuta: valuta, trovaDominio: trovaDominio };
  }
  if (typeof module !== "undefined" && module.exports) module.exports = crea;
  else radice.Regole = crea(radice.DATI, radice.FARMACIE);
})(typeof window !== "undefined" ? window : this);
