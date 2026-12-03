/**
 * Banco de dados dos leads e usuários. SÓ SERVIDOR.
 *
 * Produção: Redis online da Upstash, via API REST (integração "Upstash Redis" da Vercel).
 * Desenvolvimento no computador: arquivo .data/banco-local.json. Esse modo é recusado na Vercel,
 * para que nenhum lead real seja gravado num lugar que a equipe não enxerga.
 */
import { promises as fs } from "node:fs";
import path from "node:path";

export type Banco = {
  ler(chave: string): Promise<string | null>;
  gravar(chave: string, valor: string, segundos: number): Promise<void>;
  apagar(chave: string): Promise<void>;
  /** Soma 1 num contador que expira depois da janela. Devolve o total. */
  contar(chave: string, janelaSegundos: number): Promise<number>;
  hLer(tabela: string, id: string): Promise<string | null>;
  hTodos(tabela: string): Promise<string[]>;
  hGravar(tabela: string, id: string, valor: string): Promise<void>;
  /** Troca o valor só se ele ainda for o `antigo` (evita um usuário sobrescrever o outro). */
  hTrocar(tabela: string, id: string, antigo: string, novo: string): Promise<boolean>;
  hApagar(tabela: string, id: string): Promise<boolean>;
};

export class BancoNaoConfigurado extends Error {
  constructor() {
    super("Banco de dados não configurado: defina KV_REST_API_URL e KV_REST_API_TOKEN (Upstash Redis).");
  }
}

/* ───────── Upstash (REST) ───────── */

const SCRIPT_CONTAR = "local n = redis.call('INCR', KEYS[1]) if n == 1 then redis.call('EXPIRE', KEYS[1], ARGV[1]) end return n";
const SCRIPT_TROCAR = "if redis.call('HGET', KEYS[1], ARGV[1]) == ARGV[2] then redis.call('HSET', KEYS[1], ARGV[1], ARGV[3]) return 1 end return 0";

function upstash(url: string, token: string): Banco {
  async function cmd<T>(...args: (string | number)[]): Promise<T> {
    const r = await fetch(url, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(args),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    const corpo = (await r.json().catch(() => null)) as { result?: T; error?: string } | null;
    if (!r.ok || !corpo || corpo.error) throw new Error(`Upstash respondeu ${r.status}: ${corpo?.error ?? "resposta inválida"}`);
    return corpo.result as T;
  }

  return {
    ler: (k) => cmd<string | null>("GET", k),
    gravar: async (k, v, s) => void (await cmd("SET", k, v, "EX", s)),
    apagar: async (k) => void (await cmd("DEL", k)),
    contar: async (k, s) => Number(await cmd("EVAL", SCRIPT_CONTAR, 1, k, s)),
    hLer: (t, id) => cmd<string | null>("HGET", t, id),
    hTodos: async (t) => (await cmd<string[] | null>("HVALS", t)) ?? [],
    hGravar: async (t, id, v) => void (await cmd("HSET", t, id, v)),
    hTrocar: async (t, id, antigo, novo) => Number(await cmd("EVAL", SCRIPT_TROCAR, 1, t, id, antigo, novo)) === 1,
    hApagar: async (t, id) => Number(await cmd("HDEL", t, id)) === 1,
  };
}

/* ───────── arquivo local (somente no computador) ───────── */

type Arquivo = {
  chaves: Record<string, { v: string; expira: number }>;
  tabelas: Record<string, Record<string, string>>;
};

// uma fila só para o processo inteiro (cada rota é empacotada separadamente)
const global_ = globalThis as unknown as { __filaBancoLocal?: Promise<unknown> };

function local(): Banco {
  const pasta = path.join(/*turbopackIgnore: true*/ process.cwd(), ".data");
  const arquivo = path.join(pasta, "banco-local.json");

  function com<T>(mexer: (a: Arquivo) => T, grava: boolean): Promise<T> {
    const tarefa = (global_.__filaBancoLocal ?? Promise.resolve()).then(async () => {
      let dados: Arquivo = { chaves: {}, tabelas: {} };
      try {
        dados = JSON.parse(await fs.readFile(arquivo, "utf8")) as Arquivo;
      } catch (e) {
        if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
      }
      const resultado = mexer(dados);
      if (grava) {
        await fs.mkdir(pasta, { recursive: true });
        await fs.writeFile(arquivo, JSON.stringify(dados, null, 2), "utf8");
      }
      return resultado;
    });
    global_.__filaBancoLocal = tarefa.catch(() => {});
    return tarefa;
  }

  const valida = (a: Arquivo, k: string) => {
    const item = a.chaves[k];
    return item && item.expira > Date.now() ? item : null;
  };

  return {
    ler: (k) => com((a) => valida(a, k)?.v ?? null, false),
    gravar: (k, v, s) => com((a) => void (a.chaves[k] = { v, expira: Date.now() + s * 1000 }), true),
    apagar: (k) => com((a) => void delete a.chaves[k], true),
    contar: (k, s) =>
      com((a) => {
        const atual = valida(a, k);
        const total = Number(atual?.v ?? 0) + 1;
        a.chaves[k] = { v: String(total), expira: atual?.expira ?? Date.now() + s * 1000 };
        return total;
      }, true),
    hLer: (t, id) => com((a) => a.tabelas[t]?.[id] ?? null, false),
    hTodos: (t) => com((a) => Object.values(a.tabelas[t] ?? {}), false),
    hGravar: (t, id, v) => com((a) => void ((a.tabelas[t] ??= {})[id] = v), true),
    hTrocar: (t, id, antigo, novo) =>
      com((a) => {
        if (a.tabelas[t]?.[id] !== antigo) return false;
        a.tabelas[t][id] = novo;
        return true;
      }, true),
    hApagar: (t, id) =>
      com((a) => {
        if (a.tabelas[t]?.[id] === undefined) return false;
        delete a.tabelas[t][id];
        return true;
      }, true),
  };
}

export function banco(): Banco {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) return upstash(url, token);

  const permiteLocal = !process.env.VERCEL && (process.env.NODE_ENV !== "production" || process.env.GILTEC_DB_LOCAL === "1");
  if (permiteLocal) return local();

  throw new BancoNaoConfigurado();
}

export const TABELAS = { leads: "giltec:leads", usuarios: "giltec:usuarios" } as const;
