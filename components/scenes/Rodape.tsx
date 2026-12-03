"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { links, lojas, marca, rodape } from "@/lib/content";
import BotaoAgendar from "@/components/ui/BotaoAgendar";
import Revela from "@/components/ui/Revela";

/** RODAPÉ — logo Giltec, links e créditos. */
export default function Rodape() {
  const anoEl = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    // ano atual definido no navegador (o valor "2026" é só o ponto de partida do HTML estático)
    if (anoEl.current) anoEl.current.textContent = String(new Date().getFullYear());
  }, []);

  const link = "text-nevoa transition-colors hover:text-white";

  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-black px-[var(--gutter)] pb-24 pt-[clamp(3rem,6vw,5rem)] md:pb-12">
      <div className="mx-auto max-w-[1180px]">
        <Revela className="flex justify-center">
          <Image src="/logo/giltec-branca.webp" alt="Giltec Climatização" width={640} height={275} className="h-auto w-[min(60vw,300px)]" />
        </Revela>

        <p className="mt-5 text-center font-mono text-xs uppercase tracking-[0.35em] text-nevoa">{rodape.frase}</p>

        <nav aria-label="Rodapé" className="mt-14 grid gap-8 border-t border-white/10 pt-10 text-sm sm:grid-cols-3">
          <div>
            <h2 className="mb-4 font-mono text-[11px] font-normal uppercase tracking-[0.25em] text-ciano">Lojas</h2>
            <ul className="space-y-2.5">
              {lojas.itens.map((l) => (
                <li key={l.id}><a href={l.mapa} target="_blank" rel="noopener noreferrer" className={link}>{l.nome} — como chegar</a></li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="mb-4 font-mono text-[11px] font-normal uppercase tracking-[0.25em] text-ciano">Contato</h2>
            <ul className="space-y-2.5">
              <li><BotaoAgendar variante="livre" className={link}>Agendar visita técnica</BotaoAgendar></li>
              <li><a href={links.contato} target="_blank" rel="noopener noreferrer" className={link}>Falar com a Giltec</a></li>
              <li><a href={links.instagram} target="_blank" rel="noopener noreferrer" className={link}>Instagram @giltecclimatizacao</a></li>
            </ul>
          </div>
          <div>
            <h2 className="mb-4 font-mono text-[11px] font-normal uppercase tracking-[0.25em] text-ciano">Atendimento</h2>
            <p className="text-nevoa">Osório, Imbé, Tramandaí e todo o Litoral Norte Gaúcho.</p>
          </div>
        </nav>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 font-mono text-[11px] uppercase tracking-[0.2em] text-nevoa/70 sm:flex-row sm:pr-24">
          <p>© <span ref={anoEl}>2026</span> {marca.nome}. Todos os direitos reservados.</p>
          <p>{marca.credito}</p>
          <Link href="/admin" prefetch={false} className="text-[10px] text-nevoa/60 transition-colors hover:text-white">
            Área administrativa
          </Link>
        </div>
      </div>
    </footer>
  );
}
