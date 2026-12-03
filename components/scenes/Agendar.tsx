"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { agendar, links } from "@/lib/content";
import { EVENTO_AGENDAR, type PedidoAgendamento } from "@/lib/agendar";
import { hojeISO, mascararTelefone, SERVICOS, somarUmAno, TIPOS_CLIENTE, TURNOS, validarLead, type Campo, type Erros } from "@/lib/leads";
import Revela from "@/components/ui/Revela";
import Titulo from "@/components/ui/Titulo";

const campo =
  "w-full min-w-0 rounded-xl border border-white/20 bg-white/[0.06] px-4 py-3.5 text-base text-white placeholder:text-nevoa/45 transition-colors focus:border-ciano focus:bg-white/10 focus:outline-none aria-[invalid=true]:border-[#ff7a6b]";
const rotulo = "mb-2 block font-mono text-[11px] uppercase tracking-[0.2em] text-nevoa";

const VAZIO: Record<Campo | "site", string> = {
  nome: "", telefone: "", rua: "", numero: "", bairro: "", cidade: "", tipoCliente: "", servico: "",
  produto: "", data: "", turno: "", observacoes: "", site: "",
};

const semAssinatura = () => () => {};

function MensagemErro({ id, texto }: { id: Campo; texto?: string }) {
  if (!texto) return null;
  return <p id={`erro-${id}`} className="mt-1.5 text-sm text-[#ffb0a6]">{texto}</p>;
}

/** AGENDAMENTO. Formulário de visita técnica; cada envio é gravado no banco online. */
export default function Agendar() {
  const [v, setV] = useState(VAZIO);
  const [erros, setErros] = useState<Erros>({});
  const [falhou, setFalhou] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);
  // a data mínima só existe no navegador (o HTML é gerado antes, no build)
  const hoje = useSyncExternalStore(semAssinatura, () => hojeISO(), () => "");
  const form = useRef<HTMLFormElement>(null);
  const confirmacao = useRef<HTMLDivElement>(null);

  // botões espalhados pelo site chegam com serviço/produto já escolhidos
  useEffect(() => {
    const receber = (e: Event) => {
      const { servico, produto } = (e as CustomEvent<PedidoAgendamento>).detail;
      setEnviado(false);
      if (!servico) return;
      setV((a) => ({ ...a, servico, produto: produto ?? "" }));
      setErros((a) => ({ ...a, servico: undefined }));
    };
    window.addEventListener(EVENTO_AGENDAR, receber);
    return () => window.removeEventListener(EVENTO_AGENDAR, receber);
  }, []);

  useEffect(() => {
    if (enviado) confirmacao.current?.focus({ preventScroll: true });
  }, [enviado]);

  const mudar = (nome: Campo | "site", valor: string) => {
    setV((a) => ({ ...a, [nome]: valor, ...(nome === "servico" ? { produto: "" } : {}) }));
    setErros((a) => ({ ...a, [nome]: undefined }));
    setFalhou("");
  };

  const props = (nome: Campo) => ({
    id: `v-${nome}`,
    name: nome,
    value: v[nome],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => mudar(nome, e.target.value),
    "aria-invalid": Boolean(erros[nome]),
    "aria-describedby": erros[nome] ? `erro-${nome}` : undefined,
    className: campo,
  });

  const mostrarErros = (novos: Erros) => {
    setErros(novos);
    const primeiro = Object.keys(novos)[0];
    if (!primeiro) return;
    const alvo = form.current?.querySelector<HTMLElement>(`[name="${primeiro}"]`);
    alvo?.focus();
  };

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (enviando) return;
    setFalhou("");

    const { erros: problemas } = validarLead(v, hojeISO());
    if (Object.keys(problemas).length) return mostrarErros(problemas);

    setEnviando(true);
    try {
      const r = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(v),
        signal: AbortSignal.timeout(20_000),
      });
      const corpo = (await r.json().catch(() => null)) as { ok?: boolean; erro?: string; erros?: Erros } | null;
      if (!r.ok || !corpo?.ok) {
        if (corpo?.erros) mostrarErros(corpo.erros);
        setFalhou(corpo?.erro ?? "Não conseguimos registrar sua solicitação.");
        return;
      }
      setV(VAZIO);
      setErros({});
      setEnviado(true);
    } catch {
      setFalhou("Não conseguimos enviar. Verifique sua internet e tente novamente.");
    } finally {
      setEnviando(false);
    }
  };

  const opcoes = (nome: "tipoCliente" | "turno", lista: readonly { id: string; rotulo: string }[], legenda: string) => (
    <fieldset aria-describedby={erros[nome] ? `erro-${nome}` : undefined}>
      <legend className={rotulo}>{legenda} *</legend>
      <div className="flex gap-2">
        {lista.map((o) => (
          <label key={o.id} className="min-w-0 flex-1 cursor-pointer">
            <input type="radio" name={nome} value={o.id} checked={v[nome] === o.id} onChange={() => mudar(nome, o.id)} className="peer sr-only" />
            <span className={`flex h-full min-h-[3.35rem] items-center justify-center rounded-xl border bg-white/[0.06] px-1.5 text-center text-sm font-semibold text-nevoa transition-colors peer-checked:border-ciano peer-checked:bg-gelo peer-checked:text-abismo peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ciano ${erros[nome] ? "border-[#ff7a6b]" : "border-white/20"}`}>
              {o.rotulo}
            </span>
          </label>
        ))}
      </div>
      <MensagemErro id={nome} texto={erros[nome]} />
    </fieldset>
  );

  return (
    <section id="agendar" className="relative overflow-hidden bg-[radial-gradient(90%_55%_at_50%_0%,#1f4890_0%,#0b2d6b_28%,#050f26_75%)] px-[var(--gutter)] py-[clamp(3rem,6vw,5.5rem)]" aria-label={agendar.titulo}>
      <div className="mx-auto max-w-[900px]">
        <Titulo etiqueta={agendar.etiqueta} sub={agendar.sub}>{agendar.titulo}</Titulo>

        {enviado ? (
          <div ref={confirmacao} tabIndex={-1} role="status" className="rounded-3xl border border-ciano/50 bg-white/[0.07] p-8 text-center backdrop-blur-xl md:p-12" style={{ animation: "legenda-in 0.8s var(--e-out) both" }}>
            <svg viewBox="0 0 96 96" className="mx-auto h-20 w-20 text-ciano" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="48" cy="48" r="38" />
              <path d="M30 50l12 12 24-28" />
            </svg>
            <p className="mx-auto mt-6 max-w-lg font-[family-name:var(--f-titulo)] text-[clamp(1.2rem,2.2vw,1.7rem)] font-extrabold leading-snug">{agendar.sucesso}</p>
            <button type="button" onClick={() => setEnviado(false)} className="mt-7 rounded-full border border-white/40 px-6 py-3 text-xs font-bold uppercase tracking-[0.14em] transition-colors hover:border-ciano">
              Enviar outra solicitação
            </button>
          </div>
        ) : (
          <form ref={form} onSubmit={enviar} noValidate className="grid gap-5 rounded-3xl border border-white/15 bg-white/[0.05] p-5 backdrop-blur-xl md:grid-cols-6 md:p-9">
            <p className="text-sm text-nevoa md:col-span-6">Campos com * são obrigatórios.</p>

            {/* armadilha para robôs: invisível para pessoas */}
            <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
              <label htmlFor="v-site">Não preencha</label>
              <input id="v-site" name="site" tabIndex={-1} autoComplete="off" value={v.site} onChange={(e) => mudar("site", e.target.value)} />
            </div>

            <div className="md:col-span-4">
              <label className={rotulo} htmlFor="v-nome">Nome completo *</label>
              <input {...props("nome")} required autoComplete="name" maxLength={120} />
              <MensagemErro id="nome" texto={erros.nome} />
            </div>
            <div className="md:col-span-2">
              <label className={rotulo} htmlFor="v-telefone">Telefone / WhatsApp *</label>
              <input {...props("telefone")} onChange={(e) => mudar("telefone", mascararTelefone(e.target.value))} required type="tel" inputMode="tel" autoComplete="tel-national" placeholder="(00) 00000-0000" />
              <MensagemErro id="telefone" texto={erros.telefone} />
            </div>

            <fieldset className="grid grid-cols-6 gap-5 md:col-span-6">
              <legend className="mb-3 font-[family-name:var(--f-titulo)] text-lg font-extrabold">Endereço da visita</legend>
              <div className="col-span-6 md:col-span-4">
                <label className={rotulo} htmlFor="v-rua">Rua / Avenida *</label>
                <input {...props("rua")} required autoComplete="address-line1" maxLength={160} />
                <MensagemErro id="rua" texto={erros.rua} />
              </div>
              <div className="col-span-6 md:col-span-2">
                <label className={rotulo} htmlFor="v-numero">Número *</label>
                <input {...props("numero")} required maxLength={20} placeholder="Ex.: 120 ou S/N" />
                <MensagemErro id="numero" texto={erros.numero} />
              </div>
              <div className="col-span-6 md:col-span-3">
                <label className={rotulo} htmlFor="v-bairro">Bairro *</label>
                <input {...props("bairro")} required autoComplete="address-level3" maxLength={80} />
                <MensagemErro id="bairro" texto={erros.bairro} />
              </div>
              <div className="col-span-6 md:col-span-3">
                <label className={rotulo} htmlFor="v-cidade">Cidade *</label>
                <input {...props("cidade")} required autoComplete="address-level2" maxLength={80} />
                <MensagemErro id="cidade" texto={erros.cidade} />
              </div>
            </fieldset>

            <div className="md:col-span-3">{opcoes("tipoCliente", TIPOS_CLIENTE, "Tipo de cliente")}</div>
            <div className="md:col-span-3">
              <label className={rotulo} htmlFor="v-servico">Serviço desejado *</label>
              <select {...props("servico")} required className={`${campo} appearance-none`}>
                <option value="" disabled className="text-abismo">Selecione…</option>
                {SERVICOS.map((s) => <option key={s.id} value={s.id} className="text-abismo">{s.rotulo}</option>)}
              </select>
              <MensagemErro id="servico" texto={erros.servico} />
            </div>

            {v.produto ? (
              <p className="flex flex-wrap items-center gap-3 rounded-xl border border-ciano/40 bg-gelo/10 px-4 py-3 text-sm md:col-span-6">
                <span>Produto de interesse: <strong>{v.produto}</strong></span>
                <button type="button" onClick={() => setV((a) => ({ ...a, produto: "" }))} className="font-mono text-[11px] uppercase tracking-[0.16em] text-ciano underline underline-offset-4">
                  Remover
                </button>
              </p>
            ) : null}

            <div className="md:col-span-3">
              <label className={rotulo} htmlFor="v-data">Data preferida para a visita *</label>
              <input {...props("data")} required type="date" min={hoje || undefined} max={hoje ? somarUmAno(hoje) : undefined} className={`${campo} min-h-[3.35rem] appearance-none`} />
              <MensagemErro id="data" texto={erros.data} />
            </div>
            <div className="md:col-span-3">{opcoes("turno", TURNOS, "Turno preferido")}</div>

            <div className="md:col-span-6">
              <label className={rotulo} htmlFor="v-observacoes">Observações / descrição do problema (opcional)</label>
              <textarea {...props("observacoes")} rows={4} maxLength={1000} />
            </div>

            <div className="md:col-span-6">
              {falhou ? (
                <p role="alert" className="mb-4 rounded-xl border border-[#ff7a6b]/60 bg-[#ff7a6b]/10 px-4 py-3 text-sm">
                  {falhou}{" "}
                  <a href={links.contato} target="_blank" rel="noopener noreferrer" className="font-bold underline underline-offset-4">Falar direto com a Giltec</a>
                </p>
              ) : null}
              <button type="submit" disabled={enviando} className="w-full rounded-full bg-gelo px-8 py-4 text-sm font-bold uppercase tracking-[0.14em] text-abismo shadow-[0_10px_40px_-8px_rgba(61,139,255,.85)] transition-transform hover:-translate-y-0.5 disabled:cursor-wait disabled:opacity-60 md:w-auto">
                {enviando ? "Enviando…" : agendar.botao}
              </button>
              <p className="mt-3 text-xs text-nevoa/70">{agendar.privacidade}</p>
            </div>
          </form>
        )}

        <Revela className="mt-6 text-center">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-nevoa">Lojas Osório e Imbé · Todo o Litoral Norte Gaúcho</p>
        </Revela>
      </div>
    </section>
  );
}
