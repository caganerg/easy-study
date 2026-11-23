// Seçenek düğmeli soru tiplerinin (çoktan seçmeli, doğru/yanlış) ortak sonuç gösterimi.

/** Düğmeyi kilitler; doğru seçenek ✓, seçilmiş yanlış seçenek ✗ ile işaretlenir. */
export function secenekIsaretle(d: HTMLButtonElement, dogruMu: boolean, secildiMi: boolean): void {
  d.disabled = true;
  const isaret = d.querySelector(".secenek-isaret");
  if (dogruMu) {
    d.classList.add("dogru");
    if (isaret) isaret.textContent = "✓";
  } else if (secildiMi) {
    d.classList.add("yanlis");
    if (isaret) isaret.textContent = "✗";
  }
  if (secildiMi) d.setAttribute("aria-current", "true");
}
