import { el } from "../dom";
import { desteBul, durum } from "../durum";
import { haftaParcasi, haftalaraAyir, haftaliMi, type HaftaGrubu } from "../haftalar";
import { M } from "../metinler";
import { kayitBul } from "../ilerleme";
import { MODLAR, moduUygula, oturumOlustur, soruSec, type Mod, type OturumSecimi, type OturumSorusu, type SoruAdedi } from "../oturum";
import { TIP_SIRASI } from "../soru-tipleri/kayit";
import type { Soru, SoruTipi } from "../tipler";
import { ekran, ustBar } from "./ortak";

const ADETLER: readonly SoruAdedi[] = [10, 20, "tumu"];
const MOD_ADI: Record<Mod, string> = { karisik: M.modKarisik, yanlislar: M.modYanlislar };

/**
 * Oturumu başlatır ve soru ekranına geçer. degistir: geçmişe yeni kayıt
 * eklemeden (sonuç ekranından tekrar çözerken) geç.
 */
export function oturumBaslat(baslik: string, sorular: OturumSorusu[], degistir = false): void {
  durum.oturum = oturumOlustur(baslik, sorular);
  if (degistir) location.replace("#/oturum");
  else location.hash = "#/oturum";
}

function secimKutusu(
  tur: "checkbox" | "radio",
  ad: string,
  deger: string,
  etiket: string,
  secili: boolean,
  degisti: () => void,
): HTMLElement {
  return el(
    "label",
    { class: "secim" },
    el("input", { type: tur, name: ad, value: deger, checked: secili, onchange: degisti }),
    el("span", null, etiket),
  );
}

export function haftaAdi(h: HaftaGrubu): string {
  return h.hafta === null ? M.haftasiz : M.haftaAdi(h.hafta);
}

/** Oturumun hangi sorulardan kurulacağı: haftasız destenin tamamı, haftalı destenin tüm haftaları ya da tek haftası. */
export type Kapsam = { tur: "deste" } | { tur: "tumu" } | { tur: "hafta"; hafta: number | null };

function bulunamadi(mesaj: string, geri: string): HTMLElement {
  return ekran(ustBar(M.oturumAyari, { geri }), el("main", { class: "icerik" }, el("p", null, mesaj)));
}

export function oturumAyariEkrani(desteId: string, kapsam: Kapsam): HTMLElement {
  const deste = desteBul(desteId)?.deste;
  if (!deste) return bulunamadi(M.desteBulunamadi, "#/");

  const desteAdresi = `#/deste/${encodeURIComponent(deste.id)}`;
  const haftalar = haftaliMi(deste) ? haftalaraAyir(deste) : [];
  let sorular: readonly Soru[] = deste.sorular;
  let ustBaslik = deste.baslik;
  let oturumBasligi = deste.baslik;
  let altBaslik: string | null = null;
  let geri = "#/";
  if (kapsam.tur !== "deste" && haftalar.length > 0) {
    geri = desteAdresi;
    altBaslik = deste.baslik;
    if (kapsam.tur === "tumu") {
      ustBaslik = M.tumHaftalar;
    } else {
      const h = haftalar.find((x) => x.hafta === kapsam.hafta);
      if (!h) return bulunamadi(M.haftaBulunamadi, desteAdresi);
      sorular = h.sorular;
      ustBaslik = haftaAdi(h);
      if (h.konu) altBaslik = `${deste.baslik} · ${h.konu}`;
    }
    oturumBasligi = M.oturumBasligi(deste.baslik, ustBaslik);
  }
  // Hafta seçimi yalnızca "tüm haftalar" oturumunda sunulur.
  const haftaSecimi = kapsam.tur === "tumu" && haftalar.length > 1 ? haftalar : [];

  const mevcutTipler = TIP_SIRASI.filter((t) => sorular.some((s) => s.tip === t));
  const tumEtiketler = [...new Set(sorular.flatMap((s) => s.etiketler ?? []))].sort((a, b) => a.localeCompare(b, "tr"));

  const form = el("form", { class: "form" });
  const sayac = el("p", { class: "sayac", attr: { "aria-live": "polite" } });
  const basla = el("button", { type: "submit", class: "dugme birincil genis" }, M.basla);

  const havuzOku = (): OturumSorusu[] => {
    let secilen = sorular;
    if (haftaSecimi.length > 0) {
      const parcalar = new FormData(form).getAll("hafta").map(String);
      secilen = haftaSecimi.filter((h) => parcalar.includes(haftaParcasi(h.hafta))).flatMap((h) => h.sorular);
    }
    return secilen.map((soru) => ({ desteId: deste.id, soru }));
  };

  const secimiOku = (): OturumSecimi => {
    const veri = new FormData(form);
    const tipler = veri.getAll("tip").map(String).filter((t): t is SoruTipi => (mevcutTipler as string[]).includes(t));
    const adetHam = String(veri.get("adet") ?? "10");
    const adet: SoruAdedi = adetHam === "tumu" ? "tumu" : Number(adetHam);
    const etiketler = veri.getAll("etiket").map(String);
    const haricEtiketler = veri.getAll("haric").map(String);
    const modHam = String(veri.get("mod") ?? "karisik");
    const mod: Mod = MODLAR.find((m) => m === modHam) ?? "karisik";
    return { mod, tipler, adet, etiketler, haricEtiketler };
  };

  const guncelle = () => {
    const s = secimiOku();
    // Hiç tip seçilmemişse oturum başlatılamaz (boş tip listesi "tümü" anlamına gelir).
    const uygun = s.tipler.length === 0 ? 0 : moduUygula(havuzOku(), s, kayitBul, Math.random).length;
    sayac.textContent = uygun > 0 ? M.uygunSoruSayisi(uygun) : M.uygunSoruYok;
    basla.disabled = uygun === 0;
  };

  if (haftaSecimi.length > 0) {
    form.append(
      el(
        "fieldset",
        null,
        el("legend", null, M.haftalarBaslik),
        el(
          "div",
          { class: "cipler" },
          ...haftaSecimi.map((h) => secimKutusu("checkbox", "hafta", haftaParcasi(h.hafta), haftaAdi(h), true, guncelle)),
        ),
      ),
    );
  }
  form.append(
    el(
      "fieldset",
      null,
      el("legend", null, M.soruTipleri),
      ...mevcutTipler.map((t) => secimKutusu("checkbox", "tip", t, M.tipAdi[t], true, guncelle)),
    ),
    el("fieldset", null, el("legend", null, M.mod), ...MODLAR.map((m) => secimKutusu("radio", "mod", m, MOD_ADI[m], m === "karisik", guncelle))),
    el("fieldset", null, el("legend", null, M.soruAdedi), ...ADETLER.map((a) => secimKutusu("radio", "adet", String(a), a === "tumu" ? M.tumu : String(a), a === 10, guncelle))),
  );
  if (tumEtiketler.length > 0) {
    form.append(
      el(
        "fieldset",
        null,
        el("legend", null, M.etiketler),
        el("p", { class: "ipucu" }, M.etiketAciklama),
        el("div", { class: "cipler" }, ...tumEtiketler.map((e) => secimKutusu("checkbox", "etiket", e, e, false, guncelle))),
      ),
      el(
        "fieldset",
        null,
        el("legend", null, M.haricEtiketler),
        el("p", { class: "ipucu" }, M.haricEtiketAciklama),
        el("div", { class: "cipler" }, ...tumEtiketler.map((e) => secimKutusu("checkbox", "haric", e, e, false, guncelle))),
      ),
    );
  }
  form.append(sayac, basla);
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const s = secimiOku();
    if (s.tipler.length === 0) return;
    const secilen = soruSec(havuzOku(), s, kayitBul, Math.random);
    if (secilen.length > 0) oturumBaslat(oturumBasligi, secilen);
  });
  guncelle();

  const aciklama = altBaslik ?? deste.aciklama;
  return ekran(ustBar(ustBaslik, { geri }), el("main", { class: "icerik" }, aciklama ? el("p", { class: "aciklama" }, aciklama) : null, form));
}
