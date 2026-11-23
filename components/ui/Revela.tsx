"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap } from "@/lib/gsap";

type Props = { children: ReactNode; className?: string; atraso?: number; y?: number };

/**
 * Revela o conteúdo quando ele aparece na tela (fade + subida com expo.out), uma única vez.
 * Usa IntersectionObserver (e não posições de rolagem), então não depende da altura da página.
 */
export default function Revela({ children, className = "", atraso = 0, y = 48 }: Props) {
  const el = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const alvo = el.current;
    if (!alvo) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.set(alvo, { autoAlpha: 0, y });
    let tween: gsap.core.Tween | null = null;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        tween = gsap.to(alvo, { autoAlpha: 1, y: 0, duration: 1.3, delay: atraso, ease: "expo.out" });
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(alvo);
    return () => {
      io.disconnect();
      tween?.kill();
    };
  }, [atraso, y]);

  return (
    <div ref={el} className={className}>
      {children}
    </div>
  );
}
