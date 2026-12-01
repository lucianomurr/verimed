// VeriMed: tutta la logica gira nel browser, nessun dato lascia il telefono.
(function () {
  var D = window.DATI;
  var $ = function (id) { return document.getElementById(id); };

  var Regole = window.Regole; // le regole stanno in regole.js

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
    if (!primaVolta) { window.scrollTo(0, 0); var t = $(h).querySelector("h1, h2"); if (t) t.focus({ preventScroll: true }); }
    primaVolta = false;
  }

  // scorrimento animato solo se l'utente non ha chiesto di ridurre il movimento
  function liscio() { return window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"; }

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

  // ---------- scheda a fisarmonica: sezioni apribili, ognuna si può ascoltare ----------
  function apriSezione(b, aperta) { b.setAttribute("aria-expanded", String(aperta)); $(b.getAttribute("aria-controls")).hidden = !aperta; }
  function titoliSezioni() { return [].slice.call(document.querySelectorAll(".fisa-titolo")); }
  function aggiornaApriTutto() {
    var tutte = titoliSezioni().every(function (b) { return b.getAttribute("aria-expanded") === "true"; });
    $("apri-tutto").textContent = tutte ? "Chiudi le sezioni" : "Apri tutte le sezioni";
  }
  titoliSezioni().forEach(function (b) {
    b.addEventListener("click", function () { apriSezione(b, b.getAttribute("aria-expanded") !== "true"); aggiornaApriTutto(); });
  });
  $("apri-tutto").addEventListener("click", function () {
    var apri = titoliSezioni().some(function (b) { return b.getAttribute("aria-expanded") !== "true"; });
    titoliSezioni().forEach(function (b) { apriSezione(b, apri); }); aggiornaApriTutto();
  });
  [].slice.call(document.querySelectorAll(".ascolta")).forEach(function (b) {
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
    b.hidden = false;
    b.addEventListener("click", function () {
      var corpo = b.parentNode, titolo = $(corpo.getAttribute("aria-labelledby")).textContent;
      var voci = [].slice.call(corpo.querySelectorAll("li, p")).map(function (n) { return n.textContent; });
      window.leggiAdAltaVoce(titolo + ".\n" + voci.join("\n"));
    });
  });

  // ---------- semaforo ----------
  var ICONE = { rosso: "#i-x", verde: "#i-spunta", neutro: "#i-info" };
  var ultimo = null, ultimoMed = null;
  // *parola* nei testi delle regole diventa grassetto, senza innerHTML
  function conGrassetto(el, s) {
    el.textContent = "";
    String(s).split("*").forEach(function (pezzo, i) {
      if (!pezzo) return;
      if (i % 2) { var b = document.createElement("strong"); b.textContent = pezzo; el.appendChild(b); }
      else el.appendChild(document.createTextNode(pezzo));
    });
  }
  // tre modi: l'annuncio (farmaco + sito), solo il farmaco, solo il sito
  var MODI = {
    annuncio: { spiega: "Farmaco e venditore insieme: la vendita è consentita?", etichetta: "Incolla l'annuncio o scrivi il nome del farmaco", sito: "Sito che lo vende (se lo sai)" },
    farmaco: { spiega: "Si può comprare online o serve la ricetta?", etichetta: "Scrivi il nome del farmaco o del principio attivo" },
    sito: { spiega: "Il sito è nell'elenco dei venditori autorizzati?", sito: "Indirizzo del sito" }
  };
  function modo() { var c = document.querySelector("input[name=modo]:checked"); return c ? c.value : "annuncio"; }
  function cambiaModo() {
    var m = modo(), d = MODI[m];
    $("modo-spiega").textContent = d.spiega;
    $("campo-annuncio").hidden = m === "sito"; $("campo-sito").hidden = m === "farmaco";
    if (d.etichetta) $("annuncio-etichetta").textContent = d.etichetta;
    if (d.sito) $("sito-etichetta").textContent = d.sito;
    $("annuncio").rows = m === "farmaco" ? 2 : 5;
    $("esempio").hidden = m !== "annuncio";
    $("errore").textContent = ""; $("errore-sito").textContent = "";
  }
  [].slice.call(document.querySelectorAll("input[name=modo]")).forEach(function (i) {
    i.addEventListener("change", function () { // un esito vecchio non deve sembrare la risposta alla nuova domanda
      cambiaModo(); ultimo = null; $("risultato").hidden = true; $("attesa").hidden = false; mostraScheda(null, "posto-scheda-risultato");
    });
  });
  cambiaModo();

  $("form").addEventListener("submit", function (e) {
    e.preventDefault();
    var m = modo(), testo = $("annuncio").value.trim(), sito = $("sito").value.trim();
    $("errore").textContent = ""; $("errore-sito").textContent = "";
    if (m !== "sito" && !testo) { $("errore").textContent = m === "farmaco" ? "Scrivi prima il nome del farmaco." : "Incolla prima il testo dell'annuncio o scrivi il nome del farmaco."; $("annuncio").focus(); return; }
    if (m === "sito" && !sito) { $("errore-sito").textContent = "Scrivi prima l'indirizzo del sito, per esempio nome-del-sito.it."; $("sito").focus(); return; }
    ultimo = m === "farmaco" ? Regole.valutaFarmaco(testo) : m === "sito" ? Regole.valutaSito(sito) : Regole.valuta(testo, sito);
    ultimo.testo = m === "sito" ? sito : testo; ultimo.modo = m;
    var r = $("risultato"); r.className = "risultato " + ultimo.colore; r.hidden = false;
    $("attesa").hidden = true;
    $("r-icona").setAttribute("href", ICONE[ultimo.colore]);
    $("r-titolo").textContent = ultimo.titolo;
    conGrassetto($("r-perche"), ultimo.perche);
    conGrassetto($("r-fare"), ultimo.fare);
    // farmaco senza ricetta: il passo successivo è trovare una farmacia autorizzata
    $("r-farmacia").className = "bottone " + (ultimo.motivo === "online" ? "primario" : "secondario");
    $("segnala-box").hidden = ultimo.motivo !== "ricetta" || m === "farmaco"; // si segnala solo il caso certo, e serve un annuncio
    $("segnala-testo").hidden = true;
    mostraScheda(principioDi(ultimo.principio), "posto-scheda-risultato");
    r.focus({ preventScroll: true }); r.scrollIntoView({ behavior: liscio(), block: "start" });
  });
  $("annuncio").addEventListener("input", function () { $("errore").textContent = ""; });
  $("sito").addEventListener("input", function () { $("errore-sito").textContent = ""; });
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
    l.hidden = false;
  }
  // distanza in linea d'aria, in km (formula dell'emisenoverso)
  function distanza(lat1, lon1, lat2, lon2) {
    var r = Math.PI / 180, a = Math.sin((lat2 - lat1) * r / 2), b = Math.sin((lon2 - lon1) * r / 2);
    return 12742 * Math.asin(Math.sqrt(a * a + Math.cos(lat1 * r) * Math.cos(lat2 * r) * b * b));
  }
  function km(d) { return d < 1 ? Math.round(d * 1000) + " m" : (d < 10 ? d.toFixed(1).replace(".", ",") : Math.round(d)) + " km"; }
  // sito ufficiale: prima un avviso, nella pagina e senza finestre, che si sta lasciando VeriMed
  var contaSiti = 0;
  function sitoEsterno(f) {
    var box = document.createElement("div"), id = "lascia-" + (++contaSiti);
    var apri = document.createElement("button"); apri.type = "button"; apri.className = "secondario";
    apri.textContent = "Visita il sito ufficiale"; apri.setAttribute("aria-expanded", "false"); apri.setAttribute("aria-controls", id);
    var avviso = document.createElement("div"); avviso.className = "avviso-esterno"; avviso.id = id; avviso.hidden = true;
    var testo = document.createElement("p");
    testo.innerHTML = "<strong>Stai lasciando VeriMed.</strong> "; testo.appendChild(document.createTextNode("Il sito di " + f.nome + " si apre in una nuova pagina. VeriMed non è responsabile dei suoi contenuti."));
    var vai = document.createElement("a"); vai.className = "bottone primario"; vai.href = f.url; vai.target = "_blank"; vai.rel = "noopener noreferrer";
    vai.textContent = "Continua su " + f.sito;
    var resta = document.createElement("button"); resta.type = "button"; resta.className = "secondario"; resta.textContent = "Resta su VeriMed";
    function chiudi() { avviso.hidden = true; apri.hidden = false; apri.setAttribute("aria-expanded", "false"); }
    apri.addEventListener("click", function () { avviso.hidden = false; apri.hidden = true; apri.setAttribute("aria-expanded", "true"); vai.focus(); });
    resta.addEventListener("click", function () { chiudi(); apri.focus(); });
    vai.addEventListener("click", function () { setTimeout(chiudi, 300); });
    avviso.appendChild(testo); avviso.appendChild(vai); avviso.appendChild(resta);
    box.appendChild(apri); box.appendChild(avviso);
    return box;
  }
  // una farmacia: nome, distanza (se nota), indirizzo, tipo, "Portami qui" e sito ufficiale con avviso
  function cartaFarmacia(f, d) {
    var li = document.createElement("li");
    var testa = document.createElement("div"); testa.className = "vicina-testa";
    var nome = document.createElement("strong"); nome.textContent = f.nome; testa.appendChild(nome);
    if (typeof d === "number") { var dist = document.createElement("span"); dist.className = "vicina-km"; dist.textContent = km(d); testa.appendChild(dist); }
    var dove = document.createElement("p"); dove.textContent = f.indirizzo + ", " + f.comune + " (" + f.regione + ")";
    var tipo = document.createElement("p"); tipo.className = "nota";
    tipo.textContent = (f.farmacia ? "Farmacia" : "Parafarmacia: solo farmaci senza ricetta") + ". Sito autorizzato: " + f.sito;
    var vai = document.createElement("a"); vai.className = "bottone primario"; vai.target = "_blank"; vai.rel = "noopener";
    vai.href = "https://www.google.com/maps/dir/?api=1&destination=" + f.lat + "," + f.lon;
    vai.textContent = "Portami qui"; vai.setAttribute("aria-label", "Portami qui: " + f.nome + ", apre Google Maps in una nuova pagina");
    li.appendChild(testa); li.appendChild(dove); li.appendChild(tipo); li.appendChild(vai); li.appendChild(sitoEsterno(f));
    return li;
  }
  // le 3 farmacie autorizzate più vicine, calcolate sul telefono
  function vicine(lat, lon) {
    var elenco = (window.FARMACIE || []).filter(function (f) { return typeof f.lat === "number"; }).map(function (f) {
      return { f: f, d: distanza(lat, lon, f.lat, f.lon) };
    }).sort(function (a, b) { return a.d - b.d; }).slice(0, 3);
    var ol = $("vicine"); ol.textContent = "";
    elenco.forEach(function (x) { ol.appendChild(cartaFarmacia(x.f, x.d)); });
      ol.hidden = !elenco.length;
    var lontana = elenco.length && elenco[0].d > 30;
    $("vicine-nota").hidden = !lontana;
    $("vicine-nota").textContent = lontana ? "Nel nostro elenco di prova non ci sono venditori vicino a te. Per le altre farmacie usa la mappa qui sotto." : "";
  }
  $("farmacia-cerca").addEventListener("click", function () {
    if (!navigator.geolocation) { $("farmacia-esito").textContent = "Non riesco a leggere la posizione. Apri la mappa e cerca la tua zona."; mappa(); return; }
    $("farmacia-esito").textContent = "Cerco la tua posizione...";
    navigator.geolocation.getCurrentPosition(function (pos) {
      $("farmacia-esito").textContent = "Ecco le farmacie autorizzate più vicine a te.";
      vicine(pos.coords.latitude, pos.coords.longitude);
      mappa(pos.coords.latitude, pos.coords.longitude);
      $("vicine").scrollIntoView({ behavior: liscio(), block: "start" });
    }, function () {
      $("farmacia-esito").textContent = "Posizione non disponibile. Apri la mappa e cerca la tua zona.";
      mappa();
    }, { timeout: 8000 });
  });

  // ---------- farmacie: ricerca per regione e nome, tutto sul telefono ----------
  var FARM = window.FARMACIE || [];
  FARM.map(function (f) { return f.regione; }).filter(function (r, i, a) { return r && a.indexOf(r) === i; }).sort()
    .forEach(function (r) { var o = document.createElement("option"); o.value = r; o.textContent = r; $("f-regione").appendChild(o); });
  function cercaFarmacie() {
    var reg = $("f-regione").value, q = norm($("f-nome").value.trim());
    var trovate = FARM.filter(function (f) {
      return (!reg || f.regione === reg) && (!q || norm(f.nome + " " + f.comune + " " + f.provincia + " " + f.sito + " " + f.indirizzo).indexOf(q) >= 0);
    }).sort(function (a, b) { return (a.regione + a.comune + a.nome).localeCompare(b.regione + b.comune + b.nome, "it"); });
    var ol = $("f-risultati"); ol.textContent = "";
    trovate.forEach(function (f) { ol.appendChild(cartaFarmacia(f)); });
    $("f-conteggio").textContent = trovate.length === 0 ? "Nessuna farmacia trovata. Prova con un'altra regione o un altro nome."
      : (trovate.length === 1 ? "1 farmacia trovata." : trovate.length + " farmacie trovate.");
  }
  function norm(s) { return (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
  $("f-regione").addEventListener("change", cercaFarmacie);
  $("f-nome").addEventListener("input", cercaFarmacie);
  $("form-farmacie").addEventListener("submit", function (e) { e.preventDefault(); cercaFarmacie(); });
  cercaFarmacie();

  // ---------- info sul medicinale ----------
  $("form-med").addEventListener("submit", function (e) {
    e.preventDefault();
    var testo = $("med-nome").value.trim();
    if (!testo) { $("med-errore").textContent = "Scrivi prima il nome del farmaco o del principio attivo."; $("med-nome").focus(); return; }
    var p = principioDi(Regole.valuta(testo, "").principio);
    ultimoMed = p || null;
    $("med-errore").textContent = p ? "" : "Non trovo \"" + testo + "\" nel nostro elenco. Prova con il principio attivo, scritto sulla confezione sotto il nome, oppure chiedi al farmacista.";
    mostraScheda(ultimoMed, "posto-scheda-med");
    if (p) { apriRicercaMed(false); $("scheda").scrollIntoView({ behavior: liscio(), block: "start" }); }
    else $("med-nome").focus();
  });
  // dopo una ricerca riuscita il modulo si chiude: resta un pulsante per una seconda ricerca
  function apriRicercaMed(aperta) {
    $("med-cerca").hidden = !aperta;
    $("med-riapri").hidden = false;
    $("med-riapri").setAttribute("aria-expanded", String(aperta));
  }
  $("med-riapri").addEventListener("click", function () {
    var apri = $("med-cerca").hidden;
    apriRicercaMed(apri);
    if (apri) { $("med-nome").focus(); $("med-nome").select(); }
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
  // ---------- accessibilità: testo, contrasto, leggibilità, lettura ad alta voce ----------
  var SCALE = [1, 1.15, 1.3, 1.5];            // mai sotto la dimensione attuale (CLAUDE.md, sezione 9)
  var pref = { scala: 1, contrasto: false, leggibile: false };
  try { var salvate = JSON.parse(localStorage.getItem("verimed-a11y") || "{}"); for (var k in salvate) pref[k] = salvate[k]; } catch (e) {}
  function applica() {
    var h = document.documentElement;
    h.style.fontSize = (112.5 * pref.scala) + "%";
    h.classList.toggle("contrasto", !!pref.contrasto); h.classList.toggle("leggibile", !!pref.leggibile);
    $("contrasto").setAttribute("aria-pressed", String(!!pref.contrasto));
    $("leggibile").setAttribute("aria-pressed", String(!!pref.leggibile));
    var i = SCALE.indexOf(pref.scala);
    $("testo-meno").disabled = i <= 0; $("testo-piu").disabled = i >= SCALE.length - 1;
    $("testo-normale").setAttribute("aria-pressed", String(i === 0));
    try { localStorage.setItem("verimed-a11y", JSON.stringify(pref)); } catch (e) {}
  }
  function scala(passo) {
    var i = Math.max(0, SCALE.indexOf(pref.scala)); pref.scala = SCALE[Math.min(SCALE.length - 1, Math.max(0, i + passo))]; applica();
  }
  if (SCALE.indexOf(pref.scala) < 0) pref.scala = 1;
  $("testo-meno").addEventListener("click", function () { scala(-1); });
  $("testo-piu").addEventListener("click", function () { scala(1); });
  $("testo-normale").addEventListener("click", function () { pref.scala = 1; applica(); });
  $("contrasto").addEventListener("click", function () { pref.contrasto = !pref.contrasto; applica(); });
  $("leggibile").addEventListener("click", function () { pref.leggibile = !pref.leggibile; applica(); });
  applica();
  function misuraTestata() { document.documentElement.style.setProperty("--testata", document.querySelector(".testata").offsetHeight + "px"); }
  window.addEventListener("resize", misuraTestata);
  [$("testo-meno"), $("testo-normale"), $("testo-piu"), $("leggibile")].forEach(function (b) { b.addEventListener("click", misuraTestata); });
  misuraTestata();

  // Lettura ad alta voce con la voce del telefono. Legge solo i testi dell'app: i campi in cui l'utente
  // scrive o incolla (annuncio, sito) non vengono mai letti. Preferisce le voci che funzionano sul dispositivo.
  var voce = window.speechSynthesis, parla = false;
  function voceItaliana() {
    var tutte = voce.getVoices().filter(function (v) { return /^it/i.test(v.lang); });
    return tutte.filter(function (v) { return v.localService; })[0] || tutte[0] || null;
  }
  function statoLettura(attiva) { parla = attiva; $("leggi-testo").textContent = attiva ? "Ferma la lettura" : "Leggi ad alta voce";
    $("leggi-icona").setAttribute("href", attiva ? "#i-ferma" : "#i-voce"); $("leggi").title = $("leggi-testo").textContent; $("leggi").setAttribute("aria-pressed", String(attiva)); }
  function fermaLettura() { if (voce) voce.cancel(); statoLettura(false); }
  function leggiTesto(testo, quando) {
    voce.cancel();
    var pezzi = testo.replace(/([.!?:])\s+/g, "$1\n").split(/\n+/).map(function (s) { return s.trim(); }).filter(Boolean);
    var v = voceItaliana(); statoLettura(true);
    pezzi.forEach(function (s, n) {
      var u = new SpeechSynthesisUtterance(s); u.lang = "it-IT"; u.rate = 0.95; if (v) u.voice = v;
      if (n === pezzi.length - 1) u.onend = function () { fermaLettura(); if (quando) quando(); };
      voce.speak(u);
    });
  }
  function testoVisibile(radice) {
    var copia = radice.cloneNode(true);
    copia.querySelectorAll("textarea, input, button, svg, .sr, [hidden], [data-non-leggere]").forEach(function (n) { n.remove(); });
    // innerText ignora il CSS sulle copie fuori pagina: usiamo il testo e togliamo gli spazi in eccesso
    return copia.textContent.replace(/[ \t]+/g, " ").replace(/\s*\n\s*/g, "\n").trim();
  }
  window.leggiAdAltaVoce = leggiTesto;   // usato anche dalla scheda del farmaco
  if (voce && window.SpeechSynthesisUtterance) {
    $("leggi").hidden = false;
    $("leggi").addEventListener("click", function () {
      if (parla) { fermaLettura(); return; }
      var vista = document.querySelector(".vista:not([hidden])");
      if (vista) leggiTesto(testoVisibile(vista));
    });
    window.addEventListener("hashchange", fermaLettura);
  }

  // ---------- installazione sul telefono: nota in basso, non modale ----------
  // Chrome e Android: il nostro pulsante al posto del suggerimento automatico, che spesso non compare.
  // iPhone: non esiste un pulsante, spieghiamo il passaggio da Condividi.
  // Chi la chiude non la rivede per 7 giorni (salvato sul telefono, con try/catch).
  var richiesta = null, SETTE_GIORNI = 7 * 24 * 3600 * 1000;
  var installata = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
  function rimandata() { try { return Date.now() - Number(localStorage.getItem("verimed-installa-no") || 0) < SETTE_GIORNI; } catch (e) { return false; } }
  function mostraNota(cosa) {
    if (installata || rimandata() || !$("nuova-versione").hidden) return;
    ["installa-btn", "installa-android", "installa-ios"].forEach(function (id) { $(id).hidden = id !== cosa; });
    setTimeout(function () { if ($("nuova-versione").hidden) $("installa").hidden = false; }, 2500);  // dopo un attimo, non subito
  }
  function chiudiNota(ricorda) {
    $("installa").hidden = true;
    if (ricorda) { try { localStorage.setItem("verimed-installa-no", String(Date.now())); } catch (e) { /* senza memoria: si ripresenterà */ } }
  }
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); richiesta = e; mostraNota("installa-btn"); });
  $("installa-btn").addEventListener("click", function () {
    if (!richiesta) return;
    richiesta.prompt();
    richiesta.userChoice.then(function (scelta) { richiesta = null; chiudiNota(scelta.outcome !== "accepted"); });
  });
  $("installa-chiudi").addEventListener("click", function () { chiudiNota(true); });
  $("installa-dopo").addEventListener("click", function () { chiudiNota(true); });
  window.addEventListener("appinstalled", function () { installata = true; chiudiNota(false); });
  if (/iphone|ipad|ipod/i.test(navigator.userAgent)) mostraNota("installa-ios");
  else if (/android/i.test(navigator.userAgent)) setTimeout(function () { if (!richiesta) mostraNota("installa-android"); }, 3000);

  // Quando pubblichiamo una versione nuova (VERSIONE in sw.js), chi ha l'app aperta vede un avviso, non una finestra.
  $("aggiorna").addEventListener("click", function () { location.reload(); });
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
    window.addEventListener("load", function () {
      var avevaVersione = !!navigator.serviceWorker.controller; // al primo avvio non c'è niente da aggiornare
      navigator.serviceWorker.addEventListener("controllerchange", function () {
        if (avevaVersione) { $("nuova-versione").hidden = false; $("installa").hidden = true; }
        avevaVersione = true;
      });
      navigator.serviceWorker.register("sw.js").then(function (reg) {
        setInterval(function () { reg.update(); }, 5 * 60 * 1000);    // controlla ogni 5 minuti
        document.addEventListener("visibilitychange", function () { if (!document.hidden) reg.update(); });
      });
    });
  }
})();
