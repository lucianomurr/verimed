"""Crea dist/verimed-skill.zip: la skill verimed autonoma, da caricare in Claude Desktop (chat).

Copia nello zip lo script e le istruzioni della skill e una copia dei file dell'app
(dati.js, farmacie.js, nomi.js, regole.js), così lo script funziona senza il progetto.
Va rilanciato ogni volta che cambiano dati, regole o testi.

    python3 tools/pacchetto_skill.py
"""
import zipfile
from pathlib import Path

RADICE = Path(__file__).resolve().parent.parent
SKILL = RADICE / ".claude" / "skills" / "verimed"
USCITA = RADICE / "dist" / "verimed-skill.zip"
DATI = ["dati.js", "farmacie.js", "nomi.js", "regole.js"]


def sostituisci(testo, vecchio, nuovo):
    if vecchio not in testo:
        raise SystemExit(f"Testo non trovato, aggiorna tools/pacchetto_skill.py: {vecchio[:60]}")
    return testo.replace(vecchio, nuovo)


def main():
    script = (SKILL / "verimed.cjs").read_text(encoding="utf-8")
    script = sostituisci(
        script,
        'var RADICE = path.resolve(__dirname, "..", "..", "..");',
        "// nello zip i file dell'app stanno accanto allo script; nel progetto, tre cartelle sopra\n"
        'var RADICE = fs.existsSync(path.join(__dirname, "dati.js")) ? __dirname : path.resolve(__dirname, "..", "..", "..");',
    )
    guida = (SKILL / "SKILL.md").read_text(encoding="utf-8")
    guida = sostituisci(
        guida,
        "Lo script usa gli stessi file dell'app (`dati.js`, `farmacie.js`, `nomi.js`, `regole.js`) e non fa chiamate di rete.",
        "Lo script usa una copia dei file dell'app (`dati.js`, `farmacie.js`, `nomi.js`, `regole.js`), inclusa in questa "
        "cartella, e non fa chiamate di rete. Richiede l'esecuzione del codice con Node.js.",
    )
    guida = sostituisci(
        guida,
        "Esegui dalla radice del progetto (lo script trova da solo i file dell'app):",
        "Esegui lo script che sta nella cartella di questa skill (sostituisci `<skill>` con il suo percorso):",
    )
    guida = guida.replace("node .claude/skills/verimed/verimed.cjs", "node <skill>/verimed.cjs")

    USCITA.parent.mkdir(exist_ok=True)
    with zipfile.ZipFile(USCITA, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr("verimed/SKILL.md", guida)
        z.writestr("verimed/verimed.cjs", script)
        for f in DATI:
            z.write(RADICE / f, f"verimed/{f}")
    print(f"Scritto {USCITA.relative_to(RADICE)} ({USCITA.stat().st_size} byte, {2 + len(DATI)} file).")


if __name__ == "__main__":
    main()
