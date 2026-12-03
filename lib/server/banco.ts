/**
 * Banco de dados dos leads e usuários. SÓ SERVIDOR.
 *
 * Produção: Postgres online da Neon (integração "Neon" da Vercel, variável DATABASE_URL).
 *           Também aceita Redis da Upstash via API REST, se as variáveis dele existirem.
 * Desenvolvimento no computador: arquivo .data/banco-local.json. Esse modo é recusado na Vercel,
 * para que nenhum lead real seja gravado num lugar que a equipe não enxerga.
 */
import { promises as fs } from "node:fs";
import path from "node:path";
import { neon } from "@neondatabase/serverless";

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
    super("Banco de dados não configurado: defina DATABASE_URL (Neon) ou as variáveis do Upstash Redis.");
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

/* ───────── Postgres (Neon) ───────── */

export type Consulta = (sql: string, valores?: unknown[]) => Promise<Record<string, unknown>[]>;

const ESQUEMA = [
  "CREATE TABLE IF NOT EXISTS giltec_chaves (chave text PRIMARY KEY, valor text NOT NULL, expira timestamptz NOT NULL)",
  "CREATE TABLE IF NOT EXISTS giltec_registros (tabela text NOT NULL, id text NOT NULL, valor text NOT NULL, PRIMARY KEY (tabela, id))",
];

export function postgres(consulta: Consulta): Banco {
  let pronto: Promise<void> | null = null;

  // cria as tabelas no primeiro uso; se falhar, tenta de novo no pedido seguinte
  const preparar = () =>
    (pronto ??= (async () => {
      for (const sql of ESQUEMA) await consulta(sql);
    })().catch((e) => {
      pronto = null;
      throw e;
    }));

  const q = async (sql: string, valores: unknown[]) => {
    await preparar();
    return consulta(sql, valores);
  };
  const texto = (linhas: Record<string, unknown>[]) => (linhas.length ? String(linhas[0].valor) : null);

  return {
    ler: async (k) => texto(await q("SELECT valor FROM giltec_chaves WHERE chave = $1 AND expira > now()", [k])),
    gravar: async (k, v, s) => {
      await q("DELETE FROM giltec_chaves WHERE expira <= now()", []);
      await q(
        "INSERT INTO giltec_chaves (chave, valor, expira) VALUES ($1, $2, now() + make_interval(secs => $3)) ON CONFLICT (chave) DO UPDATE SET valor = EXCLUDED.valor, expira = EXCLUDED.expira",
        [k, v, s],
      );
    },
    apagar: async (k) => void (await q("DELETE FROM giltec_chaves WHERE chave = $1", [k])),
    contar: async (k, s) =>
      Number(
        texto(
          await q(
            "INSERT INTO giltec_chaves AS c (chave, valor, expira) VALUES ($1, '1', now() + make_interval(secs => $2)) ON CONFLICT (chave) DO UPDATE SET valor = CASE WHEN c.expira > now() THEN (c.valor::int + 1)::text ELSE '1' END, expira = CASE WHEN c.expira > now() THEN c.expira ELSE EXCLUDED.expira END RETURNING valor",
            [k, s],
          ),
        ),
      ),
    hLer: async (t, id) => texto(await q("SELECT valor FROM giltec_registros WHERE tabela = $1 AND id = $2", [t, id])),
    hTodos: async (t) => (await q("SELECT valor FROM giltec_registros WHERE tabela = $1", [t])).map((l) => String(l.valor)),
    hGravar: async (t, id, v) =>
      void (await q(
        "INSERT INTO giltec_registros (tabela, id, valor) VALUES ($1, $2, $3) ON CONFLICT (tabela, id) DO UPDATE SET valor = EXCLUDED.valor",
        [t, id, v],
      )),
    hTrocar: async (t, id, antigo, novo) =>
      (await q("UPDATE giltec_registros SET valor = $4 WHERE tabela = $1 AND id = $2 AND valor = $3 RETURNING id", [t, id, antigo, novo])).length === 1,
    hApagar: async (t, id) => (await q("DELETE FROM giltec_registros WHERE tabela = $1 AND id = $2 RETURNING id", [t, id])).length === 1,
  };
}

function consultaNeon(url: string): Consulta {
  const sql = neon(url);
  return (texto, valores = []) => sql.query(texto, valores, { fetchOptions: { signal: AbortSignal.timeout(10_000) } });
}

let bancoPostgres: Banco | null = null;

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

  const urlPostgres = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (urlPostgres) return (bancoPostgres ??= postgres(consultaNeon(urlPostgres)));

  const permiteLocal = !process.env.VERCEL && (process.env.NODE_ENV !== "production" || process.env.GILTEC_DB_LOCAL === "1");
  if (permiteLocal) return local();

  throw new BancoNaoConfigurado();
}

export const TABELAS = { leads: "giltec:leads", usuarios: "giltec:usuarios" } as const;
