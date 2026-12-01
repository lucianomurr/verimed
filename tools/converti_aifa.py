#!/usr/bin/env python3
"""Converte l'anagrafica AIFA (confezioni_fornitura.csv) nei principi attivi per dati.js.

Uso:
  1. Scarica a mano https://drive.aifa.gov.it/farmaci/confezioni_fornitura.csv
     (pagina: https://www.aifa.gov.it/it/liste-dei-farmaci, sezione "Anagrafica dei farmaci")
  2. python3 tools/converti_aifa.py confezioni_fornitura.csv
  3. Controlla il riepilogo a schermo, poi copia il contenuto di tools/principi.json in dati.js

Lo script NON conosce in anticipo i nomi delle colonne: li cerca (nel file di dicembre 2026 sono
PA_ASSOCIATI e FORNITURA). Se non li trova, stampa l'intestazione e si ferma: in quel caso passa i
nomi con --col-principio e --col-fornitura.
Conta i sali con il principio attivo ("tramadolo cloridrato" vale per "tramadolo"), esclude le
associazioni (nomi con "/"), le confezioni non autorizzate e gli omeopatici.
Non scrive mai nomi commerciali o aziende nel risultato (regolamento dell'hackathon).
"""
import argparse, csv, json, sys, unicodedata
from collections import defaultdict
from pathlib import Path

# Codici che indicano vendita SENZA obbligo di ricetta. Tutto il resto è trattato come "serve la ricetta".
SENZA_RICETTA = {"SOP", "OTC"}

def norm(t):
    t = unicodedata.normalize("NFD", (t or "").lower())
    return "".join(c for c in t if unicodedata.category(c) != "Mn").strip()

def trova_colonna(intestazione, alternative, forzata=None):
    if forzata:
        if forzata not in intestazione: sys.exit(f"Colonna '{forzata}' non trovata. Intestazione: {intestazione}")
        return forzata
    for parole in alternative:  # la prima alternativa che trova una colonna vince
        for col in intestazione:
            if all(p in norm(col) for p in parole): return col
    return None

def stesso_principio(pa, scelto):
    # "tramadolo cloridrato" e "atorvastatina calcio" valgono come il principio attivo; le associazioni no
    return "/" not in pa and (pa == scelto or pa.startswith(scelto + " "))

def leggi(percorso):
    grezzo = Path(percorso).read_bytes()
    for cod in ("utf-8-sig", "cp1252", "latin-1"):
        try: testo = grezzo.decode(cod); break
        except UnicodeDecodeError: continue
    prima = testo.split("\n", 1)[0]
    sep = max([";", ",", "\t", "|"], key=prima.count)
    return list(csv.DictReader(testo.splitlines(), delimiter=sep))

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("csv"); ap.add_argument("--scelti", default=str(Path(__file__).parent / "principi_scelti.txt"))
    ap.add_argument("--col-principio"); ap.add_argument("--col-fornitura")
    ap.add_argument("--out", default=str(Path(__file__).parent / "principi.json"))
    a = ap.parse_args()

    righe = leggi(a.csv)
    if not righe: sys.exit("File vuoto o non leggibile.")
    intest = list(righe[0].keys())
    c_pa = trova_colonna(intest, [["princip"], ["pa_associati"], ["pa associati"]], a.col_principio)
    c_for = trova_colonna(intest, [["fornitura"]], a.col_fornitura)
    c_stato = trova_colonna(intest, [["stato"]])
    c_proc = trova_colonna(intest, [["procedura"]])
    if not c_pa or not c_for:
        print("Non trovo le colonne. Intestazione del file:"); [print("  -", c) for c in intest]
        sys.exit("Rilancia con --col-principio NOME --col-fornitura NOME")
    print(f"Colonne usate: principio attivo = '{c_pa}', fornitura = '{c_for}'. Righe lette: {len(righe)}")
    if c_stato: righe = [r for r in righe if norm(r.get(c_stato)) == "autorizzata"]
    if c_proc: righe = [r for r in righe if norm(r.get(c_proc)) != "omeopatico"]
    print(f"Dopo i filtri (solo autorizzate: {bool(c_stato)}, senza omeopatici: {bool(c_proc)}): {len(righe)} righe")
    valori = sorted({(r.get(c_for) or "").strip() for r in righe})
    print("Valori presenti nella colonna fornitura:", valori[:40])

    scelti = [norm(l) for l in Path(a.scelti).read_text(encoding="utf-8").splitlines() if l.strip() and not l.startswith("#")]
    conteggi = {s: defaultdict(int) for s in scelti}
    for r in righe:
        pa = norm(r.get(c_pa))
        for s in scelti:
            if stesso_principio(pa, s):
                conteggi[s][(r.get(c_for) or "").strip().upper() or "VUOTO"] += 1

    def senza(codice):
        k = codice.upper().replace("-", " ").replace("/", " ")
        return any(p in SENZA_RICETTA for p in k.split()) or "NON SOGGETT" in k or "SENZA OBBLIGO" in k
    uscita = []
    print("\nRiepilogo da controllare a mano:")
    for s in scelti:
        c = conteggi[s]
        if not c: print(f"  {s:28} NON TROVATO: controlla il nome"); continue
        libere = sum(n for k, n in c.items() if senza(k)); tot = sum(c.values())
        voce = {"nome": s, "ricetta": libere == 0}
        if 0 < libere < tot: voce["misto"] = True
        uscita.append(voce)
        stato = "serve la ricetta" if libere == 0 else ("MISTO" if libere < tot else "senza ricetta")
        print(f"  {s:28} {stato:18} {dict(c)}")
    Path(a.out).write_text(json.dumps(uscita, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"\nScritti {len(uscita)} principi attivi in {a.out}. Aggiungi a mano il campo 'uso' e incolla in dati.js.")

if __name__ == "__main__":
    main()
