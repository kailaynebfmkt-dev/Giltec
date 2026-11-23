"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { obras } from "@/lib/content";
import { pegarLenis } from "@/lib/lenis";
import Titulo from "@/components/ui/Titulo";
import Revela from "@/components/ui/Revela";

type Frame = (typeof obras.frames)[number];

/** Conteúdo do frame: foto real (quando houver `src`) ou placeholder elegante. */
function Quadro({ f, grande = false }: { f: Frame; grande?: boolean }) {
  if (f.src) return <Image src={f.src} alt={`Obra Giltec ${f.id}`} fill sizes={grande ? "90vw" : "30vw"} className="object-cover" />;
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-[linear-gradient(135deg,#0b2d6b,#050f26)]">
      <div aria-hidden="true" className="absolute inset-0 opacity-30" style={{ backgroundImage: "linear-gradient(rgba(127,212,255,.25) 1px,transparent 1px),linear-gradient(90deg,rgba(127,212,255,.25) 1px,transparent 1px)", backgroundSize: "28px 28px" }} />
      <span className="relative font-mono text-xs uppercase tracking-[0.25em] text-ciano md:text-sm">{f.legenda}</span>
    </div>
  );
}

/** OBRAS. Rolo de filme com perfurações que corre sozinho; clique abre lightbox com zoom Ken Burns. */
export default function Obras() {
  const [aberto, setAberto] = useState<number | null>(null);
  const fechar = useRef<HTMLButtonElement>(null);
  const origem = useRef<HTMLElement | null>(null);
  const total = obras.frames.length;

  const abrir = (i: number, el: HTMLElement) => {
    origem.current = el;
    setAberto(i);
  };
  const fecharLightbox = () => {
    setAberto(null);
    origem.current?.focus();
  };

  useEffect(() => {
    if (aberto === null) return;
    pegarLenis()?.stop();
    document.documentElement.style.overflow = "hidden";
    fechar.current?.focus();
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setAberto(null);
        origem.current?.focus();
      }
      if (e.key === "ArrowRight") setAberto((v) => (v === null ? v : (v + 1) % total));
      if (e.key === "ArrowLeft") setAberto((v) => (v === null ? v : (v - 1 + total) % total));
    };
    window.addEventListener("keydown", tecla);
    return () => {
      window.removeEventListener("keydown", tecla);
      pegarLenis()?.start();
      document.documentElement.style.overflow = "";
    };
  }, [aberto, total]);

  // perfurações do filme (furos claros sobre a faixa escura)
  const estiloFuros = {
    backgroundImage: "radial-gradient(circle at 17px 11px, rgba(232,238,249,.88) 0 5px, transparent 5.5px)",
    backgroundSize: "34px 22px",
  } as const;

  return (
    <section id="obras" className="cv-obras relative bg-abismo py-[clamp(3rem,6vw,5.5rem)]" aria-label="Obras">
      <div className="px-[var(--gutter)]">
        <div className="mx-auto max-w-[1180px]">
          <Titulo sub="Instalações entregues em condomínios, comércios e empresas do Litoral Norte.">
            {obras.titulo}
          </Titulo>
        </div>
      </div>

      <Revela>
        {/* o rolo de filme corre sozinho (por tempo) e pausa quando o mouse está sobre ele */}
        <div className="carretel-pausa overflow-hidden bg-[#0a0f1c] pb-0 [scrollbar-color:#3d8bff_transparent] [scrollbar-width:thin]" aria-label="Rolo de fotos das obras">
          <ul className="carretel flex w-max gap-0">
            {[0, 1].flatMap((copia) =>
              obras.frames.map((f, i) => (
                <li key={`${copia}-${f.id}`} aria-hidden={copia === 1 ? true : undefined} className={`relative shrink-0 border-x-[10px] border-[#0a0f1c] ${copia === 1 ? "dup" : ""}`}>
                  <div aria-hidden="true" className="h-[22px] w-full" style={estiloFuros} />
                  <button
                    type="button"
                    tabIndex={copia === 1 ? -1 : undefined}
                    onClick={(e) => abrir(i, e.currentTarget)}
                    className="group relative block h-[clamp(11rem,26vw,19rem)] w-[clamp(16rem,38vw,28rem)] overflow-hidden"
                    aria-label={`Abrir ${f.legenda}`}
                  >
                    <Quadro f={f} />
                    <span aria-hidden="true" className="absolute inset-0 bg-gelo/0 transition-colors duration-500 group-hover:bg-gelo/15" />
                    <span aria-hidden="true" className="absolute bottom-2 left-3 font-mono text-[10px] tracking-[0.2em] text-white/70">{String(f.id).padStart(2, "0")}A</span>
                  </button>
                  <div aria-hidden="true" className="h-[22px] w-full" style={estiloFuros} />
                </li>
              )),
            )}
          </ul>
        </div>
      </Revela>

      {aberto !== null && (
        <div role="dialog" aria-modal="true" aria-label={obras.frames[aberto].legenda} className="fixed inset-0 z-[110] flex items-center justify-center bg-black/92 p-4 backdrop-blur-sm md:p-10">
          <div className="relative aspect-[16/10] w-full max-w-[1200px] overflow-hidden rounded-xl border border-white/15">
            <div key={aberto} className="absolute inset-0" style={{ animation: "kenburns 9s ease-out forwards" }}>
              <Quadro f={obras.frames[aberto]} grande />
            </div>
            <p className="absolute bottom-4 left-5 font-mono text-xs uppercase tracking-[0.25em] text-white/80">
              {obras.frames[aberto].legenda} · {aberto + 1}/{total}
            </p>
          </div>
          <button ref={fechar} type="button" onClick={fecharLightbox} aria-label="Fechar" className="absolute right-4 top-4 flex h-12 w-12 items-center justify-center rounded-full border border-white/30 text-2xl text-white hover:bg-white/10 md:right-8 md:top-8">×</button>
          <button type="button" onClick={() => setAberto((aberto - 1 + total) % total)} aria-label="Foto anterior" className="absolute left-3 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 text-2xl text-white hover:bg-white/10 md:left-8">‹</button>
          <button type="button" onClick={() => setAberto((aberto + 1) % total)} aria-label="Próxima foto" className="absolute right-3 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 text-2xl text-white hover:bg-white/10 md:right-8">›</button>
        </div>
      )}
    </section>
  );
}
