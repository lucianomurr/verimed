// Venditori online autorizzati: estratto dall'elenco ufficiale del Ministero della Salute
// (https://www.salute.gov.it/LogoCommercioElettronico/CercaSitoEComm), fornito dal team il 1 dicembre.
// Solo nome dell'esercizio, indirizzo, comune e sito (con l'indirizzo ufficiale): niente partita IVA, niente nomi di persone.
// Coordinate ricavate una volta sola dagli indirizzi con OpenStreetMap (Nominatim): da controllare a campione.
// "farmacia: false" = parafarmacia (esercizio commerciale): vende online solo farmaci senza ricetta, come le farmacie.
var FARMACIE = [
  {"nome": "Farmacia Mazzini", "farmacia": true, "indirizzo": "Viale Mazzini 19", "comune": "Roma", "provincia": "Roma", "sito": "farmaciamazziniroma.it", "url": "https://www.farmaciamazziniroma.it", "lat": 41.9166, "lon": 12.46584},
  {"nome": "Farmacia Santa Emerenziana", "farmacia": true, "indirizzo": "Via Nemorense 182", "comune": "Roma", "provincia": "Roma", "sito": "farmashop.net", "url": "https://www.farmashop.net", "lat": 41.92905, "lon": 12.51517},
  {"nome": "Parafarmacia Bacos", "farmacia": false, "indirizzo": "Via di Torrevecchia 122", "comune": "Roma", "provincia": "Roma", "sito": "parafarmaciabacos.it", "url": "https://www.parafarmaciabacos.it", "lat": 41.93265, "lon": 12.41977},
  {"nome": "Farmacia Rellecati", "farmacia": true, "indirizzo": "Piazza di Santa Maria in Trastevere 7", "comune": "Roma", "provincia": "Roma", "sito": "farmaciarellecati.it", "url": "https://www.farmaciarellecati.it", "lat": 41.88956, "lon": 12.47051},
  {"nome": "Farmacia Strampelli", "farmacia": true, "indirizzo": "Via S. Croce in Gerusalemme 22/a", "comune": "Roma", "provincia": "Roma", "sito": "farmaciastrampelli.it", "url": "https://www.farmaciastrampelli.it", "lat": 41.88958, "lon": 12.5137},
  {"nome": "Parafarmacia Farmarisparmio", "farmacia": false, "indirizzo": "Via Giuseppe Giulietti 6/a", "comune": "Roma", "provincia": "Roma", "sito": "farmarisparmio.it", "url": "https://www.farmarisparmio.it", "lat": 41.87518, "lon": 12.48012},
  {"nome": "Parafarmacia PIM", "farmacia": false, "indirizzo": "Via Piedicavallo 51", "comune": "Roma", "provincia": "Roma", "sito": "salutebellezza.online", "url": "https://www.salutebellezza.online", "lat": 41.92456, "lon": 12.35845},
  {"nome": "Parafarmacia Sanifarma Store", "farmacia": false, "indirizzo": "Via Appia Nuova 1651", "comune": "Ciampino", "provincia": "Roma", "sito": "sanifarmaonline.it", "url": "https://www.sanifarmaonline.it/", "lat": 41.79898, "lon": 12.59134},
  {"nome": "Parafarmacia Portodiroma Farma", "farmacia": false, "indirizzo": "Lungomare Duca degli Abruzzi 84", "comune": "Roma", "provincia": "Roma", "sito": "portodiromafarma.com", "url": "https://www.portodiromafarma.com", "lat": 41.73762, "lon": 12.2493},
  {"nome": "Farmacia Seguino", "farmacia": true, "indirizzo": "Via Vittorio Emanuele 128", "comune": "Arlena di Castro", "provincia": "Viterbo", "sito": "farmapower.it", "url": "https://www.farmapower.it", "lat": 42.4652, "lon": 11.82367},
  {"nome": "Parafarmacia della Granda", "farmacia": false, "indirizzo": "Via Guido Martino 8", "comune": "Cuneo", "provincia": "Cuneo", "sito": "farmagranda.it", "url": "http://www.farmagranda.it", "lat": 44.42151, "lon": 7.55259},
  {"nome": "Farmacia Fanchiotti", "farmacia": true, "indirizzo": "Via Andrea Costa 1", "comune": "Novara", "provincia": "Novara", "sito": "farmafanchiotti.it", "url": "http://www.farmafanchiotti.it", "lat": 45.4467, "lon": 8.6133},
  {"nome": "Farmacia Balbo", "farmacia": true, "indirizzo": "Via Tre Martiri 72/a", "comune": "Melle", "provincia": "Cuneo", "sito": "saluteadomicilio.it", "url": "http://www.saluteadomicilio.it", "lat": 44.56276, "lon": 7.31998},
  {"nome": "Parafarmacia Punto Salute", "farmacia": false, "indirizzo": "Corso Risorgimento 363", "comune": "Novara", "provincia": "Novara", "sito": "bestfarma.it", "url": "http://www.bestfarma.it/", "lat": 45.47332, "lon": 8.61327},
  {"nome": "Parafarmacia Craver's Pharm", "farmacia": false, "indirizzo": "Corso Mazzini 74/a", "comune": "Borgomanero", "provincia": "Novara", "sito": "parafarmaciacravero.com", "url": "http://www.parafarmaciacravero.com", "lat": 45.69798, "lon": 8.46056},
  {"nome": "Farmacia San Giovanni", "farmacia": true, "indirizzo": "Piazza San Giovanni 7", "comune": "Barge", "provincia": "Cuneo", "sito": "farmaofferte.it", "url": "http://www.farmaofferte.it", "lat": 44.72528, "lon": 7.3242},
  {"nome": "Farmacia Internazionale", "farmacia": true, "indirizzo": "Via Arnaud 14", "comune": "Torre Pellice", "provincia": "Torino", "sito": "farmaciaimberti.com", "url": "http://www.farmaciaimberti.com", "lat": 44.82048, "lon": 7.22277},
  {"nome": "Farmacia Bellone", "farmacia": true, "indirizzo": "Via Martiri Libertà 101", "comune": "Brusasco", "provincia": "Torino", "sito": "farmaactive.it", "url": "http://www.farmaactive.it", "lat": 45.15327, "lon": 8.05501},
  {"nome": "Farmacia Santa Maria Maddalena", "farmacia": true, "indirizzo": "Via Nazionale 50", "comune": "Mercenasco", "provincia": "Torino", "sito": "hellofarma.it", "url": "http://www.hellofarma.it", "lat": 45.3615, "lon": 7.88045},
  {"nome": "Parafarmacia Prola", "farmacia": false, "indirizzo": "Via Torino", "comune": "Ivrea", "provincia": "Torino", "sito": "parafarmaciaprola.it", "url": "http://www.parafarmaciaprola.it", "lat": 45.43247, "lon": 7.88086}
];
if (typeof module !== "undefined" && module.exports) module.exports = FARMACIE; else window.FARMACIE = FARMACIE;
