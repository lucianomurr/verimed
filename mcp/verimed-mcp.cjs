#!/usr/bin/env node
// Server MCP locale di VeriMed (stdio, JSON-RPC 2.0, nessuna dipendenza, nessuna chiamata di rete).
// Usa gli stessi file dell'app: dati.js, farmacie.js, nomi.js, regole.js nella cartella sopra questa.
// Avvio: node mcp/verimed-mcp.cjs   (lo avvia il client MCP, per esempio Claude Code o Claude Desktop)
"use strict";
var fs = require("fs"), path = require("path"), vm = require("vm"), readline = require("readline");

var RADICE = process.env.VERIMED_DIR || path.resolve(__dirname, "..");
function carica() { // ricarica i file a ogni chiamata: se cambiano dati o regole, il server è già aggiornato
  var ctx = {}; ctx.window = ctx; vm.createContext(ctx);
  ["dati.js", "farmacie.js", "nomi.js", "regole.js"].forEach(function (f) {
    vm.runInContext(fs.readFileSync(path.join(RADICE, f), "utf8"), ctx, { filename: f });
  });
  return { D: ctx.DATI, F: ctx.FARMACIE, R: ctx.Regole };
}

function senzaGrassetto(s) { return String(s || "").replace(/\*/g, ""); }
function norm(t) { return (t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }
function distanza(lat1, lon1, lat2, lon2) {
  var r = Math.PI / 180, a = Math.sin((lat2 - lat1) * r / 2), b = Math.sin((lon2 - lon1) * r / 2);
  return 12742 * Math.asin(Math.sqrt(a * a + Math.cos(lat1 * r) * Math.cos(lat2 * r) * b * b));
}
function esito(e, D) {
  var p = e.principio ? D.principi.filter(function (x) { return x.nome === e.principio; })[0] : null;
  return {
    esito: e.colore, motivo: e.motivo, titolo: e.titolo, perche: senzaGrassetto(e.perche), fare: senzaGrassetto(e.fare),
    principio_attivo: e.principio || null, dominio: e.dominio || null,
    scheda: p ? { uso: p.uso || null, ricetta: p.ricetta ? "sì" : (p.misto ? "dipende dalla confezione" : "no"),
      foglietto_ufficiale_aifa: p.scheda && p.scheda.indexOf("https://") === 0 ? p.scheda : null,
      sintesi_del_foglietto: p.sintesi || null } : null
  };
}
function farmacia(f, km) {
  var o = { nome: f.nome, tipo: f.farmacia ? "farmacia" : "parafarmacia", indirizzo: f.indirizzo, comune: f.comune,
    provincia: f.provincia, regione: f.regione, sito_autorizzato: f.sito, url: f.url,
    percorso: "https://www.google.com/maps/dir/?api=1&destination=" + f.lat + "," + f.lon };
  if (km !== undefined) o.km_in_linea_d_aria = km;
  return o;
}

var ISTRUZIONI = "VeriMed applica regole fisse ai dati ufficiali (Open Data AIFA, elenco dei venditori online autorizzati del Ministero della Salute). " +
  "Riporta esito, titolo, perché e cosa fare come li danno gli strumenti, senza cambiare il colore. " +
  "Rosso ha tre significati: farmaco con ricetta (certo), venditore non nell'elenco (elenco della demo parziale), farmaco non riconosciuto (non si può confermare): non dire 'illegale' o 'non autorizzato' nei casi incerti. " +
  "Verde significa solo 'vendita consentita secondo le regole di VeriMed': mai 'sito sicuro' o 'farmaco garantito'. " +
  "Nomina solo il principio attivo, mai nomi commerciali o aziende farmaceutiche, nemmeno ripetendo quelli dell'utente. " +
  "Non fare diagnosi, non consigliare farmaci, non dare dosi: rimanda a medico e farmacista, per le emergenze al 112.";

var STRUMENTI = [
  { name: "verifica_sito",
    description: "Controlla un sito o il link completo di un annuncio di farmaci: è nell'elenco dei venditori online autorizzati? Se nel link c'è un farmaco, controlla anche se richiede la ricetta (la ricetta viene prima del sito).",
    inputSchema: { type: "object", properties: { sito: { type: "string", description: "Indirizzo del sito (nome-del-sito.it) o link completo dell'annuncio" } }, required: ["sito"] },
    esegui: function (a, m) { return esito(m.R.valutaSito(String(a.sito || "")), m.D); } },
  { name: "verifica_farmaco",
    description: "Controlla un farmaco o principio attivo: si può comprare online o serve la ricetta? Restituisce anche a cosa serve, il link al foglietto ufficiale AIFA e, quando c'è, la sintesi del foglietto in parole semplici.",
    inputSchema: { type: "object", properties: { farmaco: { type: "string", description: "Nome del farmaco o del principio attivo" } }, required: ["farmaco"] },
    esegui: function (a, m) { return esito(m.R.valutaFarmaco(String(a.farmaco || "")), m.D); } },
  { name: "cerca_farmacie",
    description: "Cerca farmacie e parafarmacie autorizzate alla vendita online per comune, provincia, regione, nome o sito.",
    inputSchema: { type: "object", properties: { testo: { type: "string", description: "Comune, provincia, regione, nome o sito. Vuoto = tutte" } } },
    esegui: function (a, m) {
      var q = norm(a.testo);
      var l = m.F.filter(function (f) { return !q || [f.nome, f.comune, f.provincia, f.regione, f.sito].some(function (v) { return norm(v).indexOf(q) >= 0; }); });
      return { trovate: l.length, totale_elenco_demo: m.F.length, farmacie: l.map(function (f) { return farmacia(f); }) };
    } },
  { name: "farmacie_vicine",
    description: "Le 3 farmacie autorizzate alla vendita online più vicine a una posizione (distanza in linea d'aria). La posizione non viene salvata.",
    inputSchema: { type: "object", properties: { lat: { type: "number" }, lon: { type: "number" } }, required: ["lat", "lon"] },
    esegui: function (a, m) {
      var lat = Number(a.lat), lon = Number(a.lon);
      if (!isFinite(lat) || !isFinite(lon)) throw new Error("Servono latitudine e longitudine numeriche.");
      return m.F.map(function (f) { return { f: f, km: Math.round(distanza(lat, lon, f.lat, f.lon) * 10) / 10 }; })
        .sort(function (x, y) { return x.km - y.km; }).slice(0, 3).map(function (x) { return farmacia(x.f, x.km); });
    } },
  { name: "elenco_principi",
    description: "I principi attivi che VeriMed conosce, con ricetta sì/no e a cosa servono.",
    inputSchema: { type: "object", properties: {} },
    esegui: function (a, m) {
      return m.D.principi.map(function (p) { return { nome: p.nome, ricetta: p.ricetta ? "sì" : (p.misto ? "dipende dalla confezione" : "no"), uso: p.uso || null, sintesi_del_foglietto: !!p.sintesi }; });
    } }
];

function rispondi(id, result, error) {
  var msg = { jsonrpc: "2.0", id: id };
  if (error) msg.error = error; else msg.result = result;
  process.stdout.write(JSON.stringify(msg) + "\n");
}

function gestisci(m) {
  if (m.id === undefined || m.id === null) return; // notifiche (es. notifications/initialized): nessuna risposta
  if (m.method === "initialize") {
    return rispondi(m.id, {
      protocolVersion: (m.params && m.params.protocolVersion) || "2025-06-18",
      capabilities: { tools: {} },
      serverInfo: { name: "verimed", version: "1.0.0" },
      instructions: ISTRUZIONI
    });
  }
  if (m.method === "ping") return rispondi(m.id, {});
  if (m.method === "tools/list") {
    return rispondi(m.id, { tools: STRUMENTI.map(function (s) { return { name: s.name, description: s.description, inputSchema: s.inputSchema }; }) });
  }
  if (m.method === "tools/call") {
    var s = STRUMENTI.filter(function (x) { return x.name === (m.params && m.params.name); })[0];
    if (!s) return rispondi(m.id, null, { code: -32602, message: "Strumento sconosciuto: " + (m.params && m.params.name) });
    try {
      var r = s.esegui((m.params && m.params.arguments) || {}, carica());
      return rispondi(m.id, { content: [{ type: "text", text: JSON.stringify(r, null, 2) }] });
    } catch (e) {
      return rispondi(m.id, { content: [{ type: "text", text: "Errore: " + e.message }], isError: true });
    }
  }
  rispondi(m.id, null, { code: -32601, message: "Metodo non supportato: " + m.method });
}

readline.createInterface({ input: process.stdin }).on("line", function (riga) {
  if (!riga.trim()) return;
  var m;
  try { m = JSON.parse(riga); } catch (e) { return rispondi(null, null, { code: -32700, message: "JSON non valido" }); }
  try { gestisci(m); } catch (e) { process.stderr.write("verimed-mcp: " + e.stack + "\n"); }
});
