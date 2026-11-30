import type { YuklenenDeste } from "../desteler";
import { el, gizliSimge } from "../dom";
import { durum } from "../durum";
import { haftalaraAyir, haftaliMi } from "../haftalar";
import { M } from "../metinler";
import { baglantiKarti, ilerlemeParcalari } from "./kart";
import { ayarlarBaglantisi, ekran, hataliSoruSayisi, sorunListesiGoster, ustBar } from "./ortak";

function sorunRozeti(y: YuklenenDeste): HTMLElement | null {
  const { hatalar, uyarilar } = y;
  if (hatalar.length === 0 && uyarilar.length === 0) return null;
  const hatali = hataliSoruSayisi(hatalar);
  let metin: string;
  if (hatali > 0) metin = M.hataliSoru(hatali);
  else if (hatalar.some((h) => h.sira === undefined)) metin = M.hatalar;
  else metin = M.uyariSayisi(uyarilar.length);
  return el(
    "button",
    {
      type: "button",
      class: `rozet ${hatalar.length > 0 ? "hata" : "uyari"}`,
      onclick: () => sorunListesiGoster(y.deste?.baslik ?? y.ozet.baslik, hatalar, uyarilar),
    },
    gizliSimge("⚠"),
    " ",
    metin,
  );
}

function desteKarti(y: YuklenenDeste): HTMLElement {
  const d = y.deste;
  if (!d) {
    return el(
      "article",
      { class: "kart deste-karti bozuk" },
      el("h3", { class: "kart-baslik" }, el("span", { class: "kart-baglanti devre-disi" }, y.ozet.baslik)),
      el("p", { class: "kart-alt" }, M.desteYuklenemedi(y.ozet.dosya)),
      sorunRozeti(y),
    );
  }
  const alt = haftaliMi(d) ? M.haftaVeSoruSayisi(haftalaraAyir(d).length, d.sorular.length) : M.soruSayisi(d.sorular.length);
  return baglantiKarti(d.baslik, `#/deste/${encodeURIComponent(d.id)}`, [alt], [...ilerlemeParcalari(d.baslik, d.id, d.sorular), sorunRozeti(y)]);
}

export function anaSayfaEkrani(): HTMLElement {
  const k = durum.katalog;
  const icerik: HTMLElement[] = [];

  if (!k || k.listeHatasi) {
    icerik.push(el("p", { class: "uyari-kutu" }, k?.listeHatasi ?? M.listeYuklenemedi));
  } else if (k.desteler.length === 0) {
    icerik.push(el("p", { class: "bos" }, M.desteYok));
  } else {
    // Derse göre grupla (index.json sırası korunur).
    const gruplar = new Map<string, YuklenenDeste[]>();
    for (const y of k.desteler) {
      const ders = y.deste?.ders ?? y.ozet.ders;
      const grup = gruplar.get(ders);
      if (grup) grup.push(y);
      else gruplar.set(ders, [y]);
    }
    for (const [ders, liste] of gruplar) {
      icerik.push(el("section", { class: "ders-grubu" }, el("h2", null, ders), el("div", { class: "kartlar" }, ...liste.map(desteKarti))));
    }
  }
  if (k && k.listeSorunlari.length > 0) {
    icerik.push(
      el(
        "button",
        { type: "button", class: "rozet hata", onclick: () => sorunListesiGoster("index.json", k.listeSorunlari, []) },
        "⚠ index.json: ",
        M.uyariSayisi(k.listeSorunlari.length),
      ),
    );
  }

  if (!navigator.onLine) icerik.unshift(el("p", { class: "uyari-kutu" }, M.cevrimdisi));
  if (!durum.kalici) icerik.unshift(el("p", { class: "uyari-kutu" }, M.kaliciDegil));
  return ekran(ustBar(M.uygulamaAdi, { sag: ayarlarBaglantisi() }), el("main", { class: "icerik" }, ...icerik));
}
