// Cevap kontrolünün tek giriş noktası. Normalleştirme normallestir.ts'te durur
// (soru tipi modülleri de onu kullandığı için döngüsel içe aktarmayı önler).

import { kapsamli, type KontrolAyarlari } from "./soru-tipleri/ortak";
import { secenekGorseli } from "./soru-tipleri/coktan-secmeli";
import { SORU_TIPLERI } from "./soru-tipleri/kayit";
import type { Cevap, Degerlendirme, Gorsel, Soru } from "./tipler";

/** Cevabın tipi soruyla uyuşmazsa yanlış sayılır. */
export function cevapKontrol(soru: Soru, cevap: Cevap, ayarlar: KontrolAyarlari): Degerlendirme {
  switch (soru.tip) {
    case "coktan_secmeli":
      return cevap.tip === soru.tip ? SORU_TIPLERI.coktan_secmeli.kontrol(soru, cevap, ayarlar) : { dogru: false };
    case "dogru_yanlis":
      return cevap.tip === soru.tip ? SORU_TIPLERI.dogru_yanlis.kontrol(soru, cevap, ayarlar) : { dogru: false };
    case "bosluk":
      return cevap.tip === soru.tip ? SORU_TIPLERI.bosluk.kontrol(soru, cevap, ayarlar) : { dogru: false };
    default:
      return kapsamli(soru);
  }
}

export function dogruCevapMetni(soru: Soru): string {
  switch (soru.tip) {
    case "coktan_secmeli":
      return SORU_TIPLERI.coktan_secmeli.dogruCevapMetni(soru);
    case "dogru_yanlis":
      return SORU_TIPLERI.dogru_yanlis.dogruCevapMetni(soru);
    case "bosluk":
      return SORU_TIPLERI.bosluk.dogruCevapMetni(soru);
    default:
      return kapsamli(soru);
  }
}

/** Doğru şık görselliyse görseli (çoktan seçmeli); diğer durumlarda undefined. */
export function dogruCevapGorseli(soru: Soru): Gorsel | undefined {
  if (soru.tip !== "coktan_secmeli") return undefined;
  const s = soru.secenekler[soru.dogru];
  return s === undefined ? undefined : secenekGorseli(s);
}
