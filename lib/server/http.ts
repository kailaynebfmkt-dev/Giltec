/** Utilidades das rotas /api. SÓ SERVIDOR. */
import { BancoNaoConfigurado } from "./banco";
import { sessaoAtual, type Sessao } from "./auth";

export function responder(dados: unknown, status = 200) {
  return Response.json(dados, { status, headers: { "Cache-Control": "no-store" } });
}

export const falha = (erro: string, status: number) => responder({ erro }, status);

/** Só aceita envios feitos pelo próprio site (proteção contra CSRF). */
export function mesmaOrigem(req: Request) {
  const origem = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (!origem || !host) return false;
  try {
    return new URL(origem).host === host;
  } catch {
    return false;
  }
}

export function ipDe(req: Request) {
  return req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
}

export async function lerJson(req: Request, maximo = 8_000): Promise<Record<string, unknown> | null> {
  if (!req.headers.get("content-type")?.includes("application/json")) return null;
  const texto = await req.text();
  if (texto.length > maximo) return null;
  try {
    const v: unknown = JSON.parse(texto);
    return v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/** Executa a rota e transforma falhas inesperadas numa resposta sem detalhes internos. */
export async function proteger(rota: () => Promise<Response>) {
  try {
    return await rota();
  } catch (e) {
    console.error(e);
    if (e instanceof BancoNaoConfigurado) return falha("O banco de dados ainda não foi configurado.", 503);
    return falha("Não foi possível concluir agora. Tente novamente em instantes.", 500);
  }
}

/** Exige login (e, se pedido, o administrador master). */
export async function comSessao(exigeMaster: boolean, rota: (s: Sessao) => Promise<Response>) {
  return proteger(async () => {
    const s = await sessaoAtual();
    if (!s) return falha("Sessão encerrada. Entre novamente.", 401);
    if (exigeMaster && s.papel !== "master") return falha("Somente o administrador master pode fazer isso.", 403);
    return rota(s);
  });
}
