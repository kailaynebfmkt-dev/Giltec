"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { confianca } from "@/lib/content";

/** Faixa de confiança: números que contam sozinhos quando a faixa aparece (por tempo, sem scrub). */
export default function Confianca() {
  const raiz = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = raiz.current;
    if (!el) return;
    const nums = Array.from(el.querySelectorAll<HTMLElement>("[data-conta]"));
    const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduzido) return; // o HTML já traz o valor final

    const zerar = () => nums.forEach((n) => (n.textContent = "0"));
    zerar();
    let tween: gsap.core.Tween | null = null;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const estado = nums.map(() => ({ v: 0 }));
        tween = gsap.to(estado, {
          v: (i: number) => Number(nums[i].dataset.conta),
          duration: 2.2,
          ease: "power3.out",
          stagger: 0.15,
          onUpdate: () => nums.forEach((n, i) => (n.textContent = String(Math.round(estado[i].v)))),
        });
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      tween?.kill();
    };
  }, []);

  return (
    <section ref={raiz} id="sobre" className="relative overflow-hidden border-y border-white/10 bg-[linear-gradient(180deg,#07193f,#050f26)] px-[var(--gutter)] py-[clamp(2.5rem,5vw,4rem)]" aria-label="A Giltec em números">
      <div aria-hidden="true" className="pointer-events-none absolute -left-24 top-1/2 h-72 w-72 -translate-y-1/2 rounded-full bg-gelo/20 blur-3xl" style={{ animation: "respira 7s ease-in-out infinite" }} />
      <div className="relative mx-auto grid max-w-[1180px] items-center gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
        <div>
          <h2 className="text-[clamp(1.3rem,2.3vw,2.05rem)] font-black uppercase leading-[1.04]">{confianca.titulo}</h2>
          <ul className="mt-7 flex flex-wrap gap-2.5" aria-label="Áreas de atuação">
            {confianca.itens.map((t) => (
              <li key={t} className="rounded-full border border-ciano/30 bg-ciano/10 px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-ciano">
                {t}
              </li>
            ))}
          </ul>
        </div>

        <ul className="grid grid-cols-3 gap-4">
          {confianca.numeros.map((n) => (
            <li key={n.rotulo} className="rounded-2xl border border-white/12 bg-white/[0.05] p-4 text-center backdrop-blur-md md:p-6">
              <span className="block font-[family-name:var(--f-display)] text-[clamp(2rem,3.8vw,3.3rem)] leading-none text-white">
                {n.prefixo}
                <span {...(n.semContagem ? {} : { "data-conta": n.valor })}>{n.valor}</span>
              </span>
              <span className="mt-2 block font-mono text-[10px] uppercase leading-snug tracking-[0.16em] text-nevoa md:text-[11px]">{n.rotulo}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
