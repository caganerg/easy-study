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
- `'1j3rWXh8HDccmqwcIzy7nVYKUrTyMVluw' in ancestors` ile ara. **Sonuçlar sayfalıdır:** yanıtta `nextPageToken` olduğu sürece sonraki sayfayı iste; tüm sayfaları almadan dosya listesini tamamlanmış sayma. Normalde yalnızca `.pptx`, `.ppt`, `.odp`, `.pdf`.
- **Klasör notları:** bir alt klasörde `CLAUDE.md` (ya da başka bir `.md`) notu varsa, o klasördeki dosyaları işlemeden **önce** notu oku. Not, o klasör için bu belgedeki varsayılanlardan önce gelir (hangi dosya türlerinin alınacağı, hangi çıktıların üretileceği). Notun kendisi girdi değildir: işleme, taşıma, `islenenler.json`'a yazma. Not "yalnızca soru" diyorsa **§10'u** uygula.
- **İşlenmiş sayılanlar** (atla):
  - id'si `otomasyon/islenenler.json` içinde olanlar — **istisna: sayfa aralıklı dosyalar** (aşağıya bak),
  - **Orijinaller** klasöründekiler (id `1Ugp0kPLv_7ue8a0vBrAHDGc_yeoMrBte`),
  - bu rutinin ürettiği çıktılar (adı ` – Slaytlar.pdf` ya da ` – Özet.pdf` ile bitenler).
- **Sayfa aralıklı dosyalar:** klasör notu tek bir ders dosyasının her hafta farklı bir sayfa aralığının işleneceğini söylüyorsa (ör. `10. Hafta işlenen aralık: 1-26`), o dosya `islenenler.json`'da olsa bile atlanmaz. Nottaki her hafta/aralık satırını, `islenenler.json`'da **aynı id ve aynı `sayfalar` değeriyle** kaydı olanlarla karşılaştır; kaydı olmayan her aralık yeni girdidir. Yalnızca o sayfaları ayrı bir PDF'e çıkarıp (§3'ten önce, ör. pymupdf `insert_pdf(from_page, to_page)`) işle; hafta numarasını nottan al. İşledikten sonra `islenenler.json`'a o aralık için ayrı bir kayıt ekle (`"hafta"` ve `"sayfalar": "27-50"` gibi). Nottaki tüm aralıkların kaydı varsa dosya işlenmiş sayılır. Bu dosyalar her hafta yeniden kullanıldığı için orijinal **Orijinaller'e taşınmaz**, yerinde kalır.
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
- **Görselli soru** (isteğe bağlı, haftada en fazla 3): bilgi yalnızca bir diyagramda, fotoğrafta ya da şekilde varsa (ör. bir organın yerini, bir hastalık belirtisini tanıma) görselli soru yaz. Görsel, haftalık soru sayısına dahildir. Kurallar [§6.1](#61-soru-görselleri)'de.

Sonra:

```sh
bun run dogrula   # 0 hata olmalı
bun run check
bun test
```

Biri başarısız olursa düzelt; düzeltemiyorsan soruları commit etme, raporda belirt (PDF'ler yine Drive'a yüklenir).

### 6.1 Soru görselleri

Biçim `SORU_FORMATI.md` → **Görseller** başlığındadır (soruya `gorsel`, şıklara `{ "gorsel": …, "metin"?: … }`). Görseli üretme, çizme ya da internetten alma; yalnızca girdideki görselleri kullan.

1. **Kaynak:** önce `otomasyon/is/<ad>/gorseller/` içindeki orijinal görsel; yoksa slaytın `sayfalar/` görüntüsü ya da (§10) ekran görüntüsünün kendisi.
2. **Kırp ve kaydet:**

   ```sh
   python3 otomasyon/kirp.py <kaynak> public/desteler/gorseller/<deste-id>/<ad>.png x0 y0 x1 y1
   ```

   Koordinatlar kaynağın pikselleridir (PDF kaynakta `--sayfa N`, 150 dpi). Fotoğraf için `.jpg`, çizim ve ekran görüntüsü için `.png`. Çıktıyı Read ile aç ve gözle kontrol et; gerekirse koordinatları düzeltip yeniden kırp.
3. **Dosya adı:** küçük harf, rakam, tire; Türkçe karakter ve boşluk yok. Slayt sorularında `h<NN>-<kısa-ad>` (ör. `h03-basak-yapisi.png`), §10'da `<id>-soru.png`, `<id>-a.png`, `<id>-b.png` … (`<id>` soru id'si). Var olan bir görselin üzerine yazma; aynı ad varsa sonuna `-2` ekle.
4. **Cevabı ele verme:** kırpılan bölgede doğru cevabı gösteren etiket, ok, başlık, açıklama yazısı ya da **seçili işaret** (§10 ekran görüntülerindeki dolu yuvarlak/kutu, renkli vurgu) kalmamalı. Şık görsellerinde şık harfini (a., b., …) de dışarıda bırak. Dışarıda bırakılamıyorsa o soruyu görselli yazma.
5. **`alt`:** kısa ve tarafsız. Soru görselinde neyin göründüğünü cevabı söylemeden betimle; şık görsellerinde "Şekil A", "Şekil B" … yaz.
6. Soru metni görsele atıf yapabilir ("Görseldeki …"); ama görsel yüklenemezse `alt` gösterileceği için soru yine de anlamsız olmamalı.
7. `bun run dogrula` her görselin var olduğunu denetler; kullanılmayan görsel için uyarı verir, o dosyayı sil.

## 7. Drive'a yükle, orijinali Orijinaller klasörüne taşı

1. İki PDF'i, orijinalin bulunduğu klasöre yükle (`create_file`, `contentMimeType: application/pdf`, `disableConversionToGoogleType: true`). İçeriği base64 olarak yazma; **dosya referansı** kullan: `base64Content: "sha256:<sha256sum>:<mutlak yol>"`. Referans yalnızca oturumun çalışma klasörü altındaki dosyalarda çalışır (`/tmp` altında çalışmaz), bu yüzden PDF'leri önce çalışma klasörüne kopyala.
2. Yükleme başarılıysa orijinali **çöpe atmayı denemeden** doğrudan **Orijinaller** klasörüne taşı (`update_file`, `parentId: 1Ugp0kPLv_7ue8a0vBrAHDGc_yeoMrBte`). Önce `canMoveItemWithinDrive` değerine bak; `false` ise ya da Drive reddederse orijinali yerinde bırak ve raporda bağlantısıyla belirt. `trash_file` kullanma.
3. Orijinalin Drive id'sini, adını, ders, hafta ve çıktı adlarını `otomasyon/islenenler.json` dizisine ekle (taşınamasa bile — böylece tekrar işlenmez). Sayfa aralıklı dosyalarda `hafta` ve `sayfalar` alanlarını da yaz.

## 8. Commit ve push

```sh
git add public/desteler otomasyon/islenenler.json
git commit -m "<Ders> – Hafta N soruları eklendi"
git push origin main
```

`otomasyon/is/` klasörünü commit etme (gitignore'da). Push reddedilirse bir kez `git pull --rebase origin main` yapıp yeniden dene.

## 9. Rapor

Kısa Türkçe rapor: işlenen dosyalar, oluşturulan PDF adları (Drive bağlantılarıyla), eklenen soru sayıları (kaçı görselli), düzeltilen yazım hataları (birkaç örnek), atlananlar ve nedenleri, taşınamayan dosyalar.

## 10. Yalnızca soru klasörleri

Notu "yalnızca soruları geçir" diyen klasörler (ör. `Dersler/Bit (Final)/`) için §3–§5 ve §7'deki PDF üretimi **yapılmaz**.

- **Girdiler:** `.png`, `.jpg`, `.jpeg` (ekran görüntüleri) ve nota göre `.pdf`. Her görseli `download_file_content` ile indirip **gözle oku**. `read_file_content`'in verdiği OCR metni yardımcıdır ama simgeleri, düğme adlarını ve şık harflerini kaçırabilir.
- **Soruları aynen aktar:** soru kökü ve şıklar görseldeki metinle aynı olmalı; şık sırası korunur. Yalnızca "Lütfen birini seçin:" gibi arayüz yazılarını, şık harflerini (a., b., …) ve OCR artıklarını at. Metnin içinde ya da şıkta duran simge, düğme veya araç çubuğu görüntüsü metne çevrilmez; aşağıdaki maddeye göre görsel olarak eklenir.
- **Satır düzenini koru:** görselde alt alta duran öncüller (I., II., III. … ya da 1., 2. …) ve paragraflar `\n` ile ayrı satırlarda yazılır; tek satıra `;` ya da `.` ile dizilmez. Öncüllerle soru kökü arasına boş satır (`\n\n`) koy. Biçim `SORU_FORMATI.md` → **Satır sonu ve öncüllü sorular**.
- **Soru ya da şıklarda resim varsa** (ekran görüntüsü içinde bir tablo/pencere görüntüsü, şekil, şıkların kendisi resim): o bölümü ekran görüntüsünden kırpıp [§6.1](#61-soru-görselleri)'e göre `gorsel` olarak ekle. Soru kökündeki resim → sorunun `gorsel` alanı; resimli şık → `{ "gorsel": … }` şıkkı (şıkta metin de varsa `metin`). **Simgeler de resimdir:** metin içindeki ya da şıktaki simge/düğme görüntülerini (ör. "Ekle", "Sil", "Biçim" düğmeleri) de kırpıp görsel olarak ekle; simgeyi sözcükle anlatıp görseli atlama. Metinde simgenin yerine "görseldeki simge" / "görseldeki düğme" yaz (simgenin kendi etiketi ekran görüntüsünde de görünüyorsa metinde adıyla da anılabilir). `alt` simgeyi adıyla betimleyebilir ("Ekle simgesi"), yeter ki cevabı ele vermesin. Seçili işaret ya da doğru cevabı belli eden vurgu kırpılan bölgeye girmemeli; girmeden kırpılamıyorsa soruyu ekleme, raporda belirt.
- **Soru türü:** görseldeki biçime uy. Şıklı soru `coktan_secmeli`, doğru/yanlış soru `dogru_yanlis`, boşluklu soru `bosluk`. Yeni soru üretme.
- **Doğru cevap:** görsellerde doğru şık **işaretlidir** (seçili yuvarlak/kutu). İşaretli şıkkı doğru cevap olarak al. İşaretli şık sana yanlış görünüyorsa yine onu kullan, ama raporda görselin adıyla belirt. İşaret yoksa ya da okunmuyorsa soruyu ekleme, raporda belirt. Her soruya kısa bir `aciklama` yaz.
- **Deste:** klasör adı deste adıdır (ör. "Bit (Final)" → `bit-final.json`). Bu desteler **haftasızdır**: `hafta` alanı ve `haftalar` listesi yazılmaz. Deste yoksa oluştur ve `index.json`'a ekle. Aynı soru zaten destede varsa tekrar ekleme.
- **Etiket:** her soruya 1–2 `etiketler` (ör. "excel", "word").
- Sonra §6'daki doğrulamalar (`bun run dogrula`, `check`, `test`), işlenen görsellerin id'lerini `islenenler.json`'a yazma ve §8'deki commit/push aynen uygulanır. Commit mesajı: `<Deste adı>: N soru eklendi`.
- Görselleri Orijinaller'e taşımayı dene (§7.2); taşınamazsa yerinde kalsın, zaten `islenenler.json` sayesinde tekrar işlenmez.

