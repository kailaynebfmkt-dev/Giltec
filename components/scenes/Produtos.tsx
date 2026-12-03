"use client";

import { produtos } from "@/lib/content";
import BotaoAgendar from "@/components/ui/BotaoAgendar";
import Icone from "@/components/ui/Icones";
import Revela from "@/components/ui/Revela";
import Titulo from "@/components/ui/Titulo";

/** PRODUTOS. Cada card leva ao formulário com o serviço e o produto já selecionados. */
export default function Produtos() {
  return (
    <section id="produtos" className="relative bg-abismo px-[var(--gutter)] py-[clamp(3rem,6vw,5.5rem)]" aria-label="Produtos e soluções em climatização">
      <div className="mx-auto max-w-[1180px]">
        <Titulo etiqueta={produtos.etiqueta} sub={produtos.sub}>{produtos.titulo}</Titulo>

        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {produtos.itens.map((p, i) => (
            <li key={p.id} className={p.destaque ? "sm:col-span-2 lg:col-span-3" : i === produtos.itens.length - 1 ? "sm:col-span-2 lg:col-span-1" : ""}>
              <Revela atraso={(i % 3) * 0.08} y={36} className="h-full">
                <article
                  className={`group relative flex h-full flex-col overflow-hidden rounded-3xl border p-6 transition-[border-color,transform,background-color] duration-700 [transition-timing-function:var(--e-out)] hover:-translate-y-1.5 ${
                    p.destaque
                      ? "border-ciano/50 bg-[linear-gradient(125deg,#1f4890_0%,#0b2d6b_55%,#07193f_100%)] hover:border-ciano lg:flex-row lg:items-center lg:gap-10 lg:p-9"
                      : "border-white/15 bg-white/[0.06] backdrop-blur-xl hover:border-ciano/60 hover:bg-white/[0.1]"
                  }`}
                >
                  <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full bg-gelo/25 blur-3xl" style={{ animation: "respira 7s ease-in-out infinite" }} />
                  {p.destaque ? (
                    <span className="relative mb-4 inline-block self-start rounded-full bg-ciano px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-abismo lg:absolute lg:right-6 lg:top-6">Destaque</span>
                  ) : null}
                  <Icone id={p.icone} className={`relative block shrink-0 text-ciano [&>svg]:h-full [&>svg]:w-full ${p.destaque ? "h-20 w-20 lg:h-32 lg:w-32" : "h-16 w-16"}`} />

                  <div className="relative flex flex-1 flex-col">
                    <h3 className={`mt-5 font-extrabold leading-tight ${p.destaque ? "text-[clamp(1.5rem,2.6vw,2.2rem)] uppercase lg:mt-0" : "text-[1.2rem]"}`}>{p.nome}</h3>
                    <p className={`mt-3 leading-relaxed text-nevoa ${p.destaque ? "max-w-xl text-base" : "text-[0.92rem]"}`}>{p.texto}</p>
                    <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.2em] text-nevoa/70">Indicado para</p>
                    <ul className="mt-2 flex flex-wrap gap-2">
                      {p.usos.map((u) => (
                        <li key={u} className="rounded-full border border-white/20 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-white">{u}</li>
                      ))}
                    </ul>
                  </div>

                  <BotaoAgendar
                    servico={p.servico}
                    produto={p.produto}
                    variante={p.destaque ? "primario" : "secundario"}
                    className={`relative mt-6 !px-5 !py-3.5 !text-xs ${p.destaque ? "lg:mt-0 lg:self-end" : ""}`}
                  >
                    {produtos.botao}
                    <span className="sr-only"> de {p.nome}</span>
                  </BotaoAgendar>
                </article>
              </Revela>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
