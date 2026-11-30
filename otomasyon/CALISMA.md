# Haftalık ders işleme rutini

Bu belge, Drive'daki **Dersler** klasörüne yüklenen hoca slaytlarını işleyen yapay zeka ajanı için kesin talimattır. Kullanıcı (Çağan) çalışma sırasında **yoktur**: soru sorma, makul kararı ver ve raporda belirt. Tüm çıktılar Türkçedir.

## 0. Kurulum

```sh
cd <repo kökü>
pip install --break-system-packages -q pymupdf python-pptx typst
bun install --frozen-lockfile
```

`soffice` (LibreOffice) ve `pdftoppm` gereklidir. `soffice` yoksa `apt-get install -y libreoffice-impress` dene; o da olmazsa pptx dosyalarını atla, raporda belirt (PDF girdiler yine işlenir).

## 1. Yeni dosyaları bul

- Drive klasörü: **Dersler** (id `1j3rWXh8HDccmqwcIzy7nVYKUrTyMVluw`). Girdiler bu klasörde ya da bir alt klasöründe (`Dersler/<Ders adı>/`) durur.
- `'1j3rWXh8HDccmqwcIzy7nVYKUrTyMVluw' in ancestors` ile ara; yalnızca `.pptx`, `.ppt`, `.odp`, `.pdf`.
- **İşlenmiş sayılanlar** (atla):
  - id'si `otomasyon/islenenler.json` içinde olanlar,
  - **Orijinaller** klasöründekiler (id `1Ugp0kPLv_7ue8a0vBrAHDGc_yeoMrBte`),
  - bu rutinin ürettiği çıktılar (adı ` – Slaytlar.pdf` ya da ` – Özet.pdf` ile bitenler).
- Yeni dosya yoksa hiçbir şey yapma, commit atma; tek satırlık "yeni dosya yok" raporu ver.
- Birden fazla yeni dosya varsa her birini ayrı ayrı, eskiden yeniye işle.

## 2. Ders ve hafta

- **Ders adı:** dosya `Dersler/<Ders adı>/` altındaysa o alt klasörün adı. Doğrudan `Dersler` içindeyse dosya adından ve slayt içeriğinden çıkar; `public/desteler/index.json`'daki mevcut ders adlarından biriyle eşleşiyorsa **aynı yazımı** kullan. Emin olamıyorsan dosyayı işleme, raporda nedenini yaz.
- **Hafta:** dosya adında ya da kapak slaytında hafta numarası (`3. hafta`, `Hafta 3`, `H3`, `hafta3` …) varsa onu kullan. Yoksa o dersin destesindeki en büyük `hafta` + 1; deste yoksa 1.
- **Konu:** slaytların ana başlığı; kısa ve düzgün yazımlı.
- Aynı ders ve hafta zaten destede varsa (aynı haftanın ikinci dosyası): soruları aynı haftaya ekle, `haftalar` konusunu gerekirse birleştir.

## 3. İçeriği çıkar

```sh
python3 otomasyon/cikar.py <indirilen dosya> otomasyon/is/<dosya-adı>
```

Sonra `icerik.md`'yi oku **ve** `sayfalar/*.png` görüntülerine bak: diyagramlar, tablolar, metin katmanı olmayan sayfalar ve sıralama ancak görüntüden anlaşılır. Gömülü görseller `gorseller/` altındadır.

## 4. Ana slayt PDF'i

`otomasyon/is/<dosya-adı>/slaytlar.typ` yaz. **Yalnızca `otomasyon/tema.typ` işlevlerini kullan**; renk, yazı tipi ya da sayfa ayarı ekleme:

```typst
#import "/otomasyon/tema.typ": *
#show: slayt-belgesi.with(ders: "Tarla Bitkileri", hafta: 3, konu: "Buğdayda Islah")
#kapak(ders: "Tarla Bitkileri", hafta: 3, konu: "Buğdayda Islah", alt: "Hocanın adı varsa")
#slayt[Başlık][
  - madde, #v1[önemli terim], #v2[uyarı/istisna]
  #kutu[tanım ya da kural]
]
#gorselli-slayt[Başlık][- metin][#image("gorseller/s-04-1.png", height: 11cm)]
#gorsel-slayt[Başlık][#image("sayfalar/s-07.png", height: 13cm)]
```

Kurallar:

- **Hocanın içeriğine sadık kal.** Bilgi ekleme, çıkarma, sırayı değiştirme. Yalnızca biçim yenilenir.
- **Bariz yazım hatalarını düzelt** (ör. "arttrılması" → "artırılması", eksik Türkçe karakter, çift boşluk). Terim, bilimsel ad ya da sayı belirsizse **değiştirme**.
- Bilimsel adlar italik: `_Triticum aestivum_`.
- Renk kullanımı: başlıklar tema tarafından `#1F3A5F`; önemli terim `#v1[…]` (`#0B6E75`); `#v2[…]` (`#B23A2E`) yalnızca uyarı, istisna ya da karşıtlık gerekiyorsa. Slayt başına birkaç vurgudan fazlası olmasın.
- Satırlar yarım kalmamalı, metin kenara taşmamalı. Slayta sığmıyorsa **iki slayta böl** (ikincinin başlığı "… (devam)"), yazı boyutunu küçültme.
- Görseller: önce `gorseller/` içindeki orijinal görseli kullan. Diyagram vektörel çizilmişse ve ayrı görsel yoksa, o slaytın `sayfalar/` görüntüsünü daha yüksek çözünürlükte yeniden üret (`pdftoppm -r 150 -f N -l N -png orijinal.pdf …`) ve kırparak kullan. Metin içeren tabloları görsel olarak değil `#table` ile yeniden yaz.
- Logo, şablon süsü ve tekrar eden üniversite başlığı gibi dekoratif öğeleri alma.

Derle ve denetle:

```sh
python3 otomasyon/derle.py otomasyon/is/<ad>/slaytlar.typ "otomasyon/is/<ad>/<Ders> – Hafta NN – <Konu> – Slaytlar.pdf" --onizleme otomasyon/is/<ad>/onizleme
```

Denetim hata verirse düzelt ve yeniden derle. Sonra `onizleme/` görüntülerinin **hepsine** bak: kesik satır, üst üste binme, boş kalan slayt, okunmayan görsel olmamalı.

## 5. Özet PDF

`ozet.typ`, `#show: ozet-belgesi.with(...)` ile, A4, **2–3 sayfa**:

- Slayt sırasıyla konu başlıkları (`= Başlık`), her birinde kısa, akıcı açıklama.
- `#terimler(([Terim], [Tanım]), …)` ile anahtar terimler.
- Sınavda çıkabilecek sayılar, sınıflandırmalar, formüller; gerekiyorsa tablo.
- Sonda `#kutu(renk: vurgu2)[*Sınavda dikkat:* …]` ile karıştırılabilecek noktalar.
- Yalnızca slaytlardaki bilgiyi kullan; açıklama için eklediğin genel bilgiyi "(ek bilgi)" diye işaretle.

Aynı komutla derle: çıktı adı `<Ders> – Hafta NN – <Konu> – Özet.pdf`. Önizlemeyi kontrol et.

## 6. Sorular (easy-study)

`SORU_FORMATI.md`'yi baştan sona oku ve **birebir uy**. Özellikle 5. bölüm (haftalık desteler), 7. bölüm (içerik kuralları) ve 10. bölümdeki "Bu haftanın soruları" şablonu:

- Her ders tek deste dosyası: `public/desteler/<ders-id>.json`; `ders-id` ders adının Türkçe karaktersiz küçük harf-tire hali (ör. `tarla-bitkileri`). Deste yoksa yeni deste olarak oluştur ve `index.json`'a ekle.
- O hafta için **8 çoktan seçmeli, 6 doğru/yanlış, 6 boşluk doldurma**; her birinde `"hafta": N`, `aciklama` ve 1–2 `etiketler`.
- `haftalar` listesine `{ "hafta": N, "konu": "…" }` ekle, artan sırada.
- Mevcut soru ve id'lere dokunma; id'ler en büyük mevcut numaradan devam eder.
- Her sorunun cevabını slayt içeriğiyle tek tek doğrula.

Sonra:

```sh
bun run dogrula   # 0 hata olmalı
bun run check
bun test
```

Biri başarısız olursa düzelt; düzeltemiyorsan soruları commit etme, raporda belirt (PDF'ler yine Drive'a yüklenir).

## 7. Drive'a yükle, orijinali çöpe at

1. İki PDF'i, orijinalin bulunduğu klasöre yükle (`create_file`, `contentMimeType: application/pdf`, `disableConversionToGoogleType: true`). İçeriği base64 olarak yazma; **dosya referansı** kullan: `base64Content: "sha256:<sha256sum>:<mutlak yol>"`. Referans yalnızca oturumun çalışma klasörü altındaki dosyalarda çalışır (`/tmp` altında çalışmaz), bu yüzden PDF'leri önce çalışma klasörüne kopyala.
2. Yükleme başarılıysa orijinali kaldır, bu sırayla:
   1. `canTrash` true ise çöp kutusuna gönder (`trash_file`).
   2. Değilse ya da Drive reddederse **Orijinaller** klasörüne taşı (`update_file`, `parentId: 1Ugp0kPLv_7ue8a0vBrAHDGc_yeoMrBte`). Önce `canMoveItemWithinDrive` değerine bak.
   3. İkisi de olmazsa orijinali bırak ve raporda bağlantısıyla belirt.
3. Orijinalin Drive id'sini, adını, ders, hafta ve çıktı adlarını `otomasyon/islenenler.json` dizisine ekle (çöpe atılamasa bile — böylece tekrar işlenmez).

## 8. Commit ve push

```sh
git add public/desteler otomasyon/islenenler.json
git commit -m "<Ders> – Hafta N soruları eklendi"
git push origin main
```

`otomasyon/is/` klasörünü commit etme (gitignore'da). Push reddedilirse bir kez `git pull --rebase origin main` yapıp yeniden dene.

## 9. Rapor

Kısa Türkçe rapor: işlenen dosyalar, oluşturulan PDF adları (Drive bağlantılarıyla), eklenen soru sayıları, düzeltilen yazım hataları (birkaç örnek), atlananlar ve nedenleri, çöpe atılamayan dosyalar.
