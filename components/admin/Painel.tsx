"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import type { Sessao } from "@/lib/server/auth";
import { api, ErroApi, estilos } from "./api";
import Equipe from "./Equipe";
import Leads from "./Leads";

function Login({ aoEntrar, aviso }: { aoEntrar: (s: Sessao) => void; aviso: string }) {
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [indo, setIndo] = useState(false);

  const entrar = async (e: React.FormEvent) => {
    e.preventDefault();
    setIndo(true);
    setErro("");
    try {
      const r = await api<{ usuario: Sessao }>("/api/admin/sessao", "POST", { senha });
      aoEntrar(r.usuario);
    } catch (x) {
      setErro((x as Error).message);
      setIndo(false);
    }
  };

  return (
    <main className="flex min-h-svh items-center justify-center bg-[radial-gradient(90%_60%_at_50%_0%,#0b2d6b_0%,#050f26_75%)] px-5 py-12">
      <form onSubmit={entrar} className={`${estilos.cartao} w-full max-w-sm p-7 backdrop-blur-xl`}>
        <Image src="/logo/giltec-branca.webp" alt="Giltec Climatização" width={640} height={275} priority className="mx-auto h-14 w-auto" />
        <h1 className="mt-6 text-center text-xl font-black uppercase">Área administrativa</h1>
        {aviso ? <p role="status" className="mt-3 text-center text-sm text-ciano">{aviso}</p> : null}
        <label className={`${estilos.rotulo} mt-6`} htmlFor="senha">Sua senha ou código de acesso</label>
        <input id="senha" type="password" autoComplete="current-password" required maxLength={100} value={senha} onChange={(e) => setSenha(e.target.value)} className={estilos.campo} />
        {erro ? <p role="alert" className={`${estilos.erro} mt-4`}>{erro}</p> : null}
        <button type="submit" disabled={indo} className={`${estilos.botao} mt-5 w-full !py-3.5`}>{indo ? "Entrando…" : "Entrar"}</button>
        {/* link comum: recarrega o site do zero, com todos os efeitos */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/" className="mt-5 block text-center text-sm text-nevoa underline underline-offset-4 hover:text-white">Voltar ao site</a>
      </form>
    </main>
  );
}

/** Painel: confere a sessão no servidor e mostra o que o nível de acesso permite. */
export default function Painel() {
  const [usuario, setUsuario] = useState<Sessao | null | undefined>(undefined);
  const [aviso, setAviso] = useState("");
  const [aba, setAba] = useState<"leads" | "equipe">("leads");

  useEffect(() => {
    api<{ usuario: Sessao }>("/api/admin/sessao")
      .then((r) => setUsuario(r.usuario))
      .catch((e: ErroApi) => {
        setUsuario(null);
        if (e.status !== 401) setAviso(e.message);
      });
  }, []);

  const caiu = useCallback((mensagem: string) => {
    setUsuario(null);
    setAviso(mensagem);
  }, []);

  if (usuario === undefined) return <p className="p-10 text-center text-nevoa">Carregando…</p>;
  if (!usuario) return <Login aviso={aviso} aoEntrar={(s) => { setAviso(""); setAba("leads"); setUsuario(s); }} />;

  const sair = async () => {
    try {
      await api("/api/admin/sessao", "DELETE");
      caiu("Você saiu do painel.");
    } catch (e) {
      alert(`Não foi possível sair: ${(e as Error).message}`);
    }
  };

  const master = usuario.papel === "master";
  const botaoAba = (id: "leads" | "equipe", nome: string) => (
    <button type="button" onClick={() => setAba(id)} aria-current={aba === id ? "page" : undefined} className={aba === id ? estilos.botao : estilos.botaoLinha}>
      {nome}
    </button>
  );

  return (
    <div className="min-h-svh bg-abismo">
      <header className="border-b border-white/10 bg-black/30 px-4 py-3 md:px-8">
        <div className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <Image src="/logo/giltec-branca.webp" alt="Giltec Climatização" width={640} height={275} className="h-9 w-auto" />
            <div>
              <p className="text-sm font-bold leading-tight">{usuario.nome}</p>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ciano">{master ? "Admin master" : "Equipe"}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {master ? (
              <>
                {botaoAba("leads", "Leads")}
                {botaoAba("equipe", "Equipe")}
              </>
            ) : null}
            <button type="button" onClick={sair} className={estilos.botaoLinha}>Sair</button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-[1500px] px-4 py-6 md:px-8">
        {master && aba === "equipe" ? <Equipe aoCair={caiu} /> : <Leads master={master} aoCair={caiu} />}
      </main>
    </div>
  );
}
