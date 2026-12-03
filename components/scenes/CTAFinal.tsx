"use client";

import { useEffect, useRef } from "react";
import { ctaFinal } from "@/lib/content";
import BotaoAgendar from "@/components/ui/BotaoAgendar";
import Button from "@/components/ui/Button";
import Revela from "@/components/ui/Revela";

/** Partículas de ar frio subindo lentamente, como créditos finais (canvas 2D leve). */
function Subindo() {
  const cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = cv.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = 0, h = 0, raf = 0, visivel = true;
    const ps = Array.from({ length: window.innerWidth < 700 ? 40 : 90 }, (_, i) => ({ x: ((i * 97) % 100) / 100, y: ((i * 53) % 100) / 100, r: 0.8 + ((i * 31) % 10) / 6, v: 0.015 + ((i * 17) % 10) / 500 }));
    const ajustar = () => {
      w = c.clientWidth; h = c.clientHeight;
      c.width = w * dpr; c.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    ajustar();
    window.addEventListener("resize", ajustar);
    const io = new IntersectionObserver(([e]) => { visivel = e.isIntersecting; });
    io.observe(c);
    let ult = performance.now();
    const quadro = (t: number) => {
      raf = requestAnimationFrame(quadro);
      if (!visivel) { ult = t; return; }
      const dt = Math.min((t - ult) / 1000, 0.1);
      ult = t;
      ctx.clearRect(0, 0, w, h);
      for (const p of ps) {
        if (!reduzido) p.y -= p.v * dt;
        if (p.y < -0.05) { p.y = 1.05; }
        ctx.globalAlpha = 0.18 + p.r * 0.14;
        ctx.fillStyle = "#9fdcff";
        ctx.beginPath();
        ctx.arc(p.x * w, p.y * h, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };
    raf = requestAnimationFrame(quadro);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", ajustar); io.disconnect(); };
  }, []);
  return <canvas ref={cv} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />;
}

/** CTA FINAL ("créditos finais"). */
export default function CTAFinal() {
  return (
    <section id="contato" className="cv-cta relative overflow-hidden bg-[radial-gradient(80%_60%_at_50%_100%,#0b2d6b_0%,#050f26_70%)] px-[var(--gutter)] py-[clamp(3.5rem,7vw,6rem)]" aria-label="Contato">
      <Subindo />
      <div className="relative mx-auto max-w-[1100px] text-center">
        <Revela>
          <p className="mb-5 font-mono text-[11px] uppercase tracking-[0.3em] text-ciano md:text-xs">Fale com a Giltec</p>
          <h2 className="mx-auto max-w-4xl text-[clamp(1.7rem,3.6vw,3.2rem)] font-black uppercase leading-[0.98]">{ctaFinal.titulo}</h2>
          <p className="mx-auto mt-4 max-w-2xl text-[clamp(0.95rem,1.2vw,1.1rem)] text-nevoa">{ctaFinal.sub}</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3 max-sm:flex-col">
            <BotaoAgendar>{ctaFinal.agendar.rotulo}</BotaoAgendar>
            <Button href={ctaFinal.contato.href} variante="secundario">{ctaFinal.contato.rotulo}</Button>
            <Button href={ctaFinal.instagram.href} variante="secundario">{ctaFinal.instagram.rotulo}</Button>
          </div>
        </Revela>
      </div>
    </section>
  );
}
