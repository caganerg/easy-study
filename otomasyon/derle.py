#!/usr/bin/env python3
"""Bir .typ dosyasını tema yazı tipiyle PDF 2.0 olarak derler ve denetler.

Kullanım: python3 otomasyon/derle.py <girdi.typ> <cikti.pdf> [--onizleme <klasör>]

Denetimler (biri başarısız olursa çıkış kodu 1):
  - PDF sürümü 2.0
  - Atkinson Hyperlegible Next dışında yazı tipi gömülmemiş
  - Hiçbir sayfada metin alt kenar boşluğuna taşmamış (kesik görünüm)
--onizleme verilirse her sayfanın PNG'si oraya yazılır (gözle kontrol için).
"""
import subprocess
import sys
from pathlib import Path

import pymupdf
import typst

OTOMASYON = Path(__file__).resolve().parent
KOK = OTOMASYON.parent


def main() -> None:
    girdi, cikti = Path(sys.argv[1]).resolve(), Path(sys.argv[2]).resolve()
    onizleme = Path(sys.argv[sys.argv.index("--onizleme") + 1]) if "--onizleme" in sys.argv else None

    typst.compile(
        str(girdi), output=str(cikti), root=str(KOK if girdi.is_relative_to(KOK) else "/"),
        font_paths=[str(OTOMASYON / "fontlar")], ignore_system_fonts=True,
        pdf_standards="2.0",
    )

    hatalar = []
    belge = pymupdf.open(cikti)
    with open(cikti, "rb") as f:
        bas = f.read(8)
    if not bas.startswith(b"%PDF-2.0"):
        hatalar.append(f"PDF sürümü 2.0 değil: {bas!r}")

    yazi_tipleri = set()
    for sayfa in belge:
        for yt in sayfa.get_fonts():
            yazi_tipleri.add(yt[3])
    yabanci = {y for y in yazi_tipleri if "Atkinson" not in y}
    if yabanci:
        hatalar.append(f"Beklenmeyen yazı tipleri: {sorted(yabanci)}")

    for no, sayfa in enumerate(belge, 1):
        yukseklik = sayfa.rect.height
        if sayfa.rect.width > yukseklik:
            # Slayt belgesi: her sayfada bir başlık (≥30 pt) olmalı. Yoksa önceki
            # slaytın içeriği sığmamış ve yeni sayfaya taşmış demektir.
            boyutlar = [s["size"] for b in sayfa.get_text("dict")["blocks"]
                        for l in b.get("lines", []) for s in l["spans"]]
            if not boyutlar or max(boyutlar) < 30:
                hatalar.append(f"Sayfa {no}: başlıksız sayfa — önceki slayt sığmamış; içeriği böl ya da kısalt")
        # Altbilgi bölgesi hariç, gövde metni sayfanın alt %7'sine girmemeli.
        sinir = yukseklik * 0.93
        for blok in sayfa.get_text("blocks"):
            x0, y0, x1, y1, metin = blok[:5]
            if y1 > yukseklik - 2 or (y0 < sinir < y1 and len(metin.strip()) > 3):
                hatalar.append(f"Sayfa {no}: metin alt kenara taşıyor olabilir → {metin.strip()[:50]!r}")

    if onizleme:
        onizleme.mkdir(parents=True, exist_ok=True)
        subprocess.run(["pdftoppm", "-r", "50", "-png", str(cikti), str(onizleme / "p")], check=True)

    print(f"{cikti.name}: {len(belge)} sayfa, yazı tipleri: {sorted(yazi_tipleri)}")
    if hatalar:
        print("HATALAR:")
        for h in hatalar:
            print("  ✗", h)
        sys.exit(1)
    print("✓ PDF 2.0, yazı tipi ve taşma denetimleri geçti")


if __name__ == "__main__":
    main()
