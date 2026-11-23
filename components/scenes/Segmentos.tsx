"use client";

import { useRef, useState } from "react";
import { segmentos } from "@/lib/content";
import { linkContato } from "@/lib/contato";
import Titulo from "@/components/ui/Titulo";
import Revela from "@/components/ui/Revela";

type Item = (typeof segmentos.itens)[number];

/** Motivo gráfico de cada pôster (linhas brancas sobre azul). */
function Arte({ id }: { id: string }) {
  const p = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (id === "condominios")
    return (
      <svg viewBox="0 0 160 200" className="h-full w-full" aria-hidden="true">
        <g {...p}>
          <rect x="30" y="30" width="60" height="150" /><rect x="90" y="70" width="44" height="110" />
          {[0, 1, 2, 3, 4, 5, 6].map((r) => [0, 1].map((c) => <rect key={`${r}${c}`} x={40 + c * 24} y={42 + r * 19} width="12" height="9" />))}
          {[0, 1, 2, 3, 4].map((r) => <rect key={`b${r}`} x="104" y={82 + r * 19} width="12" height="9" />)}
          <path d="M20 180h120" />
        </g>
      </svg>
    );
  if (id === "empresas")
    return (
      <svg viewBox="0 0 160 200" className="h-full w-full" aria-hidden="true">
        <g {...p}>
          <path d="M20 90 32 50h96l12 40" /><path d="M28 90v90h104V90" /><path d="M20 90h120" />
          <rect x="62" y="124" width="36" height="56" /><rect x="38" y="104" width="16" height="22" /><rect x="106" y="104" width="16" height="22" />
          <path d="M44 50v-16M116 50V34" />
        </g>
      </svg>
    );
  return (
    <svg viewBox="0 0 160 200" className="h-full w-full" aria-hidden="true">
      <g {...p}>
        <path d="M20 170h120M30 170V70l50-34 50 34v100" /><path d="M30 70h100M55 170V95h50v75M55 120h50M80 95v75" />
        <path d="M120 40v-20M110 30h20" />
      </g>
    </svg>
  );
}

function Poster({ item, indice }: { item: Item; indice: number }) {
  const raiz = useRef<HTMLDivElement>(null);
  const [virado, setVirado] = useState(false);

  // inclinação + reflexo de luz seguem o ponteiro (variáveis CSS, sem re-render)
  const mover = (e: React.PointerEvent) => {
    const el = raiz.current;
    if (!el || e.pointerType === "touch") return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--ry", `${(x - 0.5) * 14}deg`);
    el.style.setProperty("--rx", `${(0.5 - y) * 12}deg`);
    el.style.setProperty("--gx", `${x * 100}%`);
    el.style.setProperty("--gy", `${y * 100}%`);
  };
  const soltar = () => {
    const el = raiz.current;
    if (!el) return;
    el.style.setProperty("--ry", "0deg");
    el.style.setProperty("--rx", "0deg");
    setVirado(false);
  };

  const etiqueta = ["Prédios e áreas comuns", "Do comércio ao hotel", "Da planta à entrega"][indice];

  return (
    <li className="[perspective:1400px]">
      <div
        ref={raiz}
        onPointerMove={mover}
        onPointerEnter={(e) => e.pointerType !== "touch" && setVirado(true)}
        onPointerLeave={soltar}
        className="relative aspect-[2/3] w-full transition-transform duration-300 ease-out [transform-style:preserve-3d] [transform:rotateX(var(--rx,0deg))_rotateY(var(--ry,0deg))]"
        style={{ ["--gx" as string]: "50%", ["--gy" as string]: "30%" }}
      >
        {/* o pôster vira como um todo: frente e verso */}
        <div
          className="absolute inset-0 transition-transform duration-[900ms] [transform-style:preserve-3d] [transition-timing-function:var(--e-inout)]"
          style={{ transform: virado ? "rotateY(180deg)" : "rotateY(0deg)" }}
        >
          {/* FRENTE */}
          <div className="absolute inset-0 overflow-hidden rounded-2xl border border-white/15 bg-[linear-gradient(160deg,#1f4890_0%,#0b2d6b_45%,#050f26_100%)] p-6 [backface-visibility:hidden] md:p-8">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-70 mix-blend-overlay" style={{ background: "radial-gradient(circle at var(--gx) var(--gy), rgba(255,255,255,.55), transparent 45%)" }} />
            <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-ciano">{etiqueta}</p>
            <div className="mx-auto mt-4 h-[42%] w-[62%] text-white/90">
              <Arte id={item.id} />
            </div>
            <h3 className="mt-5 font-[family-name:var(--f-titulo)] text-[clamp(1.3rem,2vw,1.8rem)] font-black uppercase leading-none">{item.nome}</h3>
            <p className="mt-3 text-sm text-nevoa">{item.resumo}</p>
            <button
              type="button"
              aria-expanded={virado}
              onClick={() => setVirado((v) => !v)}
              className="absolute inset-0 rounded-2xl"
              aria-label={`${item.nome}: ${virado ? "ocultar" : "ver"} benefícios`}
            />
            <p aria-hidden="true" className="absolute inset-x-0 bottom-5 text-center font-mono text-[10px] uppercase tracking-[0.25em] text-nevoa/70">toque para virar</p>
          </div>

          {/* VERSO */}
          <div
            inert={!virado}
            className="absolute inset-0 flex flex-col overflow-hidden rounded-2xl border border-ciano/40 bg-[linear-gradient(200deg,#0b2d6b_0%,#050f26_100%)] p-6 [backface-visibility:hidden] [transform:rotateY(180deg)] md:p-8"
          >
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-60 mix-blend-overlay" style={{ background: "radial-gradient(circle at calc(100% - var(--gx)) var(--gy), rgba(127,212,255,.5), transparent 45%)" }} />
            <h3 className="font-[family-name:var(--f-titulo)] text-2xl font-black uppercase">{item.nome}</h3>
            <p className="mt-3 text-nevoa">{item.detalhe}</p>
            <ul className="mt-5 space-y-2.5">
              {item.beneficios.map((b) => (
                <li key={b} className="flex gap-3 text-sm font-semibold">
                  <span aria-hidden="true" className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-ciano shadow-[0_0_10px_var(--c-ciano)]" />
                  {b}
                </li>
              ))}
            </ul>
            <a
              href={linkContato(item.whats)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-auto rounded-full bg-gelo px-5 py-3.5 text-center text-xs font-bold uppercase tracking-[0.14em] text-abismo shadow-[0_8px_30px_-8px_rgba(61,139,255,.9)] transition-transform hover:-translate-y-0.5"
            >
              Falar sobre {item.nome.toLowerCase()}
            </a>
          </div>
        </div>
      </div>
    </li>
  );
}

/** PARA QUEM. Três pôsteres de filme com tilt, reflexo e verso com benefícios + contato pré-pronto. */
export default function Segmentos() {
  return (
    <section id="segmentos" className="relative bg-[radial-gradient(90%_60%_at_50%_0%,#0b2d6b_0%,#050f26_75%)] px-[var(--gutter)] py-[clamp(3rem,6vw,5.5rem)]" aria-label="Para quem">
      <div className="mx-auto max-w-[1180px]">
        <Titulo sub="Cada segmento tem uma necessidade. A Giltec projeta, instala e mantém a solução certa para cada um.">
          {segmentos.titulo}
        </Titulo>
        <Revela atraso={0.1}>
          <ul className="mx-auto grid max-w-[980px] gap-6 md:grid-cols-3 md:gap-6 lg:gap-8">
            {segmentos.itens.map((item, i) => (
              <Poster key={item.id} item={item} indice={i} />
            ))}
          </ul>
        </Revela>
      </div>
    </section>
  );
}
