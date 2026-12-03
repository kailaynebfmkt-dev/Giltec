import { connection } from "next/server";
import type { Lead } from "@/lib/leads";
import { banco, TABELAS } from "@/lib/server/banco";
import { comSessao, responder } from "@/lib/server/http";

/** Lista de leads (mais novos primeiro). Só logado. */
export async function GET() {
  await connection();
  return comSessao(false, async () => {
    const leads = (await banco().hTodos(TABELAS.leads))
      .map((l) => JSON.parse(l) as Lead)
      .sort((a, b) => b.criadoEm.localeCompare(a.criadoEm));
    return responder({ leads });
  });
}
