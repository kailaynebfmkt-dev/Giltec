"use client";

import { vrf } from "@/lib/content";
import BotaoAgendar from "@/components/ui/BotaoAgendar";
import Icone from "@/components/ui/Icones";
import Revela from "@/components/ui/Revela";
import Titulo from "@/components/ui/Titulo";

/** VRF para quem decide: o que é, benefícios, para quem é indicado e a chamada principal. */
export default function VRFDetalhes() {
  const d = vrf.detalhes;
  return (
    <div id="vrf-detalhes" className="relative overflow-hidden border-t border-ciano/20 bg-[radial-gradient(90%_55%_at_50%_0%,#1f4890_0%,#0b2d6b_30%,#050f26_80%)] px-[var(--gutter)] py-[clamp(3.5rem,7vw,6.5rem)]">
      <div className="mx-auto max-w-[1180px]">
        <Titulo etiqueta={d.etiqueta}>{d.titulo}</Titulo>

        <Revela className="-mt-3 mb-[clamp(2.25rem,4vw,3.5rem)] grid gap-5 md:grid-cols-2 md:gap-10">
          {d.explicacao.map((p) => (
            <p key={p} className="text-[clamp(1rem,1.25vw,1.15rem)] leading-relaxed text-white/90">{p}</p>
          ))}
        </Revela>

        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {d.beneficios.map((b, i) => (
            <li key={b.titulo}>
              <Revela atraso={i * 0.08} y={36} className="h-full">
                <article className="relative h-full overflow-hidden rounded-3xl border border-ciano/30 bg-white/[0.07] p-6 backdrop-blur-xl transition-[border-color,transform] duration-700 [transition-timing-function:var(--e-out)] hover:-translate-y-1.5 hover:border-ciano">
                  <Icone id={b.icone} className="block h-14 w-14 text-ciano [&>svg]:h-full [&>svg]:w-full" />
                  <h3 className="mt-5 text-[1.15rem] font-extrabold leading-tight">{b.titulo}</h3>
                  <p className="mt-3 text-[0.92rem] leading-relaxed text-nevoa">{b.texto}</p>
                </article>
              </Revela>
            </li>
          ))}
        </ul>

        <Revela className="mt-[clamp(2.5rem,5vw,4rem)]">
          <h3 className="mb-6 text-[clamp(1.3rem,2.4vw,2.1rem)] font-extrabold uppercase">{d.indicadoTitulo}</h3>
          <ul className="grid gap-x-10 md:grid-cols-2">
            {d.indicado.map((p) => (
              <li key={p.nome} className="flex gap-4 border-t border-white/15 py-5">
                <span aria-hidden="true" className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-ciano shadow-[0_0_12px_var(--c-ciano)]" />
                <div>
                  <h4 className="font-[family-name:var(--f-titulo)] text-lg font-extrabold uppercase">{p.nome}</h4>
                  <p className="mt-1.5 leading-relaxed text-nevoa">{p.texto}</p>
                </div>
              </li>
            ))}
          </ul>
        </Revela>

        <Revela className="mt-8 flex flex-col items-stretch gap-5 rounded-3xl border border-ciano/50 bg-[linear-gradient(120deg,#1f4890_0%,#0b2d6b_60%,#07193f_100%)] p-6 shadow-[0_20px_80px_-24px_rgba(61,139,255,.8)] md:flex-row md:items-center md:justify-between md:p-9">
          <p className="max-w-xl font-[family-name:var(--f-titulo)] text-[clamp(1.15rem,2vw,1.6rem)] font-extrabold leading-snug">{d.chamada}</p>
          <BotaoAgendar servico="vrf" className="shrink-0">{vrf.cta.rotulo}</BotaoAgendar>
        </Revela>
      </div>
    </div>
  );
}
