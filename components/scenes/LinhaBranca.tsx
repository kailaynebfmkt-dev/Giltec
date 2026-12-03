"use client";

import { linhaBranca } from "@/lib/content";
import BotaoAgendar from "@/components/ui/BotaoAgendar";
import Icone from "@/components/ui/Icones";
import Revela from "@/components/ui/Revela";
import Titulo from "@/components/ui/Titulo";

// as máquinas de lavar reaproveitam o ícone "linha-branca" que o site já tinha
const iconeDe = (id: string) => (id === "lavadora" ? "linha-branca" : id);

/** LINHA BRANCA. Conserto e manutenção de eletrodomésticos. */
export default function LinhaBranca() {
  return (
    <section id="linha-branca" className="relative bg-[radial-gradient(80%_60%_at_15%_0%,#0b2d6b_0%,#050f26_72%)] px-[var(--gutter)] py-[clamp(3rem,6vw,5.5rem)]" aria-label={linhaBranca.titulo}>
      <div className="mx-auto max-w-[1180px]">
        <Titulo etiqueta={linhaBranca.etiqueta} sub={linhaBranca.sub}>{linhaBranca.titulo}</Titulo>

        <Revela>
          <ul className="mb-6 grid gap-px overflow-hidden rounded-3xl border border-white/15 bg-white/10 sm:grid-cols-3">
            {linhaBranca.destaques.map((d) => (
              <li key={d.rotulo} className="bg-abismo/90 px-6 py-5">
                <span className="block font-[family-name:var(--f-display)] text-[clamp(2.2rem,4vw,3rem)] leading-none text-ciano">{d.valor}</span>
                <span className="mt-1 block font-mono text-[11px] uppercase tracking-[0.18em] text-nevoa">{d.rotulo}</span>
              </li>
            ))}
          </ul>
        </Revela>

        <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6 lg:gap-4">
          {linhaBranca.itens.map((item, i) => (
            <li key={item.id}>
              <Revela atraso={(i % 3) * 0.08} y={30} className="h-full">
                <div className="flex h-full flex-col items-center rounded-3xl border border-white/15 bg-white/[0.06] px-3 py-6 text-center backdrop-blur-xl transition-[border-color,transform] duration-700 [transition-timing-function:var(--e-out)] hover:-translate-y-1.5 hover:border-ciano/60">
                  <Icone id={iconeDe(item.id)} className="block h-16 w-16 text-ciano [&>svg]:h-full [&>svg]:w-full" />
                  <h3 className="mt-4 text-[0.98rem] font-extrabold leading-tight">{item.nome}</h3>
                </div>
              </Revela>
            </li>
          ))}
        </ul>

        <Revela className="mt-8 flex flex-col items-stretch gap-5 md:flex-row md:items-center md:justify-between">
          <p className="text-nevoa">{linhaBranca.similares}</p>
          <BotaoAgendar servico="linha-branca">{linhaBranca.cta}</BotaoAgendar>
        </Revela>
      </div>
    </section>
  );
}
