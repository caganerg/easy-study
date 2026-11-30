import { describe, expect, test } from "bun:test";
import { desteDogrula } from "../src/dogrulama";
import { HAFTASIZ, haftaParcasi, haftaParcasiCoz, haftalaraAyir, haftaliMi } from "../src/haftalar";
import type { Deste, Soru } from "../src/tipler";

const dy = (id: string, hafta?: number): Record<string, unknown> => ({
  id,
  tip: "dogru_yanlis",
  soru: "Önerme.",
  dogru: true,
  ...(hafta === undefined ? {} : { hafta }),
});

const deste = (sorular: unknown[], ek: Record<string, unknown> = {}) => ({ surum: 1, id: "d", baslik: "D", ders: "Ders", sorular, ...ek });

function yukle(ham: unknown): Deste {
  const s = desteDogrula(ham);
  if (!s.deste) throw new Error("deste yüklenemedi");
  return s.deste;
}

const idler = (sorular: Soru[]) => sorular.map((s) => s.id);

describe("hafta doğrulaması", () => {
  test("soru ve deste haftaları okunur", () => {
    const s = desteDogrula(deste([dy("q001", 1), dy("q002", 2)], { haftalar: [{ hafta: 1, konu: "Giriş" }] }));
    expect(s.hatalar).toEqual([]);
    expect(s.uyarilar).toEqual([]);
    expect(s.deste?.sorular.map((q) => q.hafta)).toEqual([1, 2]);
    expect(s.deste?.haftalar).toEqual([{ hafta: 1, konu: "Giriş" }]);
  });

  test("geçersiz soru haftası soruyu atlar", () => {
    for (const hafta of [0, -1, 1.5, "1", null]) {
      const s = desteDogrula(deste([dy("q001", 1), { ...dy("q002"), hafta }]));
      expect(idler(s.deste?.sorular ?? [])).toEqual(["q001"]);
      expect(s.hatalar).toHaveLength(1);
      expect(s.hatalar[0]).toMatchObject({ sira: 2, soruId: "q002" });
    }
  });

  test("hatalı haftalar elemanı atlanır, deste yine yüklenir", () => {
    const s = desteDogrula(
      deste([dy("q001", 1)], {
        haftalar: [{ hafta: 1, konu: "A" }, { hafta: 1, konu: "B" }, { hafta: 0, konu: "C" }, { hafta: 2 }, "x", { hafta: 3, konu: "D", fazla: 1 }],
      }),
    );
    expect(s.deste?.haftalar).toEqual([
      { hafta: 1, konu: "A" },
      { hafta: 3, konu: "D" },
    ]);
    expect(s.hatalar).toHaveLength(4);
    expect(s.uyarilar).toHaveLength(1);
  });

  test("dizi olmayan haftalar hatadır ama deste yüklenir", () => {
    const s = desteDogrula(deste([dy("q001", 1)], { haftalar: {} }));
    expect(s.deste?.haftalar).toBeUndefined();
    expect(s.hatalar).toHaveLength(1);
  });
});

describe("haftalara ayırma", () => {
  test("haftasız deste haftalı sayılmaz", () => {
    expect(haftaliMi(yukle(deste([dy("q001")])))).toBe(false);
  });

  test("haftalar artan sırada, haftasızlar sonda; hafta içi sıra korunur", () => {
    const d = yukle(
      deste([dy("q001", 2), dy("q002"), dy("q003", 1), dy("q004", 2), dy("q005", 10)], {
        haftalar: [
          { hafta: 2, konu: "İkinci" },
          { hafta: 7, konu: "Sorusu yok" },
        ],
      }),
    );
    expect(haftaliMi(d)).toBe(true);
    const g = haftalaraAyir(d);
    expect(g.map((h) => h.hafta)).toEqual([1, 2, 10, null]);
    expect(g.map((h) => h.konu)).toEqual([undefined, "İkinci", undefined, undefined]);
    expect(g.map((h) => idler(h.sorular))).toEqual([["q003"], ["q001", "q004"], ["q005"], ["q002"]]);
  });

  test("adres parçası gidiş-dönüş", () => {
    for (const h of [1, 12, null]) expect(haftaParcasiCoz(haftaParcasi(h))).toBe(h);
    expect(haftaParcasi(null)).toBe(HAFTASIZ);
    for (const p of ["0", "01", "-1", "1.5", "x", ""]) expect(haftaParcasiCoz(p)).toBeUndefined();
  });
});
