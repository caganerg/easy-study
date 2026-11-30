// Destenin sorularını haftalara ayırır. Saf fonksiyonlar; DOM'a dokunmaz.

import type { Deste, Soru } from "./tipler";

/** Bir haftanın soruları. hafta null ise "hafta" alanı olmayan sorulardır. */
export interface HaftaGrubu {
  hafta: number | null;
  konu?: string;
  sorular: Soru[];
}

/** Hafta adreslerinde haftasız soruları gösteren parça (#/deste/<id>/hafta/diger). */
export const HAFTASIZ = "diger";

/** En az bir sorusu hafta taşıyan deste haftalıdır. */
export function haftaliMi(deste: Deste): boolean {
  return deste.sorular.some((s) => s.hafta !== undefined);
}

/**
 * Soruları haftalara ayırır: haftalar artan sırada, haftasız sorular en sonda.
 * Hafta içinde dosyadaki sıra korunur. Sorusu olmayan hafta listelenmez.
 */
export function haftalaraAyir(deste: Deste): HaftaGrubu[] {
  const gruplar = new Map<number | null, Soru[]>();
  for (const s of deste.sorular) {
    const no = s.hafta ?? null;
    const grup = gruplar.get(no);
    if (grup) grup.push(s);
    else gruplar.set(no, [s]);
  }
  const konular = new Map((deste.haftalar ?? []).map((h) => [h.hafta, h.konu]));
  return [...gruplar]
    .sort(([a], [b]) => (a ?? Infinity) - (b ?? Infinity))
    .map(([hafta, sorular]) => {
      const konu = hafta === null ? undefined : konular.get(hafta);
      return konu === undefined ? { hafta, sorular } : { hafta, konu, sorular };
    });
}

/** Adresteki hafta parçasını çözer: "3" → 3, "diger" → null, geçersizse undefined. */
export function haftaParcasiCoz(parca: string): number | null | undefined {
  if (parca === HAFTASIZ) return null;
  return /^[1-9]\d*$/.test(parca) ? Number(parca) : undefined;
}

export function haftaParcasi(hafta: number | null): string {
  return hafta === null ? HAFTASIZ : String(hafta);
}
