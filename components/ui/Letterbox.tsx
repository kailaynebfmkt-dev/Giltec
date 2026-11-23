"use client";

import { useEffect, useRef } from "react";

/**
 * Barras de cinema 2.39:1. A abertura (barras fechadas → abertas) é CSS puro, roda assim que a
 * página pinta e não depende de JavaScript nem de rolagem. O JS só recolhe as barras com
 * suavidade quando a pessoa já rolou a primeira tela. Só `transform`: não causa layout nem CLS.
 */
export default function Letterbox() {
  const raiz = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = raiz.current;
    if (!el) return;
    const aoRolar = () => {
      const p = Math.min(window.scrollY / (window.innerHeight * 0.6), 1);
      el.style.setProperty("--lbp", p.toFixed(3));
    };
    aoRolar();
    window.addEventListener("scroll", aoRolar, { passive: true });
    return () => window.removeEventListener("scroll", aoRolar);
  }, []);

  return (
    <div ref={raiz} aria-hidden="true">
      <div className="lb-barra lb-topo" />
      <div className="lb-barra lb-base" />
    </div>
  );
}
