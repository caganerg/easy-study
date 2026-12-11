# Hazır prompt şablonları (elle kullanım)

Bir yapay zekaya elle soru ürettirmek için kopyalanacak şablonlar. Kurallar [`SORU_FORMATI.md`](SORU_FORMATI.md)'dedir. Haftalık ders otomasyonu bu dosyayı **kullanmaz**; onun soru sayıları ve düzeni [`otomasyon/CALISMA.md`](otomasyon/CALISMA.md) §6'dadır.

## Yeni deste

> Aşağıdaki ders notlarından, `SORU_FORMATI.md` dosyasındaki kurallara birebir uyan bir deste üret.
>
> - Deste id'si: `<deste-id>`, başlık: `<Başlık>`, ders: `<Ders adı>`
> - **15 çoktan seçmeli** (4 şıklı, doğru şık konumları dengeli), **10 doğru/yanlış** (yaklaşık yarısı `true`), **10 boşluk doldurma** (en az 2'si çok boşluklu) soru.
> - Sıra: önce çoktan seçmeli, sonra doğru/yanlış, sonra boşluk. id'ler `q001`'den başlayıp kesintisiz artsın.
> - Her soruya kısa bir `aciklama` ve 1–2 konu `etiketler`i ekle.
> - Çıktı yalnızca geçerli JSON olsun; markdown kod bloğu, yorum ya da açıklama yazma.
>
> Ders notları:
> ```
> <notlar>
> ```

## Mevcut desteye ekleme

> Aşağıdaki mevcut desteye, `SORU_FORMATI.md` kurallarına uyarak ekte verdiğim notlardan **N yeni soru** ekle (tip dağılımı: …). Var olan soruları ve id'lerini **değiştirme**; yeni id'ler en büyük mevcut id'den devam etsin. Mevcut sorularla aynı bilgiyi tekrar soran soru yazma. Çıktı olarak **tüm destenin** güncel halini yalnızca geçerli JSON olarak ver.
>
> Mevcut deste:
> ```json
> <deste JSON>
> ```
>
> Notlar:
> ```
> <notlar>
> ```

## Bu haftanın soruları (haftalı deste)

> `SORU_FORMATI.md` kurallarına uyarak aşağıdaki notlardan `public/desteler/<dosya>.json` destesine **<N>. hafta** için soru ekle.
>
> - Konu: `<haftanın konusu>` — `haftalar` listesine `{ "hafta": <N>, "konu": "…" }` ekle (varsa güncelleme).
> - **8 çoktan seçmeli**, **6 doğru/yanlış**, **6 boşluk doldurma** soru; her birinde `"hafta": <N>`.
> - Var olan soruları ve id'lerini **değiştirme**; yeni id'ler en büyük mevcut id'den devam etsin. Önceki haftalarla aynı bilgiyi tekrar soran soru yazma.
> - Her soruya kısa bir `aciklama` ve 1–2 konu `etiketler`i ekle.
> - Bitince `bun run dogrula` çalıştır; `0 hata` görmeden bitirme.
>
> Notlar:
> ```
> <notlar>
> ```

Deste henüz yoksa önce “Yeni deste” şablonuyla `haftalar` ve `"hafta": 1` içeren bir deste oluşturulur ve `index.json`'a eklenir.
