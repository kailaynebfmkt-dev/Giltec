"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { detectarPerfil, type Perfil } from "@/lib/gpu";
import { hero } from "@/lib/content";
import { irPara } from "@/lib/lenis";
import Button from "@/components/ui/Button";
import BotaoAgendar from "@/components/ui/BotaoAgendar";
import BuildingNight from "./BuildingNight";

const HeroCanvas = dynamic(() => import("@/components/three/HeroCanvas"), { ssr: false });

/** Palavras mascaradas que sobem sozinhas (CSS puro, sem depender de rolagem). */
function Palavras({ texto }: { texto: string }) {
  const palavras = texto.split(" ");
  return (
    <>
      {palavras.map((p, i) => (
        <span key={i}>
          <span className="inline-block overflow-hidden pb-[0.08em] align-bottom">
            <span className="t-palavra" style={{ ["--d" as string]: `${0.7 + i * 0.07}s` }}>
              {p}
              {i === palavras.length - 1 ? <span className="text-ciano">.</span> : null}
            </span>
          </span>
          {i < palavras.length - 1 ? " " : null}
        </span>
      ))}
    </>
  );
}

/** Espaço reservado enquanto a foto da pessoa (sem fundo) não é enviada. */
function FotoReservada() {
  return (
    <div className="flex h-full w-[min(78vw,26rem)] flex-col items-center justify-end rounded-t-[40%] border border-dashed border-ciano/40 bg-white/[0.04] p-6 pb-10 text-center backdrop-blur-sm">
      <svg viewBox="0 0 120 120" className="mb-5 h-28 w-28 text-ciano/50" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <circle cx="60" cy="40" r="20" />
        <path d="M20 112c2-24 18-38 40-38s38 14 40 38" />
      </svg>
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ciano">[FOTO DA PESSOA SEM FUNDO]</p>
      <p className="mt-2 text-xs text-nevoa/70">Salvar o arquivo em public/pessoa.png</p>
    </div>
  );
}

export default function Hero({ foto: arquivo }: { foto: string | null }) {
  const secao = useRef<HTMLElement>(null);
  const foto = useRef<HTMLDivElement>(null);
  const brilho = useRef<HTMLDivElement>(null);
  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [visivel, setVisivel] = useState(true);
  const [semFoto, setSemFoto] = useState(false);

  useEffect(() => {
    detectarPerfil().then(setPerfil);
  }, []);

  // só renderiza o 3D enquanto o hero está perto da tela
  useEffect(() => {
    const el = secao.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisivel(e.isIntersecting), { rootMargin: "20% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // paralaxe suave da pessoa e do brilho com o mouse (variáveis CSS, sem re-render)
  useEffect(() => {
    const el = secao.current;
    if (!el || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const mover = (e: PointerEvent) => {
      const x = e.clientX / window.innerWidth - 0.5;
      const y = e.clientY / window.innerHeight - 0.5;
      foto.current?.style.setProperty("--mx", x.toFixed(3));
      foto.current?.style.setProperty("--my", y.toFixed(3));
      brilho.current?.style.setProperty("--mx", x.toFixed(3));
      brilho.current?.style.setProperty("--my", y.toFixed(3));
    };
    el.addEventListener("pointermove", mover, { passive: true });
    return () => el.removeEventListener("pointermove", mover);
  }, []);

  // se o arquivo da foto não existir, mostra o espaço reservado
  const checarFoto = (img: HTMLImageElement | null) => {
    if (img && img.complete && img.naturalWidth === 0) setSemFoto(true);
  };

  const com3D = perfil && perfil !== "estatico";

  return (
    <section
      ref={secao}
      id="hero"
      className="relative min-h-svh max-lg:min-h-[max(100svh,47rem)] overflow-hidden bg-[radial-gradient(120%_90%_at_72%_30%,#0b2d6b_0%,#07193f_45%,#050f26_100%)]"
      aria-label="Apresentação"
    >
      <BuildingNight />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(5,15,38,.88)_0%,rgba(5,15,38,.3)_52%,transparent_100%)] max-lg:bg-[linear-gradient(to_bottom,rgba(5,15,38,.85)_0%,rgba(5,15,38,.35)_55%,transparent_100%)]" />

      {/* 3D: condensadora e ar frio (por tempo) */}
      {com3D && <HeroCanvas perfil={perfil} ativo={visivel} />}

      {/* brilho frio atrás da pessoa */}
      <div
        ref={brilho}
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-[1%] h-[78%] w-[52%] max-lg:right-[-10%] max-lg:h-[58%] max-lg:w-[100%]"
        style={{ transform: "translate3d(calc(var(--mx, 0) * 26px), calc(var(--my, 0) * 16px), 0)", transition: "transform 0.9s var(--e-out)" }}
      >
        <div className="h-full w-full rounded-full bg-[radial-gradient(closest-side,rgba(61,139,255,.55),rgba(61,139,255,.12)_65%,transparent)] blur-2xl" style={{ animation: "respira 6s ease-in-out infinite" }} />
      </div>

      {/* pessoa (sem fundo) */}
      <div
        className="pointer-events-none absolute bottom-0 right-[3vw] z-[5] flex h-[calc(100svh-max(var(--lb),var(--header-h))-1.25rem)] items-end justify-end max-lg:right-1/2 max-lg:h-[calc(min(40svh,96vw)+var(--lb))] max-lg:translate-x-1/2"
      >
        <div className="t-foto relative flex h-full items-end" style={{ ["--d" as string]: "0.5s" }}>
          <div
            ref={foto}
            className="relative flex h-full items-end"
            style={{ transform: "translate3d(calc(var(--mx, 0) * -14px), calc(var(--my, 0) * -8px), 0)", transition: "transform 0.9s var(--e-out)" }}
          >
            {semFoto || !arquivo ? (
              <FotoReservada />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                ref={checarFoto}
                src={arquivo}
                alt={hero.fotoAlt}
                onError={() => setSemFoto(true)}
                fetchPriority="high"
                decoding="async"
                className="foto-fade h-full w-auto max-w-[56vw] object-contain object-bottom drop-shadow-[0_20px_60px_rgba(5,15,38,.7)] max-lg:max-w-[96vw]"
              />
            )}
          </div>

          {/* selo flutuante */}
          <div
            aria-hidden="true"
            className="absolute -left-6 bottom-[22%] hidden rounded-2xl border border-white/20 bg-abismo/55 px-5 py-3.5 backdrop-blur-xl md:block"
            style={{ animation: "flutua 7s ease-in-out infinite" }}
          >
            <span className="block font-[family-name:var(--f-display)] text-4xl leading-none text-ciano">+30 anos</span>
            <span className="mt-1 block font-mono text-[10px] uppercase tracking-[0.2em] text-nevoa">Desde 1991</span>
          </div>
        </div>
      </div>

      {/* texto real em HTML (legível pelo Google) */}
      <div
        className="relative z-10 flex min-h-svh items-center px-[var(--gutter)] max-lg:items-start"
        style={{ paddingTop: "max(var(--lb), var(--header-h))", paddingBottom: "var(--lb)" }}
      >
        <div className="max-w-[min(100%,46rem)] lg:max-w-[52%] max-lg:pt-[4.5rem]">
          <p className="t-entra mb-5 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.28em] text-ciano md:text-xs" style={{ ["--d" as string]: "0.55s" }}>
            <span aria-hidden="true" className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full rounded-full bg-ciano opacity-70" style={{ animation: "pulso 2s ease-out infinite" }} />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-ciano" />
            </span>
            {hero.selo}
          </p>

          <h1 className="font-[family-name:var(--f-titulo)] text-[clamp(1.55rem,3vw,3rem)] font-black uppercase leading-[0.98]">
            <Palavras texto={hero.titulo.replace(/\.$/, "")} />
          </h1>

          <p className="t-entra mt-5 hidden max-w-xl text-[clamp(0.9rem,1.05vw,1rem)] leading-relaxed text-nevoa md:block" style={{ ["--d" as string]: "1.3s" }}>
            {hero.sub}
          </p>

          <div className="t-entra mt-6 flex flex-wrap gap-3 max-md:flex-col max-md:items-stretch md:mt-7 md:gap-4" style={{ ["--d" as string]: "1.5s" }}>
            <BotaoAgendar servico="vrf">{hero.ctaPrimario.rotulo}</BotaoAgendar>
            <Button href={hero.ctaSecundario.href} variante="secundario">
              {hero.ctaSecundario.rotulo}
            </Button>
          </div>

          <ul className="mt-7 hidden flex-wrap gap-2.5 md:flex" aria-label="O que a Giltec faz">
            {hero.chips.map((c, i) => (
              <li key={c.rotulo} className="t-entra" style={{ ["--d" as string]: `${1.7 + i * 0.1}s` }}>
                <a
                  href={c.href}
                  onClick={irPara(c.href)}
                  className="block rounded-full border border-white/20 bg-white/[0.06] px-4 py-2 font-mono text-[11px] uppercase tracking-[0.16em] text-nevoa backdrop-blur-md transition-[border-color,color,background-color] duration-500 hover:border-ciano hover:bg-white/10 hover:text-white"
                  style={{ animation: `flutua ${6 + (i % 3)}s ease-in-out ${i * 0.4}s infinite` }}
                >
                  {c.rotulo}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
