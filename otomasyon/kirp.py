#!/usr/bin/env python3
"""Bir görselin (ya da PDF sayfasının) bir bölgesini kırpıp deste görseli olarak kaydeder.

Kullanım:
  python3 otomasyon/kirp.py <girdi> <çıktı.png|.jpg> [x0 y0 x1 y1] [--sayfa N] [--en 1200]

  x0 y0 x1 y1  Kırpılacak bölge, girdinin piksel koordinatlarında (PDF'te 150 dpi
               görüntünün pikselleri). Verilmezse görselin tamamı alınır.
  --sayfa N    Girdi PDF ise sayfa numarası (1'den başlar; varsayılan 1).
  --en         Çıktının en büyük genişliği; daha genişse oranı korunarak küçültülür.

Fotoğraflar için .jpg, çizim/ekran görüntüsü için .png kullanın. Çıktı 500 KB'ı
geçerse uyarı verir (bun run dogrula da uyarır).
"""
import argparse
import sys
from pathlib import Path

import pymupdf

PDF_DPI = 150
UYARI_BOYUTU = 500 * 1024


def ana() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("girdi", type=Path)
    ap.add_argument("cikti", type=Path)
    ap.add_argument("bolge", type=float, nargs="*")
    ap.add_argument("--sayfa", type=int, default=1)
    ap.add_argument("--en", type=int, default=1200)
    a = ap.parse_args()

    if a.bolge and len(a.bolge) != 4:
        ap.error("bölge dört sayı olmalı: x0 y0 x1 y1")
    if a.cikti.suffix.lower() not in (".png", ".jpg", ".jpeg"):
        ap.error("çıktı .png ya da .jpg olmalı")

    belge = pymupdf.open(a.girdi)
    if not 1 <= a.sayfa <= belge.page_count:
        ap.error(f"sayfa 1–{belge.page_count} arasında olmalı")
    sayfa = belge[a.sayfa - 1]
    # Görsel dosyalarda sayfa birimi pikseldir; PDF'te 150 dpi'lık piksele çevrilir.
    # PyMuPDF görselin sayfa boyutunu görselin dpi değerine göre (çoğunlukla 96)
    # nokta cinsinden verir; bu yüzden ölçek gerçek piksel genişliğinden bulunur.
    if belge.is_pdf:
        olcek = PDF_DPI / 72
    else:
        olcek = pymupdf.Pixmap(str(a.girdi)).width / sayfa.rect.width
    if a.bolge:
        x0, y0, x1, y1 = (v / olcek for v in a.bolge)
        alan = pymupdf.Rect(x0, y0, x1, y1) & sayfa.rect
        if alan.is_empty:
            ap.error("bölge görselin dışında")
    else:
        alan = sayfa.rect
    genislik = alan.width * olcek
    if genislik > a.en:
        olcek *= a.en / genislik

    pix = sayfa.get_pixmap(matrix=pymupdf.Matrix(olcek, olcek), clip=alan, alpha=False)
    a.cikti.parent.mkdir(parents=True, exist_ok=True)
    if a.cikti.suffix.lower() == ".png":
        pix.save(a.cikti)
    else:
        pix.save(a.cikti, jpg_quality=82)
    boyut = a.cikti.stat().st_size
    print(f"{a.cikti}: {pix.width}×{pix.height}, {boyut // 1024} KB")
    if boyut > UYARI_BOYUTU:
        print("uyarı: 500 KB'tan büyük; daha dar kırpın, --en'i küçültün ya da .jpg kullanın", file=sys.stderr)
    return 0


if __name__ == "__main__":
    sys.exit(ana())
