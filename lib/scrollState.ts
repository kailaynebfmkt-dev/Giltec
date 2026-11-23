/** Estado compartilhado entre o DOM e os loops de render 3D, sem re-render do React. */
export const cena = {
  /** progresso 0→1 da animação do VRF (conduzido por tempo, não por rolagem). */
  vrf: 0,
  /** ponteiro normalizado -1→1 */
  mouseX: 0,
  mouseY: 0,
};

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const suave = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
