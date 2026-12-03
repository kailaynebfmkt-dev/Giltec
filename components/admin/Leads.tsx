"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { dataBR, FUSO, hojeISO, linkWhatsappCliente, mascararTelefone, rotuloDe, SERVICOS, STATUS, TIPOS_CLIENTE, TURNOS, type Lead, type Status } from "@/lib/leads";
import { api, ErroApi, estilos } from "./api";
import { baixarCsv, dataHora } from "./csv";

const FILTROS_VAZIOS = { busca: "", servico: "", status: "", campoData: "cadastro", de: "", ate: "" };

const corStatus: Record<Status, string> = {
  novo: "border-ciano bg-ciano/15",
  "em-contato": "border-[#ffd36b] bg-[#ffd36b]/15",
  "visita-agendada": "border-[#b49bff] bg-[#b49bff]/15",
  concluido: "border-[#6fe0a0] bg-[#6fe0a0]/15",
  "sem-interesse": "border-white/30 bg-white/5",
};

const semAcento = (v: string) => v.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

const endereco = (l: Lead) => `${l.rua}, ${l.numero} · ${l.bairro} · ${l.cidade}`;

export default function Leads({ master, aoCair }: { master: boolean; aoCair: (m: string) => void }) {
  const [leads, setLeads] = useState<Lead[] | null>(null);
  const [erro, setErro] = useState("");
  const [f, setF] = useState(FILTROS_VAZIOS);
  const [salvando, setSalvando] = useState("");

  const tratar = useCallback(
    (e: unknown) => {
      if (e instanceof ErroApi && e.status === 401) aoCair(e.message);
      else setErro((e as Error).message);
    },
    [aoCair],
  );

  const carregar = useCallback(async () => {
    try {
      const r = await api<{ leads: Lead[] }>("/api/admin/leads");
      setLeads(r.leads);
      setErro("");
    } catch (e) {
      tratar(e);
    }
  }, [tratar]);

  // carrega ao abrir e atualiza sozinho a cada minuto
  useEffect(() => {
    const primeira = setTimeout(carregar, 0);
    const relogio = setInterval(() => document.visibilityState === "visible" && carregar(), 60_000);
    return () => {
      clearTimeout(primeira);
      clearInterval(relogio);
    };
  }, [carregar]);

  const filtrados = useMemo(() => {
    const busca = semAcento(f.busca.trim());
    const digitos = f.busca.replace(/\D/g, "");
    return (leads ?? []).filter((l) => {
      if (f.servico && l.servico !== f.servico) return false;
      if (f.status && l.status !== f.status) return false;
      const dia = f.campoData === "visita" ? l.data : hojeISO(new Date(l.criadoEm));
      if (f.de && dia < f.de) return false;
      if (f.ate && dia > f.ate) return false;
      if (!busca) return true;
      // telefone: só vale quando a busca é feita de números e símbolos de telefone
      const porTelefone = /^[\d\s()+.-]+$/.test(busca) && digitos.length > 0 && l.telefone.includes(digitos);
      return porTelefone || semAcento(l.nome).includes(busca);
    });
  }, [leads, f]);

  const contar = (s: Status) => leads?.filter((l) => l.status === s).length ?? 0;

  const mudarStatus = async (lead: Lead, status: Status) => {
    setSalvando(lead.id);
    setErro("");
    try {
      const r = await api<{ lead: Lead }>(`/api/admin/leads/${lead.id}`, "PATCH", { status });
      setLeads((a) => a?.map((l) => (l.id === lead.id ? r.lead : l)) ?? null);
    } catch (e) {
      tratar(e);
    } finally {
      setSalvando("");
    }
  };

  const excluir = async (lead: Lead) => {
    if (!confirm(`Excluir definitivamente a solicitação de ${lead.nome}?`)) return;
    try {
      await api(`/api/admin/leads/${lead.id}`, "DELETE");
      setLeads((a) => a?.filter((l) => l.id !== lead.id) ?? null);
    } catch (e) {
      tratar(e);
    }
  };

  const filtro = (nome: keyof typeof FILTROS_VAZIOS) => ({
    id: `filtro-${nome}`,
    value: f[nome],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF((a) => ({ ...a, [nome]: e.target.value })),
    className: estilos.campo,
  });

  const seletorStatus = (l: Lead) => (
    <div>
      <select
        aria-label={`Status de ${l.nome}`}
        value={l.status}
        disabled={salvando === l.id}
        onChange={(e) => mudarStatus(l, e.target.value as Status)}
        className={`w-full min-w-[9.5rem] rounded-lg border px-2.5 py-2 text-sm font-semibold text-white disabled:opacity-60 ${corStatus[l.status]}`}
      >
        {STATUS.map((s) => <option key={s.id} value={s.id} className="text-abismo">{s.rotulo}</option>)}
      </select>
      {l.statusPor ? (
        <p
          className="mt-1 text-[11px] leading-snug text-nevoa/80"
          title={l.historico.map((h) => `${dataHora(h.em)} · ${h.por}: ${rotuloDe(STATUS, h.de)} → ${rotuloDe(STATUS, h.para)}`).join("\n")}
        >
          por {l.statusPor.nome}, {dataHora(l.statusPor.em)}
        </p>
      ) : null}
    </div>
  );

  const acoes = (l: Lead) => (
    <div className="flex flex-wrap items-center gap-2">
      <a href={linkWhatsappCliente(l)} target="_blank" rel="noopener noreferrer" className="inline-block rounded-full bg-[#25d366] px-4 py-2 text-xs font-bold uppercase tracking-[0.1em] text-[#04240f] hover:opacity-90">
        WhatsApp
      </a>
      {master ? (
        <button type="button" onClick={() => excluir(l)} className="px-2 py-2 text-xs text-nevoa/70 underline underline-offset-4 hover:text-[#ffb0a6]">
          Excluir
        </button>
      ) : null}
    </div>
  );

  const tipoServico = (l: Lead) => (
    <>
      <span className="font-semibold">{rotuloDe(SERVICOS, l.servico)}</span>
      {l.produto ? <span className="block text-xs text-ciano">{l.produto}</span> : null}
    </>
  );

  return (
    <section aria-label="Leads">
      <ul className="grid grid-cols-3 gap-3 md:max-w-2xl">
        {([["novo", "Novos"], ["em-contato", "Em contato"], ["visita-agendada", "Agendados"]] as const).map(([id, nome]) => (
          <li key={id}>
            <button
              type="button"
              aria-pressed={f.status === id}
              onClick={() => setF((a) => ({ ...a, status: a.status === id ? "" : id }))}
              className={`w-full rounded-2xl border px-3 py-3 text-left ${corStatus[id]} ${f.status === id ? "ring-2 ring-white" : ""}`}
            >
              <span className="block font-[family-name:var(--f-display)] text-4xl leading-none">{leads ? contar(id) : "–"}</span>
              <span className="mt-1 block font-mono text-[10px] uppercase tracking-[0.16em] text-nevoa">{nome}</span>
            </button>
          </li>
        ))}
      </ul>

      <div className={`${estilos.cartao} mt-5 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-6`}>
        <div className="sm:col-span-2">
          <label className={estilos.rotulo} htmlFor="filtro-busca">Buscar por nome ou telefone</label>
          <input {...filtro("busca")} type="search" />
        </div>
        <div>
          <label className={estilos.rotulo} htmlFor="filtro-servico">Serviço</label>
          <select {...filtro("servico")}>
            <option value="" className="text-abismo">Todos</option>
            {SERVICOS.map((s) => <option key={s.id} value={s.id} className="text-abismo">{s.rotulo}</option>)}
          </select>
        </div>
        <div>
          <label className={estilos.rotulo} htmlFor="filtro-status">Status</label>
          <select {...filtro("status")}>
            <option value="" className="text-abismo">Todos</option>
            {STATUS.map((s) => <option key={s.id} value={s.id} className="text-abismo">{s.rotulo}</option>)}
          </select>
        </div>
        <div className="sm:col-span-2 lg:col-span-2">
          <label className={estilos.rotulo} htmlFor="filtro-campoData">Filtrar data de</label>
          <select {...filtro("campoData")}>
            <option value="cadastro" className="text-abismo">Cadastro</option>
            <option value="visita" className="text-abismo">Visita preferida</option>
          </select>
        </div>
        <div>
          <label className={estilos.rotulo} htmlFor="filtro-de">De</label>
          <input {...filtro("de")} type="date" />
        </div>
        <div>
          <label className={estilos.rotulo} htmlFor="filtro-ate">Até</label>
          <input {...filtro("ate")} type="date" />
        </div>
        <div className="flex flex-wrap items-end gap-2 sm:col-span-2 lg:col-span-4 lg:justify-end">
          <button type="button" onClick={() => setF(FILTROS_VAZIOS)} className={estilos.botaoLinha}>Limpar filtros</button>
          <button type="button" onClick={carregar} className={estilos.botaoLinha}>Atualizar</button>
          <button type="button" disabled={!filtrados.length} onClick={() => baixarCsv(filtrados, `leads-giltec-${new Intl.DateTimeFormat("en-CA", { timeZone: FUSO }).format(new Date())}.csv`)} className={estilos.botao}>
            Exportar planilha (CSV)
          </button>
        </div>
      </div>

      {erro ? <p role="alert" className={`${estilos.erro} mt-4`}>{erro}</p> : null}

      <p role="status" className="mt-4 text-sm text-nevoa">
        {leads === null ? (erro ? "" : "Carregando leads…") : `${filtrados.length} de ${leads.length} solicitações (o CSV leva as que aparecem na lista).`}
      </p>

      {leads && !filtrados.length ? (
        <p className={`${estilos.cartao} mt-3 p-8 text-center text-nevoa`}>
          {leads.length ? "Nenhuma solicitação com esses filtros." : "Ainda não há solicitações."}
        </p>
      ) : null}

      {filtrados.length ? (
        <>
          {/* computador: tabela */}
          <div className={`${estilos.cartao} mt-3 hidden overflow-x-auto xl:block`}>
            <table className="w-full text-left text-sm">
              <thead className="font-mono text-[10px] uppercase tracking-[0.14em] text-nevoa">
                <tr>
                  {["Cadastro", "Cliente", "Endereço", "Tipo", "Serviço", "Visita preferida", "O que o cliente precisa", "Status", "Ações"].map((t) => (
                    <th key={t} scope="col" className="px-3 py-3 font-normal">{t}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtrados.map((l) => (
                  <tr key={l.id} className="border-t border-white/10 align-top">
                    <td className="whitespace-nowrap px-3 py-3 text-nevoa">{dataHora(l.criadoEm)}</td>
                    <td className="px-3 py-3">
                      <span className="block min-w-[9rem] font-semibold">{l.nome}</span>
                      <span className="whitespace-nowrap text-nevoa">{mascararTelefone(l.telefone)}</span>
                    </td>
                    <td className="min-w-[11rem] px-3 py-3 text-nevoa">{endereco(l)}</td>
                    <td className="px-3 py-3">{rotuloDe(TIPOS_CLIENTE, l.tipoCliente)}</td>
                    <td className="px-3 py-3">{tipoServico(l)}</td>
                    <td className="whitespace-nowrap px-3 py-3">{dataBR(l.data)}<span className="block text-nevoa">{rotuloDe(TURNOS, l.turno)}</span></td>
                    <td className="min-w-[10rem] max-w-[18rem] whitespace-pre-line break-words px-3 py-3 text-nevoa">{l.observacoes || "—"}</td>
                    <td className="px-3 py-3">{seletorStatus(l)}</td>
                    <td className="px-3 py-3">{acoes(l)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* celular e tablet: lista */}
          <ul className="mt-3 grid gap-3 md:grid-cols-2 xl:hidden">
            {filtrados.map((l) => (
              <li key={l.id} className={`${estilos.cartao} flex flex-col gap-3 p-4`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="break-words text-base font-extrabold leading-tight">{l.nome}</h3>
                    <p className="text-sm text-nevoa">{mascararTelefone(l.telefone)}</p>
                  </div>
                  <p className="shrink-0 text-right text-[11px] text-nevoa/80">{dataHora(l.criadoEm)}</p>
                </div>
                <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-sm">
                  <dt className="text-nevoa/70">Serviço</dt><dd>{tipoServico(l)}</dd>
                  <dt className="text-nevoa/70">Visita</dt><dd>{dataBR(l.data)} · {rotuloDe(TURNOS, l.turno)}</dd>
                  <dt className="text-nevoa/70">Cliente</dt><dd>{rotuloDe(TIPOS_CLIENTE, l.tipoCliente)}</dd>
                  <dt className="text-nevoa/70">Endereço</dt><dd className="break-words">{endereco(l)}</dd>
                  {l.observacoes ? (<><dt className="text-nevoa/70">Pedido</dt><dd className="whitespace-pre-line break-words">{l.observacoes}</dd></>) : null}
                </dl>
                <div className="mt-auto flex flex-col gap-3">
                  {seletorStatus(l)}
                  {acoes(l)}
                </div>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </section>
  );
}
