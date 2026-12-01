// Esegui con: node test/regole.test.js
const assert = require("assert");
const DATI = require("../dati.js");
const { valuta, trovaDominio } = require("../regole.js")(DATI);
const colori = new Set();

// 1. Palestra e verifica non devono contraddirsi: verde se e solo se l'annuncio è consentito.
for (const a of DATI.annunci) {
  const r = valuta(a.testo, ""); colori.add(r.colore);
  assert.strictEqual(r.colore === "verde", a.legale, "Incoerenza su: " + a.testo);
}
// 2. Con ricetta è sempre rosso, anche se il sito è in elenco.
let r = valuta("ATORVASTATINA 20 mg", "farmacia-verde-esempio.it");
assert.strictEqual(r.colore, "rosso"); assert.strictEqual(r.motivo, "ricetta");
// 3. Senza ricetta: verde solo con sito in elenco. Senza sito o con sito non in elenco: rosso per il venditore.
assert.strictEqual(valuta("paracetamolo", "www.farmacia-verde-esempio.it").colore, "verde");
r = valuta("Paracetamolo", ""); assert.strictEqual(r.colore, "rosso"); assert.strictEqual(r.motivo, "venditore");
assert.strictEqual(valuta("paracetamolo", "super-offerte-esempio.it").motivo, "venditore");
// 4. Farmaco non riconosciuto: rosso, mai verde, e il testo non dice che è illegale.
r = valuta("vitamina miracolosa", "farmacia-verde-esempio.it");
assert.strictEqual(r.colore, "rosso"); assert.strictEqual(r.motivo, "sconosciuto");
assert.ok(!/illegal|illecit|vietat/i.test(r.perche));
// 5. Il dominio si legge anche dal testo, senza www.
assert.strictEqual(trovaDominio("compra su www.super-offerte-esempio.it oggi"), "super-offerte-esempio.it");
// 6. Regolamento: solo domini simulati nei dati.
for (const d of DATI.whitelist) assert.ok(d.endsWith("-esempio.it"), "Dominio non simulato: " + d);
// 7. Principio attivo "misto": verde solo dal venditore in elenco, con l'avviso sulla ricetta.
const D2 = { principi: [{ nome: "ibuprofene", ricetta: false, misto: true }], whitelist: ["farmacia-verde-esempio.it"], annunci: [] };
const R2 = require("../regole.js")(D2);
assert.strictEqual(R2.valuta("ibuprofene", "").colore, "rosso");
const v = R2.valuta("ibuprofene", "farmacia-verde-esempio.it");
assert.strictEqual(v.colore, "verde"); assert.ok(/ricetta/.test(v.fare));
// 8. Per i farmaci esistono solo due colori.
for (const t of ["", "x", "tramadolo", "ibuprofene parafarmacia-sole-esempio.it"]) colori.add(valuta(t, "").colore);
assert.deepStrictEqual([...colori].sort(), ["rosso", "verde"]);
// 9. Un integratore senza principi attivi noti non riceve un verdetto: esito neutro.
r = valuta("Integratore di magnesio e potassio, 30 bustine", "");
assert.strictEqual(r.colore, "neutro"); assert.strictEqual(r.motivo, "integratore");
// 10. Un "integratore" che dichiara un principio attivo con ricetta è rosso.
assert.strictEqual(valuta("integratore naturale con sildenafil", "").motivo, "ricetta");
// 11. Farmacie autorizzate: coordinate valide in Italia, nessuna partita IVA o dato di persona.
const FARMACIE = require("../farmacie.js");
assert.ok(FARMACIE.length > 0);
for (const f of FARMACIE) {
  assert.deepStrictEqual(Object.keys(f).sort(), ["comune", "farmacia", "indirizzo", "lat", "lon", "nome", "provincia", "regione", "sito", "url"], "Campi inattesi: " + f.nome);
  assert.ok(/^https?:\/\//.test(f.url), "Indirizzo del sito non valido: " + f.nome);
  assert.ok(f.lat > 35 && f.lat < 48 && f.lon > 6 && f.lon < 19, "Coordinate fuori dall'Italia: " + f.nome);
}
// 12. I siti delle farmacie autorizzate (farmacie.js) valgono come venditori in elenco.
const R3 = require("../regole.js")(DATI, FARMACIE);
const sito = FARMACIE[0].sito;
assert.strictEqual(R3.valuta("ibuprofene 200 mg", "https://www." + sito).colore, "verde");
assert.strictEqual(R3.valuta("atorvastatina", sito).motivo, "ricetta");  // la ricetta vince su qualunque sito
assert.strictEqual(R3.valuta("ibuprofene", "sito-qualunque-esempio.it").motivo, "venditore");
// 13. Varianti di scrittura del principio attivo.
assert.strictEqual(R3.valuta("paracetamol 500", sito).principio, "paracetamolo");
assert.strictEqual(R3.valuta("Ibuprofen 400mg", sito).principio, "ibuprofene");
assert.strictEqual(R3.valuta("acido acetil salicilico", sito).principio, "acido acetilsalicilico");
assert.strictEqual(R3.valuta("vitamina miracolosa", sito).motivo, "sconosciuto");
// 14. I tre rossi hanno titoli diversi: farmaco sconosciuto, sito mancante, sito non in elenco.
const titoli = new Set([valuta("vitamina", "").titolo, valuta("paracetamolo", "").titolo, valuta("paracetamolo", "super-offerte-esempio.it").titolo]);
assert.strictEqual(titoli.size, 3);
// 15. Nomi commerciali scritti dall'utente: si riconoscono, ma la risposta nomina solo il principio attivo.
const NOMI = require("../nomi.js");
const R4 = require("../regole.js")(DATI, FARMACIE, NOMI);
for (const [marchio, principio] of Object.entries(NOMI).slice(0, 50)) {
  const e = R4.valuta(marchio + " 500 mg", sito);
  assert.strictEqual(e.principio, principio, marchio);
  assert.ok(!new RegExp("\\b" + marchio + "\\b", "i").test(e.titolo + " " + e.perche + " " + e.fare), "Nome commerciale nella risposta: " + marchio);
}
// a parola intera: un nome dentro un'altra parola non conta
const unNome = Object.keys(NOMI).find(k => !k.includes(" "));
assert.strictEqual(R4.valuta("x" + unNome + "x", sito).motivo, "sconosciuto");
// gli annunci della palestra restano coerenti anche con i nomi commerciali attivi
for (const a of DATI.annunci) assert.strictEqual(R4.valuta(a.testo, "").colore === "verde", a.legale, a.testo);
// 16. Solo il farmaco: con ricetta rosso, senza ricetta verde con rimando alle farmacie, sconosciuto rosso.
assert.strictEqual(R4.valutaFarmaco("atorvastatina").colore, "rosso");
assert.strictEqual(R4.valutaFarmaco("atorvastatina").motivo, "ricetta");
assert.strictEqual(R4.valutaFarmaco("paracetamolo").colore, "verde");
assert.ok(/Trova una farmacia/.test(R4.valutaFarmaco("paracetamolo").fare));
assert.strictEqual(R4.valutaFarmaco("pillola magica").motivo, "sconosciuto");
assert.strictEqual(R4.valutaFarmaco("tirzepatide").motivo, "ricetta"); // aggiunto il 1 dicembre, tutte le confezioni con ricetta
assert.strictEqual(R4.valutaFarmaco("integratore di magnesio").colore, "neutro");
// 17. Solo il sito: in elenco verde, fuori elenco rosso senza dire "non autorizzato", vuoto rosso.
assert.strictEqual(R4.valutaSito("https://www." + FARMACIE[0].sito + "/carrello").colore, "verde");
assert.ok(R4.valutaSito(FARMACIE[0].sito).perche.indexOf(FARMACIE[0].nome) >= 0);
assert.strictEqual(R4.valutaSito("farmacia-verde-esempio.it").colore, "verde");
const fuori = R4.valutaSito("super-offerte-esempio.it");
assert.strictEqual(fuori.colore, "rosso");
assert.ok(!/non è autorizzat|illegal/i.test(fuori.perche + fuori.fare));
assert.strictEqual(R4.valutaSito("boh").titolo, "Manca il sito del venditore");
// i testi non promettono sicurezza
for (const e of [R4.valutaSito(FARMACIE[0].sito), R4.valutaFarmaco("paracetamolo")]) assert.ok(!/sicur|garantit/i.test(e.titolo + e.perche + e.fare));
// 18. Link completo dell'annuncio nel campo del sito: il farmaco nel link conta, la ricetta prima del sito.
assert.strictEqual(R4.valutaSito("https://www.super-offerte-esempio.it/atorvastatina-senza-ricetta").motivo, "ricetta");
assert.strictEqual(R4.valutaSito("https://www." + FARMACIE[0].sito + "/prodotti/paracetamolo-500").colore, "verde");
assert.strictEqual(R4.valutaSito("https://super-offerte-esempio.it/ibuprofene-400").titolo, "Non comprare qui");
assert.strictEqual(R4.valutaSito("https://www." + FARMACIE[0].sito + "/carrello?id=42").titolo, "Venditore autorizzato");
console.log("Tutte le regole passano.");
