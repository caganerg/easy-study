#!/usr/bin/env python3
"""Hocanın slayt dosyasından (pptx/ppt/odp/pdf) içerik çıkarır.

Kullanım: python3 otomasyon/cikar.py <girdi dosyası> <çalışma klasörü>

Çalışma klasörüne şunları yazar:
  orijinal.pdf          girdinin PDF hali (pptx ise LibreOffice ile çevrilir)
  sayfalar/s-NN.png     her orijinal slaytın görüntüsü (görsel kontrol için)
  gorseller/s-NN-K.ext  slaytlardaki gömülü görseller (fotoğraf, diyagram)
  icerik.md             slayt slayt metin dökümü (başlık, maddeler, tablolar, notlar)
"""
import subprocess
import sys
from pathlib import Path

import pymupdf


def pdfe_cevir(girdi: Path, cikti_klasoru: Path) -> Path:
    if girdi.suffix.lower() == ".pdf":
        hedef = cikti_klasoru / "orijinal.pdf"
        hedef.write_bytes(girdi.read_bytes())
        return hedef
    subprocess.run(
        ["soffice", "--headless", "--convert-to", "pdf", "--outdir", str(cikti_klasoru), str(girdi)],
        check=True, capture_output=True, timeout=300,
    )
    uretilen = cikti_klasoru / (girdi.stem + ".pdf")
    hedef = cikti_klasoru / "orijinal.pdf"
    uretilen.rename(hedef)
    return hedef


def pptx_metni(girdi: Path) -> list[str]:
    from pptx import Presentation
    from pptx.util import Emu  # noqa: F401

    sunum = Presentation(str(girdi))
    bloklar = []
    for i, slayt in enumerate(sunum.slides, 1):
        satirlar = [f"## Slayt {i}"]
        for sekil in slayt.shapes:
            if sekil.has_text_frame:
                for p in sekil.text_frame.paragraphs:
                    t = "".join(r.text for r in p.runs).strip()
                    if t:
                        satirlar.append("  " * p.level + "- " + t)
            if getattr(sekil, "has_table", False) and sekil.has_table:
                satirlar.append("[TABLO]")
                for satir in sekil.table.rows:
                    satirlar.append("| " + " | ".join(h.text.strip() for h in satir.cells) + " |")
        if slayt.has_notes_slide:
            not_metni = slayt.notes_slide.notes_text_frame.text.strip()
            if not_metni:
                satirlar.append(f"[KONUŞMACI NOTU] {not_metni}")
        bloklar.append("\n".join(satirlar))
    return bloklar


def pdf_metni(pdf: Path) -> list[str]:
    belge = pymupdf.open(pdf)
    bloklar = []
    for i, sayfa in enumerate(belge, 1):
        metin = sayfa.get_text("text").strip()
        if not metin:
            metin = "[METİN KATMANI YOK — sayfa görüntüsünden okuyun]"
        bloklar.append(f"## Slayt {i}\n{metin}")
    return bloklar


def gorselleri_cikar(pdf: Path, klasor: Path) -> int:
    klasor.mkdir(exist_ok=True)
    belge = pymupdf.open(pdf)
    sayi = 0
    for i, sayfa in enumerate(belge, 1):
        for k, bilgi in enumerate(sayfa.get_images(full=True), 1):
            xref = bilgi[0]
            try:
                veri = belge.extract_image(xref)
            except Exception:
                continue
            if veri["width"] < 120 or veri["height"] < 120:
                continue  # logo/ikon gibi küçük görselleri atla
            pix = pymupdf.Pixmap(belge, xref)
            if pix.n - pix.alpha >= 4:  # CMYK → RGB
                pix = pymupdf.Pixmap(pymupdf.csRGB, pix)
            pix.save(klasor / f"s-{i:02d}-{k}.png")
            sayi += 1
    return sayi


def main() -> None:
    girdi, klasor = Path(sys.argv[1]), Path(sys.argv[2])
    klasor.mkdir(parents=True, exist_ok=True)
    pdf = pdfe_cevir(girdi, klasor)
    (klasor / "sayfalar").mkdir(exist_ok=True)
    subprocess.run(["pdftoppm", "-r", "60", "-png", str(pdf), str(klasor / "sayfalar" / "s")], check=True)
    if girdi.suffix.lower() == ".pptx":
        bloklar = pptx_metni(girdi)
    else:
        bloklar = pdf_metni(pdf)
    (klasor / "icerik.md").write_text("\n\n".join(bloklar) + "\n", encoding="utf-8")
    n = gorselleri_cikar(pdf, klasor / "gorseller")
    print(f"{len(bloklar)} slayt, {n} görsel → {klasor}")


if __name__ == "__main__":
    main()
