// Deste görsellerinin adresi ve çizimi. Görseller public/desteler/gorseller/ altındadır.

import { el } from "./dom";
import { M } from "./metinler";
import type { Gorsel } from "./tipler";

export function gorselYolu(dosya: string): string {
  return `${import.meta.env.BASE_URL}desteler/gorseller/${dosya.split("/").map(encodeURIComponent).join("/")}`;
}

/** Görseli <img> olarak çizer; yüklenemezse yerine alternatif metni gösterir. */
export function gorselCiz(g: Gorsel, sinif: string): HTMLElement {
  const kap = el("span", { class: `gorsel ${sinif}` });
  const img = el("img", {
    src: gorselYolu(g.dosya),
    alt: g.alt,
    decoding: "async",
    draggable: false,
    onerror: () => kap.replaceChildren(el("span", { class: "gorsel-hata" }, M.gorselYuklenemedi(g.alt))),
  });
  kap.append(img);
  return kap;
}

/** Destelerdeki tüm görselleri önceden indirir; service worker bunları önbelleğe alır (çevrimdışı kullanım). */
export function gorselleriOnYukle(yollar: Iterable<string>): void {
  for (const dosya of new Set(yollar)) {
    void fetch(gorselYolu(dosya)).catch(() => undefined);
  }
}
