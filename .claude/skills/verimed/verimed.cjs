#!/usr/bin/env node
// VeriMed da riga di comando: usa gli stessi file dell'app (dati.js, farmacie.js, nomi.js, regole.js),
// caricati in un contesto isolato, così funziona anche se una cartella superiore ha "type": "module".
// Nessuna chiamata di rete: tutto gira in locale.
//
//   node verimed.cjs sito <indirizzo o link dell'annuncio>
//   node verimed.cjs farmaco <nome del farmaco o principio attivo>
//   node verimed.cjs farmacie <comune, regione, nome o sito>
//   node verimed.cjs vicine <latitudine> <longitudine>
//   node verimed.cjs principi
//
// Aggiungi --json per l'uscita grezza.
"use strict";
var fs = require("fs"), path = require("path"), vm = require("vm");

var RADICE = path.resolve(__dirname, "..", "..", "..");
var ctx = { console: console };
ctx.window = ctx;
vm.createContext(ctx);
["dati.js", "farmacie.js", "nomi.js", "regole.js"].forEach(function (f) {
  vm.runInContext(fs.readFileSync(path.join(RADICE, f), "utf8"), ctx, { filename: f });
});
var D = ctx.DATI, F = ctx.FARMACIE, R = ctx.Regole;

var argv = process.argv.slice(2), json = argv.indexOf("--json") >= 0;
argv = argv.filter(function (a) { return a !== "--json"; });
var comando = argv[0], resto = argv.slice(1).join(" ").trim();

function senzaGrassetto(s) { return String(s || "").replace(/\*/g, ""); }
function norm(t) { return (t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }
function principio(nome) { return D.principi.filter(function (p) { return p.nome === nome; })[0]; }

function stampaEsito(e) {
  var p = e.principio ? principio(e.principio) : null;
  var out = {
    esito: e.colore, motivo: e.motivo, titolo: e.titolo,
    perche: senzaGrassetto(e.perche), fare: senzaGrassetto(e.fare),
    principio: e.principio || null, dominio: e.dominio || null,
    scheda: p ? { uso: p.uso || null, ricetta: p.ricetta ? "sì" : (p.misto ? "dipende dalla confezione" : "no"),
      foglietto: p.scheda && p.scheda.indexOf("https://") === 0 ? p.scheda : null, sintesi: p.sintesi || null } : null
  };
  if (json) return console.log(JSON.stringify(out, null, 2));
  var icona = { rosso: "ROSSO", verde: "VERDE", neutro: "NEUTRO" }[e.colore];
  console.log(icona + ": " + out.titolo);
  console.log("Perché: " + out.perche);
  console.log("Cosa fare: " + out.fare);
  if (out.scheda) {
    console.log("Principio attivo: " + out.principio + (out.scheda.uso ? " (" + out.scheda.uso + ")" : "") + ". Ricetta: " + out.scheda.ricetta + ".");
    if (out.scheda.foglietto) console.log("Foglietto ufficiale AIFA: " + out.scheda.foglietto);
    if (out.scheda.sintesi) console.log("Sintesi del foglietto in parole semplici disponibile (usa --json per leggerla).");
  }
}

function stampaFarmacie(lista, conDistanza) {
  if (json) return console.log(JSON.stringify(lista, null, 2));
  if (!lista.length) return console.log("Nessuna farmacia nell'elenco della demo (" + F.length + " venditori autorizzati).");
  lista.forEach(function (f) {
    console.log("- " + f.nome + " (" + (f.farmacia ? "farmacia" : "parafarmacia") + "), " + f.indirizzo + ", " + f.comune +
      " (" + f.provincia + ", " + f.regione + ")" + (conDistanza ? ", " + f.km + " km in linea d'aria" : "") +
      ". Sito autorizzato: " + f.sito + ". Percorso: https://www.google.com/maps/dir/?api=1&destination=" + f.lat + "," + f.lon);
  });
}

function distanza(lat1, lon1, lat2, lon2) {
  var r = Math.PI / 180, a = Math.sin((lat2 - lat1) * r / 2), b = Math.sin((lon2 - lon1) * r / 2);
  return 12742 * Math.asin(Math.sqrt(a * a + Math.cos(lat1 * r) * Math.cos(lat2 * r) * b * b));
}

var AIUTO = "Uso: verimed.cjs sito <link> | farmaco <nome> | farmacie <testo> | vicine <lat> <lon> | principi  [--json]";

if (comando === "sito") {
  if (!resto) { console.error("Scrivi l'indirizzo del sito o il link dell'annuncio."); process.exit(2); }
  stampaEsito(R.valutaSito(resto));
} else if (comando === "farmaco") {
  if (!resto) { console.error("Scrivi il nome del farmaco o del principio attivo."); process.exit(2); }
  stampaEsito(R.valutaFarmaco(resto));
} else if (comando === "farmacie") {
  var q = norm(resto);
  stampaFarmacie(F.filter(function (f) {
    return !q || [f.nome, f.comune, f.provincia, f.regione, f.sito].some(function (v) { return norm(v).indexOf(q) >= 0; });
  }), false);
} else if (comando === "vicine") {
  var lat = parseFloat(argv[1]), lon = parseFloat(argv[2]);
  if (isNaN(lat) || isNaN(lon)) { console.error("Servono latitudine e longitudine, per esempio: vicine 41.9 12.5"); process.exit(2); }
  stampaFarmacie(F.map(function (f) {
    var c = {}; for (var k in f) c[k] = f[k]; c.km = Math.round(distanza(lat, lon, f.lat, f.lon) * 10) / 10; return c;
  }).sort(function (a, b) { return a.km - b.km; }).slice(0, 3), true);
} else if (comando === "principi") {
  var elenco = D.principi.map(function (p) { return { nome: p.nome, ricetta: p.ricetta, misto: !!p.misto, uso: p.uso, sintesi: !!p.sintesi }; });
  if (json) console.log(JSON.stringify(elenco, null, 2));
  else elenco.forEach(function (p) { console.log("- " + p.nome + ": " + (p.ricetta ? "con ricetta" : (p.misto ? "dipende dalla confezione" : "senza ricetta")) + (p.uso ? ", " + p.uso : "") + (p.sintesi ? ", sintesi del foglietto" : "")); });
} else {
  console.error(AIUTO); process.exit(2);
}
