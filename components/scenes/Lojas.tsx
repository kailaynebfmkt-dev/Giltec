"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { mulberry32 } from "@/lib/rng";
import { lojas } from "@/lib/content";
import Titulo from "@/components/ui/Titulo";
import Revela from "@/components/ui/Revela";

/* Mapa estilizado do Litoral Norte (low-poly). Coordenadas aproximadas: x = (lon+50.45)/0.85*500+50 ; y = (-29.25-lat)*600+50. */
const COSTA: [number, number][] = [[512, 0], [479, 98], [430, 200], [380, 290], [309, 350], [265, 420], [244, 482], [215, 540], [191, 590], [165, 660], [150, 700]];
const TERRA = `M0 0 L${COSTA.map((p) => p.join(" ")).join(" L")} L0 700 Z`;

const PINS = {
  osorio: { x: 156, y: 434, nome: "Osório" },
  imbe: { x: 244, y: 482, nome: "Imbé" },
};
/** `lado`: rótulo à direita ("d") ou à esquerda ("e") do ponto. */
const CIDADES = [
  { nome: "Torres", x: 479, y: 98, lado: "e" },
  { nome: "Capão da Canoa", x: 309, y: 350, lado: "d" },
  { nome: "Tramandaí", x: 236, y: 452, lado: "d" },
  { nome: "Cidreira", x: 191, y: 590, lado: "d" },
] as const;

function triangulos() {
  const rnd = mulberry32(51);
  const pts: [number, number][][] = [];
  const passo = 46;
  const cols = Math.ceil(520 / passo) + 1;
  const lins = Math.ceil(720 / passo) + 1;
  const g: [number, number][][] = [];
  for (let r = 0; r < lins; r++) {
    g[r] = [];
    for (let c = 0; c < cols; c++) g[r][c] = [c * passo + (rnd() - 0.5) * 22, r * passo + (rnd() - 0.5) * 22];
  }
  for (let r = 0; r < lins - 1; r++)
    for (let c = 0; c < cols - 1; c++) {
      pts.push([g[r][c], g[r][c + 1], g[r + 1][c]]);
      pts.push([g[r][c + 1], g[r + 1][c + 1], g[r + 1][c]]);
    }
  return pts.map((t, i) => ({ d: `M${t.map((p) => p.map((v) => v.toFixed(1)).join(" ")).join("L")}Z`, tom: 0.1 + rnd() * 0.5, i }));
}
const TRIS = triangulos();

/** CENA 09 — NOSSAS LOJAS. Mapa low-poly com pins pulsando e linhas de cobertura + cartões das duas lojas. */
export default function Lojas() {
  const mapa = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = mapa.current;
    if (!svg) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const linhas = svg.querySelectorAll<SVGPathElement>("[data-cobertura]");
    const rotulos = svg.querySelectorAll("[data-cidade]");
    linhas.forEach((l) => {
      const len = l.getTotalLength();
      gsap.set(l, { strokeDasharray: len, strokeDashoffset: len });
    });
    gsap.set(rotulos, { opacity: 0 });
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        gsap.to(linhas, { strokeDashoffset: 0, duration: 2.2, ease: "power3.inOut", stagger: 0.18 });
        gsap.to(rotulos, { opacity: 1, duration: 1, delay: 1.2, stagger: 0.15 });
      },
      { threshold: 0.3 },
    );
    io.observe(svg);
    return () => io.disconnect();
  }, []);

  const curva = (a: { x: number; y: number }, b: { x: number; y: number }) => {
    const mx = (a.x + b.x) / 2 - (b.y - a.y) * 0.18;
    const my = (a.y + b.y) / 2 + (b.x - a.x) * 0.18;
    return `M${a.x} ${a.y} Q${mx} ${my} ${b.x} ${b.y}`;
  };

  return (
    <section id="lojas" className="cv-lojas relative overflow-hidden bg-[linear-gradient(180deg,#050f26,#07193f_60%,#050f26)] px-[var(--gutter)] py-[clamp(3rem,6vw,5.5rem)]" aria-label="Nossas lojas">
      <div className="mx-auto max-w-[1180px]">
        <Titulo sub={lojas.sub}>
          {lojas.titulo}
        </Titulo>

        <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
          <Revela>
            <svg ref={mapa} viewBox="0 0 520 720" role="img" aria-label="Mapa estilizado do Litoral Norte Gaúcho com as lojas de Osório e Imbé" className="mx-auto h-auto w-full max-w-[440px]">
              <defs>
                <clipPath id="terra"><path d={TERRA} /></clipPath>
                <radialGradient id="mar" cx="1" cy="0.3" r="1"><stop offset="0" stopColor="#0b3a82" /><stop offset="1" stopColor="#050f26" /></radialGradient>
              </defs>
              <rect width="520" height="720" fill="url(#mar)" rx="22" />
              <g clipPath="url(#terra)">
                <path d={TERRA} fill="#12336f" />
                {TRIS.map((t) => <path key={t.i} d={t.d} fill="#3d8bff" opacity={t.tom * 0.55} stroke="#7fd4ff" strokeOpacity="0.12" strokeWidth="0.6" />)}
              </g>
              <path d={`M${COSTA.map((p) => p.join(" ")).join(" L")}`} fill="none" stroke="#7fd4ff" strokeWidth="2.4" strokeLinejoin="round" />

              {/* cobertura: linhas das lojas até as cidades atendidas */}
              {CIDADES.map((c) => (
                <path key={c.nome} data-cobertura d={curva(c.y > 460 ? PINS.imbe : PINS.osorio, c)} fill="none" stroke="#7fd4ff" strokeOpacity="0.75" strokeWidth="1.6" strokeDasharray="4 5" />
              ))}
              {CIDADES.map((c) => (
                <g key={c.nome} data-cidade>
                  <circle cx={c.x} cy={c.y} r="4" fill="#c9d6ea" />
                  <text x={c.lado === "d" ? c.x + 9 : c.x - 9} y={c.y + 4} textAnchor={c.lado === "d" ? "start" : "end"} fill="#c9d6ea" fontSize="13" fontFamily="var(--font-texto), sans-serif">{c.nome}</text>
                </g>
              ))}

              {/* pins pulsando */}
              {Object.values(PINS).map((p) => (
                <g key={p.nome}>
                  <circle cx={p.x} cy={p.y} r="8" fill="none" stroke="#3d8bff" strokeWidth="2">
                    <animate attributeName="r" values="8;30" dur="2.4s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.9;0" dur="2.4s" repeatCount="indefinite" />
                  </circle>
                  <circle cx={p.x} cy={p.y} r="8" fill="#3d8bff" stroke="#fff" strokeWidth="2.5" />
                  <text x={p.x + (p.nome === "Osório" ? -14 : 16)} y={p.nome === "Osório" ? p.y - 14 : p.y + 24} textAnchor={p.nome === "Osório" ? "end" : "start"} fill="#fff" fontSize="17" fontWeight="800" fontFamily="var(--font-titulo), sans-serif">{p.nome.toUpperCase()}</text>
                </g>
              ))}
              <text x="470" y="330" fill="#7fd4ff" fillOpacity="0.5" fontSize="12" letterSpacing="4" textAnchor="middle" transform="rotate(90 470 330)">OCEANO ATLÂNTICO</text>
            </svg>
          </Revela>

          <ul className="grid gap-5">
            {lojas.itens.map((l, i) => (
              <li key={l.id} className="list-none">
                <Revela atraso={0.1 * i} className="rounded-3xl border border-white/15 bg-white/[0.06] p-7 backdrop-blur-xl">
                  <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-ciano">Loja {String(i + 1).padStart(2, "0")}</p>
                  <h3 className="mt-2 font-[family-name:var(--f-titulo)] text-3xl font-black uppercase">{l.nome}</h3>
                  <dl className="mt-5 space-y-3 text-[0.95rem]">
                    <div className="flex gap-4"><dt className="w-20 shrink-0 font-mono text-[11px] uppercase tracking-[0.2em] text-nevoa/70">Endereço</dt><dd className="text-nevoa">{l.endereco}</dd></div>
                    <div className="flex gap-4"><dt className="w-20 shrink-0 font-mono text-[11px] uppercase tracking-[0.2em] text-nevoa/70">Telefone</dt><dd className="text-nevoa">{l.telefone}</dd></div>
                    <div className="flex gap-4"><dt className="w-20 shrink-0 font-mono text-[11px] uppercase tracking-[0.2em] text-nevoa/70">Horário</dt><dd className="text-nevoa">{l.horario}</dd></div>
                  </dl>
                  <a
                    href={l.mapa}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-6 inline-flex items-center gap-2 rounded-full bg-gelo px-6 py-3.5 text-xs font-bold uppercase tracking-[0.14em] text-abismo shadow-[0_8px_30px_-8px_rgba(61,139,255,.9)] transition-transform hover:-translate-y-0.5"
                  >
                    Como chegar <span aria-hidden="true">→</span>
                    <span className="sr-only"> — {l.nome} no Google Maps (abre em nova aba)</span>
                  </a>
                </Revela>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
