/** Espelho dos tokens do globals.css para uso em shaders / Three.js. */
export const cores = {
  azul: "#1f4890",
  azulMarinho: "#0b2d6b",
  abismo: "#050f26",
  gelo: "#3d8bff",
  ciano: "#7fd4ff",
  branco: "#ffffff",
  nevoa: "#c9d6ea",
} as const;

export const easings = {
  inOut: "power3.inOut",
  out: "expo.out",
} as const;

/** Razão do letterbox cinematográfico (anamórfico). */
export const LETTERBOX_RATIO = 2.39;
