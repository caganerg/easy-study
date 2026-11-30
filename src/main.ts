// Başlatma ve hash tabanlı yönlendirme (#/, #/deste/<id>, #/deste/<id>/tumu,
// #/deste/<id>/hafta/<n|diger>, #/oturum, #/sonuc, #/ayarlar).

import "./stil.css";
import { ayarlariOku, gorunumUygula } from "./ayarlar";
import { katalogYukle } from "./desteler";
import { el } from "./dom";
import { desteBul, durum, gezinti } from "./durum";
import { anaSayfaEkrani } from "./ekranlar/ana-sayfa";
import { ayarlarEkrani } from "./ekranlar/ayarlar";
import { ekran, ustBar } from "./ekranlar/ortak";
import { haftaListesiEkrani } from "./ekranlar/haftalar";
import { oturumAyariEkrani, type Kapsam } from "./ekranlar/oturum-ayari";
import { haftaParcasiCoz, haftalaraAyir, haftaliMi } from "./haftalar";
import { oturumdanCikisOnayi, soruEkrani } from "./ekranlar/soru";
import { sonucEkrani } from "./ekranlar/sonuc";
import { ilerlemeYukle } from "./ilerleme";
import { M } from "./metinler";
import { bittiMi } from "./oturum";
import { pencereleriKapat } from "./pencere";
import { pwaBaslat } from "./pwa";

type Rota =
  | { ad: "ana" }
  | { ad: "deste"; id: string; kapsam: Kapsam }
  | { ad: "oturum" }
  | { ad: "sonuc" }
  | { ad: "ayarlar" }
  | { ad: "yok" };

function rotaCoz(hash: string): Rota {
  const yol = hash.replace(/^#/, "") || "/";
  const parcalar = yol.split("/").filter(Boolean);
  const [ilk, ikinci, ucuncu, dorduncu] = parcalar;
  if (ilk === undefined) return { ad: "ana" };
  if (ilk === "deste" && ikinci !== undefined) {
    const id = decodeURIComponent(ikinci);
    if (parcalar.length === 2) return { ad: "deste", id, kapsam: { tur: "deste" } };
    if (parcalar.length === 3 && ucuncu === "tumu") return { ad: "deste", id, kapsam: { tur: "tumu" } };
    if (parcalar.length === 4 && ucuncu === "hafta" && dorduncu !== undefined) {
      const hafta = haftaParcasiCoz(dorduncu);
      if (hafta !== undefined) return { ad: "deste", id, kapsam: { tur: "hafta", hafta } };
    }
  }
  if (ilk === "oturum" && parcalar.length === 1) return { ad: "oturum" };
  if (ilk === "sonuc" && parcalar.length === 1) return { ad: "sonuc" };
  if (ilk === "ayarlar" && parcalar.length === 1) return { ad: "ayarlar" };
  return { ad: "yok" };
}

function ekranOlustur(rota: Rota): HTMLElement {
  switch (rota.ad) {
    case "ana":
      return anaSayfaEkrani();
    case "deste":
      return desteEkrani(rota.id, rota.kapsam);
    case "oturum":
      return soruEkrani();
    case "sonuc":
      return sonucEkrani();
    case "ayarlar":
      return ayarlarEkrani();
    case "yok":
      return ekran(ustBar(M.sayfaYok, { geri: "#/" }), el("main", { class: "icerik" }, el("a", { class: "dugme birincil", href: "#/" }, M.anaSayfa)));
    default: {
      const x: never = rota;
      return x;
    }
  }
}

/** Haftalı destenin kendi adresi hafta listesini, diğer adresler oturum ayarını gösterir. */
function desteEkrani(id: string, kapsam: Kapsam): HTMLElement {
  const deste = desteBul(id)?.deste;
  if (deste && kapsam.tur === "deste" && haftaliMi(deste)) return haftaListesiEkrani(deste, haftalaraAyir(deste));
  return oturumAyariEkrani(id, kapsam);
}

const kok = document.getElementById("uygulama");
if (!kok) throw new Error("#uygulama bulunamadı");

let mevcutRota: Rota = rotaCoz(location.hash);

function ciz(odakla = true): void {
  pencereleriKapat();
  kok!.replaceChildren(ekranOlustur(mevcutRota));
  if (odakla) {
    window.scrollTo(0, 0);
    // Ekran okuyucu ve klavye kullanıcıları için odağı başlığa taşı.
    const baslik = kok!.querySelector<HTMLElement>(".ust-baslik");
    if (baslik && mevcutRota.ad !== "oturum") baslik.focus({ preventScroll: true });
  }
}

gezinti.yenidenCiz = () => ciz();

function oturumSurerMi(): boolean {
  return durum.oturum !== null && !bittiMi(durum.oturum);
}

let onayBekleniyor = false;

window.addEventListener("hashchange", () => {
  const yeni = rotaCoz(location.hash);
  // Oturum ortasında geri tuşu / bağlantı: önce onay iste.
  if (mevcutRota.ad === "oturum" && yeni.ad !== "oturum" && oturumSurerMi()) {
    // Adresi oturumda tut (pushState hashchange tetiklemez). Geri tuşuyla
    // gelindiği için ileri kayıtlar zaten atılabilir.
    history.pushState(null, "", "#/oturum");
    if (onayBekleniyor) return;
    onayBekleniyor = true;
    void oturumdanCikisOnayi().then((cik) => {
      onayBekleniyor = false;
      if (cik) history.back();
    });
    return;
  }
  mevcutRota = yeni;
  ciz();
});

async function baslat(): Promise<void> {
  durum.ayarlar = ayarlariOku();
  gorunumUygula(durum.ayarlar);
  kok!.replaceChildren(el("p", { class: "yukleniyor" }, M.yukleniyor));
  [durum.katalog] = await Promise.all([katalogYukle(), ilerlemeYukle()]);
  // Sayfa yenilendiğinde oturum bellekte olmadığı için ana sayfaya dön.
  if ((mevcutRota.ad === "oturum" || mevcutRota.ad === "sonuc") && !durum.oturum) {
    history.replaceState(null, "", "#/");
    mevcutRota = { ad: "ana" };
  }
  ciz(false);
}

void baslat();
pwaBaslat();
for (const olay of ["online", "offline"] as const) {
  window.addEventListener(olay, () => mevcutRota.ad === "ana" && ciz(false));
}
