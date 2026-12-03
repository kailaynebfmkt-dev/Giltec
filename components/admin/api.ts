export class ErroApi extends Error {
  constructor(
    mensagem: string,
    readonly status: number,
  ) {
    super(mensagem);
  }
}

/** Chamada às rotas do painel; qualquer falha vira ErroApi com a mensagem do servidor. */
export async function api<T>(url: string, metodo = "GET", corpo?: unknown): Promise<T> {
  let r: Response;
  try {
    r = await fetch(url, {
      method: metodo,
      cache: "no-store",
      headers: corpo ? { "Content-Type": "application/json" } : undefined,
      body: corpo ? JSON.stringify(corpo) : undefined,
      signal: AbortSignal.timeout(20_000),
    });
  } catch {
    throw new ErroApi("Sem conexão com o servidor. Verifique a internet.", 0);
  }
  const dados = (await r.json().catch(() => null)) as (T & { erro?: string }) | null;
  if (!r.ok || !dados) throw new ErroApi(dados?.erro ?? "Não foi possível concluir agora.", r.status);
  return dados;
}

export const estilos = {
  campo: "w-full min-w-0 rounded-xl border border-white/20 bg-white/[0.06] px-3.5 py-2.5 text-base text-white placeholder:text-nevoa/45 focus:border-ciano focus:bg-white/10 focus:outline-none md:text-sm",
  rotulo: "mb-1.5 block font-mono text-[10px] uppercase tracking-[0.18em] text-nevoa",
  botao: "rounded-full bg-gelo px-5 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-abismo transition-opacity hover:opacity-90 disabled:cursor-wait disabled:opacity-60",
  botaoLinha: "rounded-full border border-white/30 px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] text-white transition-colors hover:border-ciano disabled:opacity-50",
  cartao: "rounded-2xl border border-white/15 bg-white/[0.05]",
  erro: "rounded-xl border border-[#ff7a6b]/60 bg-[#ff7a6b]/10 px-4 py-3 text-sm",
};
