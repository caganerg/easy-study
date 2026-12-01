import { bicimliMetin } from "../bicim";
import { el } from "../dom";
import { gorselCiz } from "../gorsel";
import { D } from "../metinler";
import type { Gorsel, Secenek } from "../tipler";
import type { SoruTipiTanim } from "./ortak";
import { bosOlmayanMetinMi, gorselOku, nesneMi } from "./ortak";
import { secenekIsaretle } from "./secenek";

export const SECENEK_MIN = 2;
export const SECENEK_MAX = 6;
const HARFLER = "ABCDEF";

export function secenekMetni(s: Secenek): string | undefined {
  return typeof s === "string" ? s : s.metin;
}

export function secenekGorseli(s: Secenek): Gorsel | undefined {
  return typeof s === "string" ? undefined : s.gorsel;
}

/** Tek bir şıkkı doğrular: boş olmayan metin ya da { gorsel, metin? } nesnesi. */
function secenekOku(ham: unknown, i: number, hatalar: string[]): Secenek | null {
  if (bosOlmayanMetinMi(ham)) return ham;
  if (!nesneMi(ham)) {
    hatalar.push(D.secenekBicimi);
    return null;
  }
  const baslangic = hatalar.length;
  const alan = `secenekler[${i}]`;
  const gorsel = gorselOku(ham, "gorsel", hatalar, `${alan}.gorsel`);
  if (ham["gorsel"] === undefined) hatalar.push(D.alanEksik(`${alan}.gorsel`));
  const metin = ham["metin"];
  if (metin !== undefined && !bosOlmayanMetinMi(metin)) hatalar.push(D.metinOlmali(`${alan}.metin`));
  if (Object.keys(ham).some((k) => k !== "gorsel" && k !== "metin")) hatalar.push(D.secenekBicimi);
  if (hatalar.length > baslangic || !gorsel) return null;
  return bosOlmayanMetinMi(metin) ? { metin, gorsel } : { gorsel };
}

/** Tekrar denetimi için şıkkın kimliği: metin (kırpılmış) ve görsel dosyası. */
function secenekAnahtari(s: Secenek): string {
  return `${secenekMetni(s)?.trim() ?? ""}\u0000${secenekGorseli(s)?.dosya ?? ""}`;
}

export const coktanSecmeli: SoruTipiTanim<"coktan_secmeli"> = {
  tip: "coktan_secmeli",
  alanlar: ["secenekler", "dogru"],

  dogrula(ham, temel, hatalar) {
    const baslangic = hatalar.length;
    const secenekler = ham["secenekler"];
    const dogru = ham["dogru"];
    let gecerliSecenekler: Secenek[] | null = null;

    if (secenekler === undefined) hatalar.push(D.alanEksik("secenekler"));
    else if (!Array.isArray(secenekler)) hatalar.push(D.diziOlmali("secenekler"));
    else if (secenekler.length < SECENEK_MIN || secenekler.length > SECENEK_MAX)
      hatalar.push(D.secenekSayisi(SECENEK_MIN, SECENEK_MAX));
    else {
      const okunan = secenekler.map((s: unknown, i) => secenekOku(s, i, hatalar));
      const tamam = okunan.filter((s): s is Secenek => s !== null);
      if (tamam.length < okunan.length) {
        // Şık hataları secenekOku tarafından eklendi.
      } else if (new Set(tamam.map(secenekAnahtari)).size !== tamam.length) hatalar.push(D.secenekTekrar);
      else gecerliSecenekler = tamam;
    }

    if (dogru === undefined) hatalar.push(D.alanEksik("dogru"));
    else if (typeof dogru !== "number" || !Number.isInteger(dogru)) hatalar.push(D.tamSayiOlmali("dogru"));
    else if (gecerliSecenekler && (dogru < 0 || dogru >= gecerliSecenekler.length))
      hatalar.push(D.dogruIndeksSinirDisi(gecerliSecenekler.length));

    if (hatalar.length > baslangic || !gecerliSecenekler || typeof dogru !== "number") return null;
    return { ...temel, tip: "coktan_secmeli", secenekler: gecerliSecenekler, dogru };
  },

  kontrol(soru, cevap) {
    return { dogru: cevap.secilen === soru.dogru };
  },

  // Yalnızca görselli şıkta metin boştur: görsel ayrıca çizilir (dogruCevapGorseli),
  // alternatif metni de ekran okuyucuya <img alt> üzerinden ulaşır.
  dogruCevapMetni(soru) {
    const s = soru.secenekler[soru.dogru];
    return s === undefined ? "" : (secenekMetni(s) ?? "");
  },

  ciz(soru, baglam) {
    // Ekrandaki sıra karıştırılabilir; her düğme orijinal indeksi taşır.
    const sira = soru.secenekler.map((_, i) => i);
    const gosterim = baglam.ayarlar.siklariKaristir ? baglam.karistir(sira) : sira;
    let cevaplandi = false;

    const dugmeler = gosterim.map((orijinal, konum) =>
      el(
        "button",
        {
          type: "button",
          class: "secenek",
          onclick: () => {
            if (cevaplandi) return;
            cevaplandi = true;
            baglam.cevapla({ tip: "coktan_secmeli", secilen: orijinal });
          },
        },
        el("span", { class: "secenek-harf", attr: { "aria-hidden": "true" } }, HARFLER[konum] ?? ""),
        secenekIcerigi(soru.secenekler[orijinal] ?? ""),
        el("span", { class: "secenek-isaret", attr: { "aria-hidden": "true" } }),
      ),
    );

    const govde = el(
      "div",
      { class: "soru-govde" },
      el("p", { class: "soru-metni", id: "soru-metni" }, bicimliMetin(soru.soru)),
      soru.gorsel ? gorselCiz(soru.gorsel, "soru-gorseli") : null,
      el("div", { class: `secenekler${soru.secenekler.some((s) => secenekGorseli(s)) ? " gorselli" : ""}`, attr: { role: "group", "aria-labelledby": "soru-metni" } }, ...dugmeler),
    );

    return {
      el: govde,
      odakla: () => dugmeler[0]?.focus(),
      sonucuGoster(cevap) {
        dugmeler.forEach((d, konum) => {
          const orijinal = gosterim[konum];
          secenekIsaretle(d, orijinal === soru.dogru, orijinal === cevap.secilen);
        });
      },
    };
  },
};

function secenekIcerigi(s: Secenek): HTMLElement {
  const gorsel = secenekGorseli(s);
  const metin = secenekMetni(s);
  return el(
    "span",
    { class: "secenek-metin" },
    gorsel ? gorselCiz(gorsel, "secenek-gorseli") : null,
    metin !== undefined ? el("span", null, bicimliMetin(metin)) : null,
  );
}
