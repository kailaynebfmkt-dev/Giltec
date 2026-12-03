"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { gsap, iniciarGsap } from "@/lib/gsap";
import { detectarPerfil, type Perfil } from "@/lib/gpu";
import { cena } from "@/lib/scrollState";
import { BEATS } from "@/lib/vrf";
import { vrf } from "@/lib/content";
import BotaoAgendar from "@/components/ui/BotaoAgendar";
import Revela from "@/components/ui/Revela";
import VRFDetalhes from "./VRFDetalhes";

const VRFCanvas = dynamic(() => import("@/components/three/VRFCanvas"), { ssr: false });

/* ───────── extras visuais de cada beat ───────── */

function ExtraEconomia() {
  return (
    <div className="mt-6 w-full max-w-sm space-y-3" aria-hidden="true">
      <div>
        <div className="mb-1 flex justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-nevoa">
          <span>Split convencional</span>
          <span>100%</span>
        </div>
        <div className="h-2.5 overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-full rounded-full bg-[#ff7a6b]" />
        </div>
      </div>
      <div>
        <div className="mb-1 flex justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-ciano">
          <span>Sistema VRF</span>
          <span>~60–70%</span>
        </div>
        <div className="h-2.5 overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-[65%] rounded-full bg-gradient-to-r from-gelo to-ciano shadow-[0_0_14px_var(--c-gelo)]" />
        </div>
      </div>
    </div>
  );
}

function ExtraControle() {
  return (
    <ul className="mt-6 flex flex-wrap gap-2.5">
      {vrf.salas.map((s) => (
        <li key={s.nome} className="rounded-xl border border-white/20 bg-abismo/60 px-4 py-2 backdrop-blur-md">
          <span className="block font-mono text-[10px] uppercase tracking-[0.2em] text-nevoa">{s.nome}</span>
          <span className="font-[family-name:var(--f-display)] text-3xl leading-none text-ciano">{s.temp}°C</span>
        </li>
      ))}
    </ul>
  );
}

function ExtraFachada() {
  return (
    <p className="mt-6 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.2em] text-nevoa" aria-hidden="true">
      <span className="inline-block h-3 w-3 rounded-sm bg-[#ff7a6b]" /> splits na fachada
      <span className="mx-1 opacity-40">→</span>
      <span className="inline-block h-3 w-3 rounded-sm bg-ciano" /> só no telhado
    </p>
  );
}

const extras = [null, <ExtraEconomia key="e" />, <ExtraControle key="c" />, <ExtraFachada key="f" />, null];

/* ───────── comparativo animado: Split × VRF ───────── */

function Comparativo() {
  const raiz = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = raiz.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const linhas = el.querySelectorAll("[data-linha]");
    const caixas = el.querySelectorAll("[data-caixa]");
    const barras = el.querySelectorAll<HTMLElement>("[data-barra]");
    gsap.set(linhas, { autoAlpha: 0, y: 40 });
    gsap.set(caixas, { scale: 0, transformOrigin: "50% 50%" });
    gsap.set(barras, { scaleX: 0, transformOrigin: "0% 50%" });
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        gsap.to(linhas, { autoAlpha: 1, y: 0, duration: 1.1, ease: "expo.out", stagger: 0.18 });
        gsap.to(caixas, { scale: 1, duration: 0.7, ease: "back.out(2)", stagger: { each: 0.03, from: "random" }, delay: 0.3 });
        gsap.to(barras, { scaleX: 1, duration: 1.6, ease: "expo.out", delay: 0.6, stagger: 0.15 });
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const c = vrf.comparativo;
  return (
    <div ref={raiz} className="relative bg-abismo px-[var(--gutter)] pb-[clamp(3rem,6vw,5rem)] pt-[clamp(2.5rem,5vw,4rem)]">
      <div className="mx-auto max-w-[1200px]">
        <h3 className="mb-7 text-[clamp(1.3rem,2.4vw,2.1rem)] font-extrabold uppercase">
          {c.colunas[0]} <span className="text-nevoa/60">vs.</span> <span className="text-ciano">{c.colunas[1]}</span>
        </h3>

        <div className="hidden grid-cols-[1fr_1.4fr_1.4fr] gap-x-6 border-b border-white/15 pb-3 font-mono text-[11px] uppercase tracking-[0.25em] text-nevoa md:grid">
          <span />
          <span>{c.colunas[0]}</span>
          <span className="text-ciano">{c.colunas[1]}</span>
        </div>

        <ul>
          {c.linhas.map((l, i) => (
            <li key={l.criterio} data-linha className="grid gap-x-6 gap-y-2 border-b border-white/10 py-7 md:grid-cols-[1fr_1.4fr_1.4fr] md:items-center">
              <h4 className="font-[family-name:var(--f-titulo)] text-xl font-extrabold uppercase md:text-2xl">{l.criterio}</h4>

              <div>
                <p className="text-nevoa">{l.split}</p>
                {i === 0 && (
                  <div className="mt-3 grid w-40 grid-cols-6 gap-1" aria-hidden="true">
                    {Array.from({ length: 18 }, (_, k) => (
                      <span key={k} data-caixa className="h-3 rounded-[2px] bg-[#ff7a6b]" />
                    ))}
                  </div>
                )}
                {i === 1 && (
                  <div className="mt-3 h-2 w-full max-w-xs overflow-hidden rounded-full bg-white/10" aria-hidden="true">
                    <div data-barra className="h-full w-full rounded-full bg-[#ff7a6b]" />
                  </div>
                )}
              </div>

              <div>
                <p className="font-semibold text-white">{l.vrf}</p>
                {i === 0 && (
                  <div className="mt-3 grid w-40 grid-cols-6 gap-1" aria-hidden="true">
                    {Array.from({ length: 3 }, (_, k) => (
                      <span key={k} data-caixa className="col-span-2 h-3 rounded-[2px] bg-ciano shadow-[0_0_10px_var(--c-ciano)]" />
                    ))}
                  </div>
                )}
                {i === 1 && (
                  <div className="mt-3 h-2 w-full max-w-xs overflow-hidden rounded-full bg-white/10" aria-hidden="true">
                    <div data-barra className="h-full w-[65%] rounded-full bg-gradient-to-r from-gelo to-ciano shadow-[0_0_14px_var(--c-gelo)]" />
                  </div>
                )}
              </div>
            </li>
          ))}
        </ul>

        <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.2em] text-nevoa/60">
          Valores ilustrativos de referência de mercado — a Giltec confirma os números no projeto.
        </p>

        <div className="mt-12">
          <BotaoAgendar servico="vrf">{vrf.cta.rotulo}</BotaoAgendar>
        </div>
      </div>
    </div>
  );
}

/* ───────── cena ───────── */

const SEGUNDOS_POR_ETAPA = 7.5;

/**
 * SISTEMA VRF. Prédio em corte, tubulações que acendem e salas com temperatura própria.
 * Tudo anda por tempo: a câmera percorre as 5 etapas sozinha (e cada etapa pode ser escolhida
 * no seletor). Nada aqui depende da rolagem da página.
 */
export default function VRF() {
  const secao = useRef<HTMLElement>(null);
  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [visivel, setVisivel] = useState(false);
  const [ativo, setAtivo] = useState(0);
  const [pausado, setPausado] = useState(false);

  useEffect(() => {
    detectarPerfil().then(setPerfil);
  }, []);

  const com3D = perfil !== null && perfil !== "estatico";

  // renderiza e anima só quando a seção está na tela (ou perto dela)
  useEffect(() => {
    const el = secao.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisivel(e.isIntersecting), { rootMargin: "30% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // a câmera e a animação do prédio andam por tempo até a etapa escolhida
  useEffect(() => {
    if (!com3D || !visivel) return;
    iniciarGsap();
    const tween = gsap.to(cena, { vrf: BEATS[ativo], duration: 3.8, ease: "power2.inOut", overwrite: true });
    return () => {
      tween.kill();
    };
  }, [com3D, visivel, ativo]);

  const avancar = () => setAtivo((v) => (v + 1) % vrf.beats.length);
  const rodando = com3D && visivel && !pausado;
  const b = vrf.beats[ativo];

  return (
    <section id="vrf" ref={secao} className="relative" aria-label="Sistema VRF">
      {com3D || perfil === null ? (
        <div className="relative min-h-svh overflow-hidden bg-abismo">
          {com3D && <VRFCanvas perfil={perfil} ativo={visivel} />}

          {/* leitura do texto sobre a cena */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(5,15,38,.8)_0%,rgba(5,15,38,.35)_40%,transparent_64%)] max-md:bg-[linear-gradient(to_bottom,rgba(5,15,38,.85)_0%,transparent_28%,transparent_45%,rgba(5,15,38,.92)_100%)]" />

          <div className="relative z-10 flex min-h-svh flex-col justify-between px-[var(--gutter)] pb-24 pt-[calc(var(--header-h)+2.5rem)] md:pb-10">
            <Revela className="max-w-[46rem]">
              <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.3em] text-ciano md:text-xs">Variable Refrigerant Flow</p>
              <h2 className="font-[family-name:var(--f-titulo)] text-[clamp(1.9rem,3.8vw,3.4rem)] font-black uppercase leading-[0.95]">{vrf.titulo}</h2>
              <p className="mt-4 max-w-md text-[clamp(0.9rem,1.05vw,1rem)] leading-relaxed text-nevoa">{vrf.subtitulo}</p>
            </Revela>

            <div
              className="mt-10"
              onPointerEnter={() => setPausado(true)}
              onPointerLeave={() => setPausado(false)}
              onFocus={() => setPausado(true)}
              onBlur={() => setPausado(false)}
            >
              {/* etapa atual (texto real em HTML) */}
              <div aria-live="polite" className="min-h-[14rem] md:min-h-[14.5rem] md:w-[min(32rem,42vw)]">
                <div key={ativo} style={{ animation: "legenda-in 1.1s var(--e-out) 0.3s both" }}>
                  <span className="font-[family-name:var(--f-display)] text-[clamp(1.2rem,1.8vw,1.5rem)] tracking-widest text-ciano">
                    {String(ativo + 1).padStart(2, "0")} / {String(vrf.beats.length).padStart(2, "0")}
                  </span>
                  <h3 className="mt-2 text-[clamp(1.4rem,2.5vw,2.3rem)] font-black uppercase leading-[0.98]">{b.titulo}</h3>
                  <p className="mt-3 max-w-md text-[clamp(0.9rem,1.05vw,1rem)] leading-relaxed text-nevoa">{b.texto}</p>
                  {"nota" in b && b.nota ? <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.18em] text-nevoa/60">{b.nota}</p> : null}
                  {extras[ativo]}
                </div>
              </div>

              {/* seletor de etapas: a barra mostra o tempo até a próxima */}
              <ol className="mt-6 grid grid-cols-5 gap-2 md:max-w-3xl md:gap-4" aria-label="Etapas do Sistema VRF">
                {vrf.beats.map((e, i) => (
                  <li key={e.titulo}>
                    <button
                      type="button"
                      onClick={() => setAtivo(i)}
                      aria-current={i === ativo ? "step" : undefined}
                      className="group block w-full py-2 text-left"
                    >
                      <span className="relative block h-[3px] overflow-hidden rounded-full bg-white/15">
                        <span
                          className="absolute inset-0 origin-left rounded-full bg-ciano shadow-[0_0_12px_var(--c-ciano)]"
                          style={{
                            transform: i < ativo ? "scaleX(1)" : "scaleX(0)",
                            ...(i === ativo
                              ? { animation: `passo ${SEGUNDOS_POR_ETAPA}s linear both`, animationPlayState: rodando ? "running" : "paused" }
                              : {}),
                          }}
                          onAnimationEnd={i === ativo && com3D ? avancar : undefined}
                        />
                      </span>
                      <span className={`mt-2 block font-mono text-[10px] uppercase leading-tight tracking-[0.16em] transition-colors duration-500 md:text-[11px] ${i === ativo ? "text-white" : "text-nevoa/50 group-hover:text-nevoa"}`}>
                        <span className="text-ciano">{String(i + 1).padStart(2, "0")}</span>
                        <span className="hidden md:inline"> · {e.titulo}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      ) : (
        /* versão estática: movimento reduzido / sem WebGL */
        <div className="bg-[radial-gradient(100%_70%_at_50%_0%,#0b2d6b_0%,#050f26_70%)] px-[var(--gutter)] py-[clamp(3rem,6vw,5rem)]">
          <div className="mx-auto max-w-[1100px]">
            <p className="font-mono text-xs uppercase tracking-[0.3em] text-ciano">Variable Refrigerant Flow</p>
            <h2 className="mt-3 font-[family-name:var(--f-titulo)] text-[clamp(2.2rem,5vw,4rem)] font-black uppercase leading-[0.95]">{vrf.titulo}</h2>
            <p className="mt-4 max-w-xl text-nevoa">{vrf.subtitulo}</p>
            <ol className="mt-12 grid gap-10 md:grid-cols-2">
              {vrf.beats.map((e, i) => (
                <li key={e.titulo} className="border-l border-ciano/30 pl-6">
                  <span className="font-[family-name:var(--f-display)] text-2xl tracking-widest text-ciano">{String(i + 1).padStart(2, "0")} / 05</span>
                  <h3 className="mt-2 text-3xl font-black uppercase">{e.titulo}</h3>
                  <p className="mt-3 text-nevoa">{e.texto}</p>
                  {"nota" in e && e.nota ? <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.18em] text-nevoa/60">{e.nota}</p> : null}
                  {extras[i]}
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}

      <VRFDetalhes />
      <Comparativo />
    </section>
  );
}
