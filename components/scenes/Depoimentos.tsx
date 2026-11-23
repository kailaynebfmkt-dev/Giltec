"use client";

import { useEffect, useState } from "react";
import { depoimentos } from "@/lib/content";
import Titulo from "@/components/ui/Titulo";

/** CENA 08 — DEPOIMENTOS. Cada depoimento entra como legenda de filme sobre fundo desfocado. */
export default function Depoimentos() {
  const itens = depoimentos.itens;
  const [i, setI] = useState(0);
  const [pausado, setPausado] = useState(false);

  useEffect(() => {
    if (pausado) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => setI((v) => (v + 1) % itens.length), 7000);
    return () => window.clearInterval(t);
  }, [pausado, itens.length]);

  const d = itens[i];

  return (
    <section
      id="depoimentos"
      className="cv-depo relative overflow-hidden bg-abismo px-[var(--gutter)] py-[clamp(3rem,6vw,5.5rem)]"
      aria-label="Depoimentos"
      onMouseEnter={() => setPausado(true)}
      onMouseLeave={() => setPausado(false)}
      onFocus={() => setPausado(true)}
      onBlur={() => setPausado(false)}
    >
      {/* fundo desfocado: prédio ao fundo, fora de foco */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(60%_60%_at_20%_30%,#1f4890_0%,transparent_70%),radial-gradient(50%_50%_at_85%_70%,#3d8bff55_0%,transparent_70%)] blur-2xl" />
        <div className="absolute inset-x-0 bottom-0 flex h-2/3 items-end justify-around gap-4 opacity-40 blur-xl">
          {[60, 90, 45, 100, 70, 85].map((h, k) => (
            <div key={k} className="w-[12%] rounded-t-md bg-azul/60" style={{ height: `${h}%` }} />
          ))}
        </div>
        <div className="absolute inset-0 bg-abismo/50" />
      </div>

      <div className="relative mx-auto max-w-[1100px]">
        <Titulo>{depoimentos.titulo}</Titulo>

        <div className="relative flex min-h-[clamp(12rem,24vw,16rem)] flex-col items-center justify-end text-center" aria-live="polite">
          <figure key={i} style={{ animation: "legenda-in 1.2s var(--e-out) both" }}>
            <blockquote className="mx-auto max-w-3xl">
              <p className="inline bg-black/60 px-3 py-1 font-[family-name:var(--f-titulo)] text-[clamp(1.15rem,2.2vw,1.8rem)] font-bold leading-[1.5] text-white [box-decoration-break:clone] [text-shadow:0_2px_12px_rgba(0,0,0,.8)]">
                “{d.texto}”
              </p>
            </blockquote>
            <figcaption className="mt-6 font-mono text-[11px] uppercase tracking-[0.22em] text-nevoa md:text-xs">
              <span className="text-white">{d.nome}</span> · {d.cargo} · {d.cidade}
            </figcaption>
          </figure>
        </div>

        <div className="mt-10 flex justify-center gap-3" role="group" aria-label="Escolher depoimento">
          {itens.map((_, k) => (
            <button
              key={k}
              type="button"
              onClick={() => setI(k)}
              aria-label={`Depoimento ${k + 1}`}
              aria-current={k === i}
              className="group flex h-6 min-w-6 items-center justify-center px-0.5"
            >
              {/* área de toque de 24 px; o ponto visível é menor */}
              <span className={`block h-2.5 rounded-full transition-all duration-700 ${k === i ? "w-10 bg-ciano" : "w-2.5 bg-white/30 group-hover:bg-white/60"}`} />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
