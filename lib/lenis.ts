"use client";

import Lenis from "lenis";
import { gsap, ScrollTrigger, iniciarGsap } from "./gsap";

let instancia: Lenis | null = null;

export function pegarLenis() {
  return instancia;
}

/** Smooth scroll cinematográfico sincronizado ao ScrollTrigger. */
export function iniciarLenis() {
  if (typeof window === "undefined" || instancia) return instancia;
  iniciarGsap();

  const lenis = new Lenis({
    duration: 1.25,
    easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // expo.out
    smoothWheel: true,
    wheelMultiplier: 0.9,
  });

  lenis.on("scroll", ScrollTrigger.update);
  const tick = (tempo: number) => lenis.raf(tempo * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

  instancia = lenis;
  return lenis;
}

/** onClick para links de âncora (#id): rola até a seção com a suavidade do Lenis. */
export function irPara(href: string) {
  return (e: { preventDefault: () => void }) => {
    const alvo = document.querySelector(href);
    if (!alvo) return;
    e.preventDefault();
    if (instancia) instancia.scrollTo(alvo as HTMLElement, { duration: 1.8, offset: -40 });
    else alvo.scrollIntoView({ behavior: "smooth" });
  };
}

export function destruirLenis() {
  instancia?.destroy();
  instancia = null;
}
