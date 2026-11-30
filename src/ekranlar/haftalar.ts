// Haftalı bir destenin açılış ekranı: "Tüm haftalar" ve her hafta için bir kart.

import { el } from "../dom";
import { haftaParcasi, type HaftaGrubu } from "../haftalar";
import { M } from "../metinler";
import type { Deste } from "../tipler";
import { baglantiKarti, ilerlemeParcalari } from "./kart";
import { ekran, ustBar } from "./ortak";
import { haftaAdi } from "./oturum-ayari";

export function haftaListesiEkrani(deste: Deste, haftalar: HaftaGrubu[]): HTMLElement {
  const adres = `#/deste/${encodeURIComponent(deste.id)}`;
  const tumu = baglantiKarti(
    M.tumHaftalar,
    `${adres}/tumu`,
    [M.tumHaftalarAciklama, M.haftaVeSoruSayisi(haftalar.length, deste.sorular.length)],
    ilerlemeParcalari(M.oturumBasligi(deste.baslik, M.tumHaftalar), deste.id, deste.sorular),
  );
  const haftaKarti = (h: HaftaGrubu) => {
    const ad = haftaAdi(h);
    const alt = h.konu ? [h.konu, M.soruSayisi(h.sorular.length)] : [M.soruSayisi(h.sorular.length)];
    return baglantiKarti(ad, `${adres}/hafta/${haftaParcasi(h.hafta)}`, alt, ilerlemeParcalari(M.oturumBasligi(deste.baslik, ad), deste.id, h.sorular));
  };
  return ekran(
    ustBar(deste.baslik, { geri: "#/" }),
    el(
      "main",
      { class: "icerik" },
      deste.aciklama ? el("p", { class: "aciklama" }, deste.aciklama) : null,
      el("div", { class: "kartlar tum-haftalar" }, tumu),
      el("section", { class: "ders-grubu" }, el("h2", null, M.haftalarBaslik), el("div", { class: "kartlar" }, ...haftalar.map(haftaKarti))),
    ),
  );
}
