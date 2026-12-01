// VeriMed: tutta la logica gira nel browser, nessun dato lascia il telefono.
(function () {
  var D = window.DATI;
  var $ = function (id) { return document.getElementById(id); };

  var valuta = window.Regole.valuta; // le regole stanno in regole.js

  // ---------- schermate ----------
  var VISTE = ["home", "controlla", "farmacia", "medicinale", "palestra", "integratori", "aiuto"];
  var primaVolta = true;
  function mostra() {
    var h = location.hash.replace("#", ""); if (VISTE.indexOf(h) < 0) h = "home";
    VISTE.forEach(function (v) { $(v).hidden = v !== h; });
    document.querySelectorAll(".nav a").forEach(function (a) {
      if (a.getAttribute("href") === "#" + h) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    // la scheda del farmaco è una sola: la rimettiamo nella schermata che la mostra
    if (h === "controlla") mostraScheda(ultimo && principioDi(ultimo.principio), "posto-scheda-risultato");
    if (h === "medicinale") mostraScheda(ultimoMed, "posto-scheda-med");
    if (!primaVolta) { window.scrollTo(0, 0); var t = $(h).querySelector("h1, h2"); if (t) t.focus(); }
    primaVolta = false;
  }

  // ---------- scheda del farmaco ----------
  function principioDi(nome) { return D.principi.filter(function (x) { return x.nome === nome; })[0]; }
  function elenco(id, voci) {
    var ul = $(id); ul.textContent = "";
    (voci || []).forEach(function (v) { var li = document.createElement("li"); li.textContent = v; ul.appendChild(li); });
  }
  // solo con quello che c'è nei dati, niente testi medici scritti al momento
  function mostraScheda(p, posto) {
    var s = $("scheda"); $(posto).appendChild(s); s.hidden = !p;
    if (!p) return;
    $("s-nome").textContent = p.nome;
    $("s-uso").textContent = p.uso || "Chiedi al farmacista.";
    $("s-ricetta").textContent = p.ricetta ? "Sì. Per questo online non si può vendere." : (p.misto ? "Dipende dalla confezione: chiedi al farmacista." : "No.");
    var ufficiale = !!(p.scheda && p.scheda.indexOf("https://") === 0);
    $("s-link").href = ufficiale ? p.scheda : "https://www.aifa.gov.it/";
    $("s-link").textContent = ufficiale ? "Leggi il foglietto ufficiale (PDF)" : "Cerca il farmaco sul sito di AIFA";
    // sintesi del foglietto: solo per i principi della demo
    var z = p.sintesi;
    $("sintesi").hidden = !z;
    $("s-fonte").textContent = z ? z.fonte + "." : "Per il foglietto completo usa \"Cerca un farmaco\" sul sito di AIFA.";
    if (z) {
      elenco("z-serve", z.serve); elenco("z-attenzione", z.attenzione); elenco("z-medico", z.medico);
      $("z-conservare").textContent = z.conservare;
    }
  }

  // ---------- semaforo ----------
  var ICONE = { rosso: "✕", verde: "✓", neutro: "i" };
  var ultimo = null, ultimoMed = null;
  $("form").addEventListener("submit", function (e) {
    e.preventDefault();
    var testo = $("annuncio").value.trim();
    if (!testo) { $("errore").textContent = "Incolla prima il testo dell'annuncio o scrivi il nome del farmaco."; $("annuncio").focus(); return; }
    $("errore").textContent = "";
    ultimo = valuta(testo, $("sito").value); ultimo.testo = testo;
    var r = $("risultato"); r.className = "risultato " + ultimo.colore; r.hidden = false;
    $("attesa").hidden = true;
    $("r-icona").textContent = ICONE[ultimo.colore];
    $("r-titolo").textContent = ultimo.titolo;
    $("r-perche").textContent = ultimo.perche;
    $("r-fare").textContent = ultimo.fare;
    $("segnala-box").hidden = ultimo.motivo !== "ricetta"; // si segnala solo il caso certo
    $("segnala-testo").hidden = true;
    mostraScheda(principioDi(ultimo.principio), "posto-scheda-risultato");
    r.scrollIntoView({ behavior: "smooth", block: "start" }); r.focus();
  });
  $("annuncio").addEventListener("input", function () { $("errore").textContent = ""; });
  $("esempio").addEventListener("click", function () { $("annuncio").value = D.annunci[0].testo; $("sito").value = ""; $("form").requestSubmit ? $("form").requestSubmit() : $("form").dispatchEvent(new Event("submit", { cancelable: true })); });

  $("segnala").addEventListener("click", function () {
    var t = "Segnalazione di possibile vendita online illecita di medicinali\n\n" +
      "Principio attivo indicato: " + (ultimo.principio || "non identificato") + "\n" +
      "Sito: " + (ultimo.dominio || "non indicato") + "\n" +
      "Data: " + new Date().toLocaleDateString("it-IT") + "\n\n" +
      "Testo dell'annuncio:\n" + ultimo.testo + "\n\n" +
      "Motivo: il medicinale richiede la ricetta e viene offerto in vendita online.";
    $("segnala-area").value = t; $("segnala-testo").hidden = false;
  });
  $("copia").addEventListener("click", function () {
    var fatto = function () { $("copia").textContent = "Copiato"; setTimeout(function () { $("copia").textContent = "Copia il testo"; }, 2000); };
    try { navigator.clipboard.writeText($("segnala-area").value).then(fatto, function () { $("segnala-area").select(); }); }
    catch (e) { $("segnala-area").select(); }
  });

  // ---------- farmacia vicina: apre una mappa aperta, VeriMed non riceve la posizione ----------
  function mappa(lat, lon) {
    var l = $("farmacia-link");
    l.href = "https://www.openstreetmap.org/search?query=farmacia" + (lat ? "#map=16/" + lat.toFixed(4) + "/" + lon.toFixed(4) : "");
    l.hidden = false; l.focus();
  }
  $("farmacia-cerca").addEventListener("click", function () {
    if (!navigator.geolocation) { $("farmacia-esito").textContent = "Non riesco a leggere la posizione. Apri la mappa e cerca la tua zona."; mappa(); return; }
    $("farmacia-esito").textContent = "Cerco la tua posizione...";
    navigator.geolocation.getCurrentPosition(function (pos) {
      $("farmacia-esito").textContent = "Posizione trovata.";
      mappa(pos.coords.latitude, pos.coords.longitude);
    }, function () {
      $("farmacia-esito").textContent = "Posizione non disponibile. Apri la mappa e cerca la tua zona.";
      mappa();
    }, { timeout: 8000 });
  });

  // ---------- info sul medicinale ----------
  $("form-med").addEventListener("submit", function (e) {
    e.preventDefault();
    var testo = $("med-nome").value.trim();
    if (!testo) { $("med-errore").textContent = "Scrivi prima il nome del principio attivo."; $("med-nome").focus(); return; }
    var p = principioDi(valuta(testo, "").principio);
    ultimoMed = p || null;
    $("med-errore").textContent = p ? "" : "Non trovo \"" + testo + "\" nel nostro elenco. Scrivi il principio attivo, non il nome commerciale, oppure chiedi al farmacista.";
    mostraScheda(ultimoMed, "posto-scheda-med");
    if (p) { $("scheda").scrollIntoView({ behavior: "smooth", block: "start" }); }
    else $("med-nome").focus();
  });
  $("med-nome").addEventListener("input", function () { $("med-errore").textContent = ""; });
  D.principi.forEach(function (p) {
    var b = document.createElement("button"); b.type = "button"; b.textContent = p.nome;
    b.addEventListener("click", function () { $("med-nome").value = p.nome; $("form-med").requestSubmit ? $("form-med").requestSubmit() : $("form-med").dispatchEvent(new Event("submit", { cancelable: true })); });
    $("med-elenco").appendChild(b);
  });

  // ---------- palestra ----------
  var i = 0, punti = 0, risposto = false;
  function domanda() {
    risposto = false;
    if (i >= D.annunci.length) {
      $("p-corpo").hidden = true; $("p-fine").hidden = false;
      $("p-punti").textContent = "Hai riconosciuto " + punti + " annunci su " + D.annunci.length + ".";
      return;
    }
    $("p-corpo").hidden = false; $("p-fine").hidden = true;
    $("p-num").textContent = "Annuncio " + (i + 1) + " di " + D.annunci.length;
    $("p-testo").textContent = D.annunci[i].testo;
    $("p-esito").hidden = true; $("p-avanti").hidden = true;
    $("p-legale").disabled = false; $("p-illegale").disabled = false;
  }
  function rispondi(legale) {
    if (risposto) return; risposto = true;
    var a = D.annunci[i], ok = a.legale === legale; if (ok) punti++;
    var e = $("p-esito"); e.hidden = false; e.className = "esito " + (ok ? "ok" : "no");
    e.textContent = (ok ? "Giusto. " : "Non proprio. ") + "Questo annuncio è " + (a.legale ? "consentito" : "illecito") + ". " + a.perche;
    $("p-legale").disabled = true; $("p-illegale").disabled = true;
    $("p-avanti").hidden = false; $("p-avanti").focus();
  }
  $("p-legale").addEventListener("click", function () { rispondi(true); });
  $("p-illegale").addEventListener("click", function () { rispondi(false); });
  $("p-avanti").addEventListener("click", function () { i++; domanda(); });
  $("p-ricomincia").addEventListener("click", function () { i = 0; punti = 0; domanda(); });
  domanda();

  window.addEventListener("hashchange", mostra); mostra();

  // ---------- installazione e uso senza rete ----------
  if ("serviceWorker" in navigator && location.protocol === "https:") {
    window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js"); });
  }
})();
