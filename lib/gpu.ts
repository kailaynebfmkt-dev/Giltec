"use client";

import { getGPUTier } from "detect-gpu";

export type Perfil = "alto" | "medio" | "baixo" | "estatico";

let cache: Promise<Perfil> | null = null;

/**
 * Decide o nível de renderização:
 *  alto/medio → 3D completo (medio com menos partículas e sem pós-processamento pesado)
 *  baixo      → 3D simplificado
 *  estatico   → sem canvas (prefers-reduced-motion ou GPU fraca/sem WebGL)
 */
export function detectarPerfil(): Promise<Perfil> {
  if (typeof window === "undefined") return Promise.resolve("estatico");
  if (cache) return cache;

  cache = (async () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return "estatico";

    // override para testes: /?gpu=alto|medio|baixo|estatico
    const forcado = new URLSearchParams(window.location.search).get("gpu");
    if (forcado === "alto" || forcado === "medio" || forcado === "baixo" || forcado === "estatico") return forcado;

    // sem WebGL → versão estática
    try {
      const c = document.createElement("canvas");
      if (!(c.getContext("webgl2") || c.getContext("webgl"))) return "estatico";
    } catch {
      return "estatico";
    }

    const movel = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || window.innerWidth < 768;
    try {
      const gpu = await getGPUTier();
      if (gpu.type === "BLOCKLISTED") return "estatico";
      // FALLBACK = benchmark indisponível (ex.: offline): assume GPU mediana
      if (gpu.type === "FALLBACK") return movel ? "baixo" : "medio";
      if (gpu.tier <= 1) return movel ? "estatico" : "baixo";
      if (gpu.tier === 2) return movel ? "baixo" : "medio";
      return movel ? "medio" : "alto";
    } catch {
      return movel ? "baixo" : "medio";
    }
  })();
  return cache;
}
