"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { metodo } from "@/lib/content";
import BotaoAgendar from "@/components/ui/BotaoAgendar";
import Titulo from "@/components/ui/Titulo";

/** Cristal de gelo que "congela" a etapa concluída. */
function Cristal() {
  return (
    <svg viewBox="-60 -60 120 120" className="h-full w-full" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <path key={a} d="M0 0V-46M0 -28l-9 -10M0 -28l9 -10M0 -14l-6 -7M0 -14l6 -7" transform={`rotate(${a})`} />
      ))}
    </svg>
  );
}

/** O MÉTODO GILTEC. Linha de ar frio percorre 5 etapas; cada uma "congela" ao ser concluída. */
export default function Metodo() {
  const raiz = useRef<HTMLDivElement>(null);
  const linha = useRef<HTMLDivElement>(null);
  const etapas = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const el = raiz.current;
    if (!el) return;
    const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const marcar = (p: number) => {
      if (linha.current) linha.current.style.setProperty("--p", String(p));
      etapas.current.forEach((e, i) => e && (e.dataset.feito = p >= (i + 0.35) / metodo.etapas.length ? "1" : "0"));
    };
    if (reduzido) {
      marcar(1);
      return;
    }
    marcar(0);
    // quando o método aparece, a linha de ar frio percorre as etapas sozinha (por tempo)
    const estado = { p: 0 };
    let tween: gsap.core.Tween | null = null;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        tween = gsap.to(estado, { p: 1, duration: 6, ease: "power1.inOut", delay: 0.3, onUpdate: () => marcar(estado.p) });
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      tween?.kill();
    };
  }, []);

  return (
    <section id="metodo" className="relative bg-[linear-gradient(180deg,#050f26_0%,#0b2d6b_50%,#050f26_100%)] px-[var(--gutter)] py-[clamp(3rem,6vw,5.5rem)]" aria-label="Método Giltec">
      <div className="mx-auto max-w-[1180px]">
        <Titulo sub="Um processo claro, do primeiro contato ao acompanhamento — sem surpresas para o síndico ou para o empresário.">
          {metodo.titulo}
        </Titulo>

        <div ref={raiz} className="relative">
          {/* linha de ar frio */}
          <div
            ref={linha}
            aria-hidden="true"
            className="absolute bottom-8 left-[1.45rem] top-8 w-[3px] rounded-full bg-white/10 lg:bottom-auto lg:left-0 lg:right-0 lg:top-[1.45rem] lg:h-[3px] lg:w-auto"
            style={{ ["--p" as string]: 0 }}
          >
            <div className="absolute inset-0 origin-top rounded-full bg-gradient-to-b from-gelo to-ciano shadow-[0_0_18px_var(--c-gelo)] [transform:scaleY(var(--p))] lg:origin-left lg:bg-gradient-to-r lg:[transform:scaleX(var(--p))]" />
          </div>

          <ol className="relative grid gap-12 lg:grid-cols-5 lg:gap-6">
            {metodo.etapas.map((e, i) => (
              <li
                key={e.n}
                ref={(el) => { etapas.current[i] = el; }}
                data-feito="0"
                className="group relative flex gap-5 pl-0 lg:flex-col lg:gap-6"
              >
                <span className="relative z-10 flex h-[2.9rem] w-[2.9rem] shrink-0 items-center justify-center rounded-full border-2 border-white/25 bg-abismo font-[family-name:var(--f-display)] text-xl text-nevoa transition-all duration-1000 [transition-timing-function:var(--e-out)] group-data-[feito=1]:border-ciano group-data-[feito=1]:bg-[#0b3a82] group-data-[feito=1]:text-white group-data-[feito=1]:shadow-[0_0_0_6px_rgba(127,212,255,.12),0_0_30px_rgba(127,212,255,.55)]">
                  {e.n}
                </span>
                <div className="relative">
                  <span aria-hidden="true" className="pointer-events-none absolute -left-3 -top-5 h-14 w-14 scale-50 text-ciano/0 transition-all duration-[1400ms] [transition-timing-function:var(--e-out)] group-data-[feito=1]:scale-100 group-data-[feito=1]:text-ciano/45 lg:-top-8 lg:left-auto lg:right-0 lg:h-20 lg:w-20">
                    <Cristal />
                  </span>
                  <h3 className="text-[clamp(1rem,1.4vw,1.2rem)] font-extrabold leading-tight text-nevoa transition-colors duration-1000 group-data-[feito=1]:text-white">{e.nome}</h3>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-12 flex justify-center max-sm:flex-col">
          <BotaoAgendar>Começar pela visita técnica</BotaoAgendar>
        </div>
      </div>
    </section>
  );
}
