#!/usr/bin/env python3
"""Disegna le icone di VeriMed (la croce del logo) senza librerie esterne.

Uso: python3 tools/icone.py
Scrive: favicon.svg, favicon-32.png, apple-touch-icon.png (180), icon-192.png, icon-512.png.
La croce è la stessa del logo in index.html (simbolo #i-croce, griglia 48x48, tratto 4).
"""
import math, struct, zlib
from pathlib import Path

RADICE = Path(__file__).resolve().parent.parent
BLU = (21, 101, 192)          # --blu
BIANCO = (255, 255, 255)
PERCORSO = ("M18 6h12a2 2 0 0 1 2 2v10h10a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H32v10a2 2 0 0 1-2 2H18"
            "a2 2 0 0 1-2-2V30H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h10V8a2 2 0 0 1 2-2z")

def box(px, py, cx, cy, hx, hy, r):
    # distanza con segno da un rettangolo con angoli arrotondati
    qx, qy = abs(px - cx) - hx + r, abs(py - cy) - hy + r
    return math.hypot(max(qx, 0), max(qy, 0)) + min(max(qx, qy), 0) - r

def croce(px, py):
    # unione dei due bracci (coordinate nella griglia 48x48)
    return min(box(px, py, 24, 24, 8, 18, 2), box(px, py, 24, 24, 20, 6, 2))

def png(lato, sfondo, margine, tratto=4.0):
    """sfondo: None = trasparente. margine: frazione del lato lasciata libera attorno alla croce."""
    scala = lato * (1 - 2 * margine) / 40.0        # la croce occupa 40 unità (da 4 a 44)
    ox = lato / 2 - 24 * scala
    righe = []
    for y in range(lato):
        riga = bytearray([0])
        for x in range(lato):
            gx, gy = (x + 0.5 - ox) / scala, (y + 0.5 - ox) / scala
            d = abs(croce(gx, gy))
            a = max(0.0, min(1.0, (tratto / 2 - d) * scala + 0.5))   # bordo morbido di un pixel
            if sfondo:
                c = tuple(round(BLU[i] * a + sfondo[i] * (1 - a)) for i in range(3))
                riga += bytes(c) + b"\xff"
            else:
                riga += bytes(BLU) + bytes([round(255 * a)])
        righe.append(bytes(riga))
    dati = zlib.compress(b"".join(righe), 9)
    def blocco(tipo, corpo): return struct.pack(">I", len(corpo)) + tipo + corpo + struct.pack(">I", zlib.crc32(tipo + corpo))
    return b"\x89PNG\r\n\x1a\n" + blocco(b"IHDR", struct.pack(">IIBBBBB", lato, lato, 8, 6, 0, 0, 0)) + blocco(b"IDAT", dati) + blocco(b"IEND", b"")

def main():
    (RADICE / "favicon.svg").write_text(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">'
        f'<path d="{PERCORSO}" fill="#fff" stroke="#1565c0" stroke-width="4.5" stroke-linejoin="round"/></svg>\n', encoding="utf-8")
    (RADICE / "favicon-32.png").write_bytes(png(32, None, 0.03, tratto=5))
    (RADICE / "apple-touch-icon.png").write_bytes(png(180, BIANCO, 0.2))
    # icone dell'app: "maskable", quindi croce dentro la zona sicura centrale (margine ampio)
    (RADICE / "icon-192.png").write_bytes(png(192, BIANCO, 0.22))
    (RADICE / "icon-512.png").write_bytes(png(512, BIANCO, 0.22))
    print("Icone scritte.")

if __name__ == "__main__":
    main()
