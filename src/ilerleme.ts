// İlerlemenin bellekteki kopyası ile IndexedDB arasındaki köprü ve istatistikler.

import { kayitYaz, topluYaz, tumKayitlar } from "./depo";
import { durum } from "./durum";
import { anahtar, kayitAnahtari, kayitGuncelle, ogrenildiMi, sonCevapYanlisMi, type IlerlemeKaydi } from "./leitner";
import type { OturumSorusu } from "./oturum";
import type { Soru } from "./tipler";

export async function ilerlemeYukle(): Promise<void> {
  try {
    const kayitlar = await tumKayitlar();
    durum.ilerleme = new Map(kayitlar.map((k) => [kayitAnahtari(k), k]));
    durum.kalici = true;
  } catch (e) {
    console.warn("İlerleme yüklenemedi; yalnızca bellekte tutulacak.", e);
    durum.kalici = false;
  }
}

export function kayitBul(desteId: string, soruId: string): IlerlemeKaydi | undefined {
  return durum.ilerleme.get(anahtar(desteId, soruId));
}

async function yaz(k: IlerlemeKaydi): Promise<void> {
  durum.ilerleme.set(kayitAnahtari(k), k);
  if (!durum.kalici) return;
  try {
    await kayitYaz(k);
  } catch (e) {
    console.warn("İlerleme kaydedilemedi.", e);
  }
}

/**
 * Cevabı kaydeder. "Aslında doğruydu" durumunda aynı "onceki" kayıtla tekrar
 * çağrılır; böylece yanlış cevabın etkisi geri alınmış olur.
 */
export function cevabiKaydet(onceki: IlerlemeKaydi | undefined, kimlik: { desteId: string; soruId: string }, dogru: boolean, simdi: number): void {
  void yaz(kayitGuncelle(onceki, kimlik, dogru, simdi));
}

export async function ilerlemeyiDegistir(kayitlar: readonly IlerlemeKaydi[], temizle: boolean): Promise<void> {
  if (temizle) durum.ilerleme.clear();
  for (const k of kayitlar) durum.ilerleme.set(kayitAnahtari(k), k);
  if (durum.kalici) await topluYaz(kayitlar, temizle);
}

export async function ilerlemeyiSifirla(): Promise<void> {
  await ilerlemeyiDegistir([], true);
}

export interface DesteIstatistigi {
  toplam: number;
  ogrenilen: number;
  /** Son cevabı yanlış olan soru sayısı. */
  yanlis: number;
}

/**
 * Verilen soruların (bir destenin tamamı ya da bir haftası) istatistiği.
 * Yalnızca destede hâlâ var olan sorular sayılır; silinmiş soruların kayıtları yok sayılır.
 */
export function istatistik(desteId: string, sorular: readonly Soru[]): DesteIstatistigi {
  let ogrenilen = 0;
  let yanlis = 0;
  for (const s of sorular) {
    const k = kayitBul(desteId, s.id);
    if (ogrenildiMi(k)) ogrenilen++;
    if (sonCevapYanlisMi(k)) yanlis++;
  }
  return { toplam: sorular.length, ogrenilen, yanlis };
}

/** Son cevabı yanlış olan sorular (verilen sırayla). */
export function yanlislar(desteId: string, sorular: readonly Soru[]): OturumSorusu[] {
  return sorular.filter((soru) => sonCevapYanlisMi(kayitBul(desteId, soru.id))).map((soru) => ({ desteId, soru }));
}
