"use client";

import { useCallback, useEffect, useState } from "react";
import { api, ErroApi, estilos } from "./api";
import { dataHora } from "./csv";

type Membro = { id: string; nome: string; criadoEm: string };

/** Cadastro da equipe (só o admin master; o servidor também confere). */
export default function Equipe({ aoCair }: { aoCair: (m: string) => void }) {
  const [equipe, setEquipe] = useState<Membro[] | null>(null);
  const [editando, setEditando] = useState<string | null>(null);
  const [nome, setNome] = useState("");
  const [codigo, setCodigo] = useState("");
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");
  const [salvando, setSalvando] = useState(false);

  const tratar = useCallback(
    (e: unknown) => {
      if (e instanceof ErroApi && e.status === 401) aoCair(e.message);
      else setErro((e as Error).message);
    },
    [aoCair],
  );

  const carregar = useCallback(async () => {
    try {
      setEquipe((await api<{ usuarios: Membro[] }>("/api/admin/usuarios")).usuarios);
    } catch (e) {
      tratar(e);
    }
  }, [tratar]);

  useEffect(() => {
    const primeira = setTimeout(carregar, 0);
    return () => clearTimeout(primeira);
  }, [carregar]);

  const limpar = () => {
    setEditando(null);
    setNome("");
    setCodigo("");
  };

  const salvar = async (e: React.FormEvent) => {
    e.preventDefault();
    setSalvando(true);
    setErro("");
    setAviso("");
    try {
      await api(editando ? `/api/admin/usuarios/${editando}` : "/api/admin/usuarios", editando ? "PATCH" : "POST", { nome, codigo });
      setAviso(editando ? "Usuário atualizado." : "Usuário criado. Passe o código para a pessoa: ele não poderá ser exibido de novo.");
      limpar();
      await carregar();
    } catch (x) {
      tratar(x);
    } finally {
      setSalvando(false);
    }
  };

  const remover = async (m: Membro) => {
    if (!confirm(`Remover o acesso de ${m.nome}?`)) return;
    setErro("");
    setAviso("");
    try {
      await api(`/api/admin/usuarios/${m.id}`, "DELETE");
      if (editando === m.id) limpar();
      setAviso(`Acesso de ${m.nome} removido.`);
      await carregar();
    } catch (x) {
      tratar(x);
    }
  };

  return (
    <section aria-label="Equipe" className="grid gap-5 lg:grid-cols-[22rem_1fr] lg:items-start">
      <form onSubmit={salvar} className={`${estilos.cartao} p-5`}>
        <h2 className="text-lg font-black uppercase">{editando ? "Editar usuário" : "Novo usuário"}</h2>
        <label className={`${estilos.rotulo} mt-4`} htmlFor="u-nome">Nome</label>
        <input id="u-nome" required minLength={2} maxLength={60} value={nome} onChange={(e) => setNome(e.target.value)} className={estilos.campo} />
        <label className={`${estilos.rotulo} mt-4`} htmlFor="u-codigo">{editando ? "Novo código (em branco mantém o atual)" : "Código / senha de acesso"}</label>
        <input id="u-codigo" type="password" autoComplete="new-password" required={!editando} minLength={6} maxLength={100} value={codigo} onChange={(e) => setCodigo(e.target.value)} className={estilos.campo} />
        <p className="mt-2 text-xs text-nevoa/70">Mínimo de 6 caracteres. Cada pessoa precisa de um código diferente.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="submit" disabled={salvando} className={estilos.botao}>{salvando ? "Salvando…" : editando ? "Salvar" : "Criar usuário"}</button>
          {editando ? <button type="button" onClick={limpar} className={estilos.botaoLinha}>Cancelar</button> : null}
        </div>
      </form>

      <div>
        {erro ? <p role="alert" className={`${estilos.erro} mb-3`}>{erro}</p> : null}
        <p role="status" className="text-sm text-ciano">{aviso}</p>
        <ul className="mt-2 grid gap-3">
          {equipe?.map((m) => (
            <li key={m.id} className={`${estilos.cartao} flex flex-wrap items-center justify-between gap-3 p-4`}>
              <div className="min-w-0">
                <p className="break-words font-bold">{m.nome}</p>
                <p className="text-xs text-nevoa/70">Criado em {dataHora(m.criadoEm)}</p>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => { setEditando(m.id); setNome(m.nome); setCodigo(""); setAviso(""); setErro(""); }} className={estilos.botaoLinha}>Editar</button>
                <button type="button" onClick={() => remover(m)} className={`${estilos.botaoLinha} hover:!border-[#ff7a6b]`}>Remover</button>
              </div>
            </li>
          ))}
        </ul>
        {equipe && !equipe.length ? <p className={`${estilos.cartao} p-8 text-center text-nevoa`}>Nenhum usuário da equipe ainda.</p> : null}
        {equipe === null && !erro ? <p className="text-nevoa">Carregando…</p> : null}
      </div>
    </section>
  );
}
