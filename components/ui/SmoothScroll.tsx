"use client";

import { useEffect } from "react";
import { destruirLenis, iniciarLenis } from "@/lib/lenis";
import { ScrollTrigger } from "@/lib/gsap";

/** Inicializa Lenis + GSAP/ScrollTrigger. Desligado com prefers-reduced-motion. */
export default function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    iniciarLenis();
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    return () => {
      window.removeEventListener("load", refresh);
      destruirLenis();
    };
  }, []);
  return null;
}
