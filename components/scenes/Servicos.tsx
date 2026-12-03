"use client";

import { servicos, vrf } from "@/lib/content";
import type { Servico } from "@/lib/leads";
import { irPara } from "@/lib/lenis";
import Icone from "@/components/ui/Icones";
import BotaoAgendar from "@/components/ui/BotaoAgendar";
import Titulo from "@/components/ui/Titulo";
import Revela from "@/components/ui/Revela";

// serviço que já chega selecionado no formulário
const noFormulario: Record<string, Servico> = {
  vrf: "vrf",
  venda: "outro",
  instalacao: "instalacao",
  manutencao: "manutencao",
  projeto: "outro",
  "linha-branca": "linha-branca",
  higienizacao: "manutencao",
  contratos: "manutencao",
};

/** SOLUÇÕES. Grade comercial com tudo o que a Giltec faz; o Sistema VRF aparece em destaque. */
export default function Servicos() {
  return (
    <section id="solucoes" className="relative bg-abismo px-[var(--gutter)] py-[clamp(3rem,6vw,5.5rem)]" aria-label="Soluções">
      <div className="mx-auto max-w-[1180px]">
        <Titulo sub={servicos.sub}>{servicos.titulo}</Titulo>

        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {servicos.itens.map((s, i) => {
            const destaque = "destaque" in s && s.destaque;
            const ultimo = i === servicos.itens.length - 1;
            return (
              <li key={s.id} className={destaque ? "sm:col-span-2 lg:row-span-2" : ultimo ? "sm:col-span-2" : ""}>
                <Revela atraso={(i % 4) * 0.08} y={36} className="h-full">
                  <article
                    className={`group relative flex h-full flex-col overflow-hidden rounded-3xl border p-5 transition-[border-color,transform,background-color] duration-700 [transition-timing-function:var(--e-out)] hover:-translate-y-1.5 md:p-6 ${
                      destaque
                        ? "min-h-[18rem] border-ciano/40 bg-[linear-gradient(155deg,#1f4890_0%,#0b2d6b_55%,#07193f_100%)] hover:border-ciano"
                        : "min-h-[12.5rem] border-white/15 bg-white/[0.06] backdrop-blur-xl hover:border-ciano/60 hover:bg-white/[0.1]"
                    }`}
                  >
                    <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full bg-gelo/25 blur-3xl transition-opacity duration-700 group-hover:opacity-100" style={{ animation: "respira 7s ease-in-out infinite" }} />
                    {destaque ? (
                      <span className="relative mb-4 inline-block self-start rounded-full bg-ciano px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-abismo">Carro-chefe</span>
                    ) : null}
                    <Icone id={s.id} className={`relative block text-ciano [&>svg]:h-full [&>svg]:w-full ${destaque ? "h-20 w-20 md:h-24 md:w-24" : "h-14 w-14"}`} />
                    <h3 className={`relative mt-5 font-extrabold leading-tight ${destaque ? "text-[clamp(1.4rem,2.1vw,1.8rem)] uppercase" : "text-[1.1rem]"}`}>{s.nome}</h3>
                    <p className={`relative mt-3 leading-relaxed text-nevoa ${destaque ? "max-w-md text-base" : "text-[0.88rem]"}`}>{s.texto}</p>
                    {destaque ? (
                      <ul className="relative mt-6 space-y-2.5">
                        {vrf.beats.map((b) => (
                          <li key={b.titulo} className="flex items-center gap-3 text-sm font-semibold">
                            <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-ciano shadow-[0_0_10px_var(--c-ciano)]" style={{ animation: "ic-pisca 2.4s ease-in-out infinite" }} />
                            {b.titulo}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                    <div className="relative mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 pt-6 font-mono text-[11px] font-bold uppercase tracking-[0.16em]">
                      {"href" in s && s.href ? (
                        <a href={s.href} onClick={irPara(s.href)} className="text-white underline decoration-ciano decoration-2 underline-offset-[6px] transition-colors hover:text-ciano">
                          {s.id === "vrf" ? "Ver como funciona" : "Ver detalhes"}
                        </a>
                      ) : null}
                      <BotaoAgendar
                        servico={noFormulario[s.id]}
                        produto={s.id === "vrf" || s.id === "instalacao" || s.id === "manutencao" || s.id === "linha-branca" ? "" : s.nome}
                        variante="livre"
                        className="text-ciano transition-colors hover:text-white"
                      >
                        Pedir orçamento →
                      </BotaoAgendar>
                    </div>
                  </article>
                </Revela>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
