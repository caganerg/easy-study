// Ders slaytları ve özet için ortak tema.
// Renkler ve yazı tipi Çağan'ın standardıdır; değiştirmeden kullanın.

#let arkaplan = rgb("#FAF8F3")
#let metin-rengi = rgb("#222222")
#let baslik-rengi = rgb("#1F3A5F")
#let vurgu = rgb("#0B6E75")
#let vurgu2 = rgb("#B23A2E")
#let yazi-tipi = "Atkinson Hyperlegible Next"

// Metin içinde kullanım: #v1[önemli terim], #v2[uyarı]
#let v1(icerik) = text(fill: vurgu, weight: "semibold", icerik)
#let v2(icerik) = text(fill: vurgu2, weight: "semibold", icerik)

#let ortak-ayarlar(govde) = {
  set text(font: yazi-tipi, fill: metin-rengi, lang: "tr", region: "TR", hyphenate: false)
  set par(leading: 0.75em, spacing: 1.1em, justify: false)
  set list(marker: (box(baseline: -0.32em, circle(radius: 0.17em, fill: vurgu)), box(baseline: -0.38em, rect(width: 0.45em, height: 0.09em, fill: vurgu))), indent: 0.3em, body-indent: 0.6em, spacing: 0.75em)
  set enum(numbering: n => text(fill: vurgu, weight: "bold")[#n.], spacing: 0.75em)
  set table(stroke: 0.6pt + rgb("#C9C3B6"), inset: 7pt)
  show table.cell.where(y: 0): set text(fill: baslik-rengi, weight: "bold")
  govde
}

// ---------------- SLAYTLAR ----------------

#let slayt-belgesi(ders: "", hafta: none, konu: "", govde) = {
  set document(title: if hafta != none [#ders – #hafta. Hafta: #konu] else [#ders – #konu], author: "Çağan Ergün")
  set page(
    width: 33.867cm, height: 19.05cm, // 16:9
    fill: arkaplan,
    margin: (x: 2cm, top: 1.6cm, bottom: 1.7cm),
    footer: context {
      set text(size: 11pt, fill: rgb("#6B6B6B"))
      grid(columns: (1fr, auto),
        [#ders#if hafta != none [ · #hafta. Hafta]],
        counter(page).display())
    },
  )
  set text(size: 22pt)
  show: ortak-ayarlar
  show heading.where(level: 1): it => {
    set text(size: 34pt, fill: baslik-rengi, weight: "bold")
    block(below: 0.4em, it.body)
    block(above: 0pt, below: 0.9em, line(length: 3.2cm, stroke: 3pt + vurgu))
  }
  show heading.where(level: 2): set text(size: 25pt, fill: baslik-rengi, weight: "semibold")
  govde
}

// Kapak slaytı
#let kapak(ders: "", hafta: none, konu: "", alt: none) = page(footer: none)[
  #set align(left + horizon)
  #text(size: 20pt, fill: vurgu, weight: "semibold", upper(ders))
  #v(0.3em)
  #text(size: 46pt, fill: baslik-rengi, weight: "bold", konu)
  #v(0.2em)
  #line(length: 5cm, stroke: 4pt + vurgu)
  #if hafta != none [#text(size: 22pt)[#hafta. Hafta]]
  #if alt != none [#linebreak() #text(size: 18pt, fill: rgb("#555555"), alt)]
]

// Tek slayt. Her slayt kendi sayfasındadır; taşarsa içerik bölünmeli (aynı başlık + "(devam)").
#let slayt(baslik, icerik) = page[
  = #baslik
  #icerik
]

// Görselli slayt: solda metin, sağda görsel (ya da tersi).
#let gorselli-slayt(baslik, icerik, gorsel, oran: (1fr, 1fr), gorsel-solda: false) = page[
  = #baslik
  #let g = align(center + horizon, gorsel)
  #grid(columns: oran, column-gutter: 1.2cm,
    ..if gorsel-solda { (g, icerik) } else { (icerik, g) })
]

// Yalnızca görsel (diyagram, tablo görüntüsü vb.)
#let gorsel-slayt(baslik, gorsel, aciklama: none) = page[
  = #baslik
  #align(center, gorsel)
  #if aciklama != none [#align(center, text(size: 16pt, fill: rgb("#555555"), aciklama))]
]

// Bilgi kutusu
#let kutu(icerik, renk: vurgu) = block(
  fill: renk.lighten(90%), stroke: (left: 4pt + renk), inset: (x: 14pt, y: 10pt), radius: 3pt, width: 100%, icerik)

// ---------------- ÖZET ----------------

#let ozet-belgesi(ders: "", hafta: none, konu: "", govde) = {
  set document(title: [#ders – #if hafta != none [#hafta. Hafta ]Özet: #konu], author: "Çağan Ergün")
  set page(
    paper: "a4", fill: arkaplan,
    margin: (x: 2cm, top: 2cm, bottom: 2cm),
    header: context if counter(page).get().first() > 1 {
      set text(size: 9pt, fill: rgb("#6B6B6B"))
      grid(columns: (1fr, auto), [#ders · #konu], [#if hafta != none [#hafta. Hafta]])
    },
    footer: context align(center, text(size: 9pt, fill: rgb("#6B6B6B"), counter(page).display())),
  )
  set text(size: 11pt)
  show: ortak-ayarlar
  set par(justify: true)
  show heading.where(level: 1): it => {
    set text(size: 15pt, fill: baslik-rengi, weight: "bold")
    block(above: 1.4em, below: 0.6em, it.body)
  }
  show heading.where(level: 2): set text(size: 12.5pt, fill: baslik-rengi, weight: "semibold")
  block(below: 1.2em)[
    #text(size: 10pt, fill: vurgu, weight: "semibold", upper[#ders#if hafta != none [ · #hafta. Hafta]])
    #v(-0.3em)
    #text(size: 22pt, fill: baslik-rengi, weight: "bold")[#konu]
    #v(-0.4em)
    #text(size: 11pt, fill: rgb("#555555"))[Çalışma özeti]
    #line(length: 100%, stroke: 1.5pt + vurgu)
  ]
  govde
}

// Terim – tanım listesi
#let terimler(..ciftler) = grid(
  columns: (auto, 1fr), column-gutter: 12pt, row-gutter: 9pt,
  ..ciftler.pos().map(((t, d)) => (text(fill: vurgu, weight: "bold", t), d)).flatten())
