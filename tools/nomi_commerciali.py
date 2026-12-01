#!/usr/bin/env python3
"""Crea nomi.js: nome commerciale scritto dall'utente -> principio attivo, dall'anagrafica AIFA.

Uso: python3 tools/nomi_commerciali.py csv-file/confezioni_fornitura.csv

Serve solo a RICONOSCERE quello che scrive l'utente: l'app non mostra e non suggerisce mai
un nome commerciale, risponde sempre con il principio attivo (deciso dal team il 1 dicembre).
Si considerano solo i principi attivi già in dati.js. Un nome si tiene solo se TUTTE le confezioni
autorizzate con quel nome (completo, o solo la prima parola) contengono lo stesso principio attivo:
così "brufen" vale ibuprofene, ma la prima parola di una famiglia con principi diversi si scarta.
"""
import csv, json, re, sys, unicodedata
from collections import defaultdict
from pathlib import Path

RADICE = Path(__file__).resolve().parent.parent

def norm(t):
    t = unicodedata.normalize("NFD", (t or "").lower())
    return "".join(c for c in t if unicodedata.category(c) != "Mn").strip()

def principi_in_dati():
    testo = (RADICE / "dati.js").read_text(encoding="utf-8")
    blocco = testo[testo.index("principi: ["):testo.index("whitelist:")]
    return re.findall(r'nome: "([^"]+)"', blocco)

# Parole che non identificano un prodotto (forme, aggettivi): non si usano come nome.
# Più le parole comuni (italiane o inglesi) che in un annuncio farebbero scattare il principio sbagliato.
SCARTA = {"acido", "sodio", "potassio", "calcio", "forte", "junior", "bambini", "adulti", "gel", "crema", "plus", "rapid", "rapido", "dolore", "febbre",
          "baby", "cerchio", "homer", "kendo", "fender", "protec", "abba", "kodiak", "ardbeg", "siler", "tiche", "carin", "piros"}

def main():
    principi = [norm(p) for p in principi_in_dati()]
    righe = csv.DictReader(open(sys.argv[1], encoding="utf-8", newline=""), delimiter=";")
    def nostro(parte):  # "ibuprofen", "ibuprofene sale di lisina" -> ibuprofene
        parte = parte.strip()
        for p in principi:
            if parte == p or parte.startswith(p + " ") or (len(p) >= 8 and parte.startswith(p[:-1])): return p
        return None
    completi, prime = defaultdict(set), defaultdict(set)   # nome -> principi nostri (None = altro principio)
    for r in righe:
        if r["STATO_AMMINISTRATIVO"] != "Autorizzata" or r["TIPO_PROCEDURA"] == "Omeopatico": continue
        nome = " ".join(re.split(r"[^a-z0-9]+", norm(r["DENOMINAZIONE"]))).strip()
        parti = {nostro(x) for x in norm(r["PA_ASSOCIATI"]).split("/")}
        nostri = {x for x in parti if x}
        valore = next(iter(nostri)) if len(nostri) == 1 else None
        if not nome: continue
        if len(nome) >= 3 and nome not in SCARTA: completi[nome].add(valore)
        parola = nome.split(" ")[0]
        if len(parola) >= 4 and parola not in SCARTA: prime[parola].add(valore)
    nomi = {}
    # prima i nomi completi ("brufen", "brufen dolore"), poi la prima parola solo se non è già un nome completo
    for gruppo in (completi, prime):
        for k, insieme in gruppo.items():
            if k in nomi or len(insieme) != 1 or None in insieme: continue   # ambiguo o con principi che non trattiamo
            p = next(iter(insieme))
            if k.startswith(p) or k.replace(" ", "").startswith(p.replace(" ", "")[:-1]): continue  # comincia con il principio attivo
            nomi[k] = p
    testa = ("// Nomi commerciali -> principio attivo, generato da tools/nomi_commerciali.py dall'anagrafica AIFA.\n"
             "// Solo per RICONOSCERE quello che scrive l'utente: l'app non mostra né suggerisce mai questi nomi.\n")
    corpo = json.dumps(dict(sorted(nomi.items())), ensure_ascii=False, indent=0)
    (RADICE / "nomi.js").write_text(testa + "var NOMI = " + corpo + ";\n"
        "if (typeof module !== \"undefined\" && module.exports) module.exports = NOMI; else window.NOMI = NOMI;\n", encoding="utf-8")
    conta = defaultdict(int)
    for p in nomi.values(): conta[p] += 1
    print(f"Scritti {len(nomi)} nomi in nomi.js")
    for p in principi: print(f"  {p:24} {conta[p]}")

if __name__ == "__main__":
    main()
