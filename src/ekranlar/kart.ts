// Deste ve hafta kartlarının ortak parçaları.

import { el } from "../dom";
import { istatistik, yanlislar } from "../ilerleme";
import { M } from "../metinler";
import { karistir } from "../oturum";
import type { Soru } from "../tipler";
import { oturumBaslat } from "./oturum-ayari";

function ilerlemeCubugu(ogrenilen: number, toplam: number): HTMLElement {
  const oran = toplam === 0 ? 0 : ogrenilen / toplam;
  const c = el(
    "div",
    { class: "deste-ilerleme" },
    el("div", {
      class: "cubuk",
      attr: { role: "progressbar", "aria-valuemin": 0, "aria-valuemax": toplam, "aria-valuenow": ogrenilen, "aria-label": M.ogrenilen(ogrenilen, toplam) },
    }),
    el("span", { class: "kart-alt" }, M.ogrenilen(ogrenilen, toplam)),
  );
  c.style.setProperty("--oran", String(oran));
  return c;
}

/** Yanlış cevaplanmış soruları tekrar çözme düğmesi; yanlış yoksa gösterilmez. */
function yanlislarDugmesi(baslik: string, desteId: string, sorular: readonly Soru[], adet: number): HTMLElement | null {
  if (adet === 0) return null;
  return el(
    "button",
    {
      type: "button",
      class: "dugme yanlis-cozme",
      onclick: () => {
        const secilen = yanlislar(desteId, sorular);
        if (secilen.length > 0) oturumBaslat(M.yanlislarimBaslik(baslik), karistir(secilen, Math.random));
      },
    },
    M.yanlislariCoz(adet),
  );
}

/** İlerleme çubuğu ve (varsa) "Yanlışları çöz" düğmesi. baslik: yanlışlar oturumunun başlığı için. */
export function ilerlemeParcalari(baslik: string, desteId: string, sorular: readonly Soru[]): HTMLElement[] {
  const ist = istatistik(desteId, sorular);
  const dugme = yanlislarDugmesi(baslik, desteId, sorular, ist.yanlis);
  return dugme ? [ilerlemeCubugu(ist.ogrenilen, ist.toplam), dugme] : [ilerlemeCubugu(ist.ogrenilen, ist.toplam)];
}

/** Tamamı dokunulabilir bağlantı kartı: başlık, alt satırlar, ek parçalar. */
export function baglantiKarti(baslik: string, href: string, altSatirlar: string[], ekler: (HTMLElement | null)[] = []): HTMLElement {
  return el(
    "article",
    { class: "kart deste-karti" },
    el("h3", { class: "kart-baslik" }, el("a", { class: "kart-baglanti", href }, baslik)),
    ...altSatirlar.map((s) => el("p", { class: "kart-alt" }, s)),
    ...ekler,
  );
}
