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

const FOLGA = 40; // distância entre o topo da tela e a seção

/**
 * Rola até a seção. Algumas seções do caminho só ganham a altura real quando chegam perto da tela
 * (content-visibility), o que desloca o destino: por isso a posição é conferida na chegada.
 */
export function rolarAte(alvo: HTMLElement) {
  if (!instancia) {
    alvo.scrollIntoView({ behavior: "smooth" });
    return;
  }
  const rolar = (duration: number, correcoes: number) => {
    instancia?.resize();
    instancia?.scrollTo(alvo, {
      duration,
      offset: -FOLGA,
      onComplete: () => {
        // espera o navegador recalcular o layout antes de medir
        setTimeout(() => {
          if (correcoes > 0 && Math.abs(alvo.getBoundingClientRect().top - FOLGA) > 6) rolar(0.7, correcoes - 1);
        }, 120);
      },
    });
  };
  rolar(1.8, 3);
}

/** onClick para links de âncora (#id): rola até a seção com a suavidade do Lenis. */
export function irPara(href: string) {
  return (e: { preventDefault: () => void }) => {
    const alvo = document.querySelector<HTMLElement>(href);
    if (!alvo) return;
    e.preventDefault();
    rolarAte(alvo);
  };
}

export function destruirLenis() {
  instancia?.destroy();
  instancia = null;
}
