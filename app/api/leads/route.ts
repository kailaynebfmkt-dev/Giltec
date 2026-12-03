import { randomUUID } from "node:crypto";
import { hojeISO, validarLead, type Lead } from "@/lib/leads";
import { banco, TABELAS } from "@/lib/server/banco";
import { falha, ipDe, lerJson, mesmaOrigem, proteger, responder } from "@/lib/server/http";

const LIMITE_POR_IP = 10; // por hora
const LIMITE_DIARIO = 300; // proteção contra enxurrada de spam

/** Público: recebe o formulário "Agende sua visita técnica". Não devolve dados de ninguém. */
export async function POST(req: Request) {
  if (!mesmaOrigem(req)) return falha("Envio não permitido.", 403);

  return proteger(async () => {
    const corpo = await lerJson(req);
    if (!corpo) return falha("Envio inválido.", 400);

    // campo invisível: só robôs preenchem. Responde como sucesso e não grava.
    if (typeof corpo.site === "string" && corpo.site) return responder({ ok: true }, 201);

    const { dados, erros } = validarLead(corpo, hojeISO());
    if (Object.keys(erros).length) return responder({ erro: "Confira os campos destacados.", erros }, 422);

    const db = banco();
    if ((await db.contar(`giltec:limite:lead:${ipDe(req)}`, 3600)) > LIMITE_POR_IP || (await db.contar("giltec:limite:lead:total", 86_400)) > LIMITE_DIARIO) {
      return falha("Muitas solicitações seguidas. Fale com a Giltec pelo botão de contato ou tente mais tarde.", 429);
    }

    const lead: Lead = {
      ...dados,
      id: randomUUID(),
      criadoEm: new Date().toISOString(),
      status: "novo",
      statusPor: null,
      historico: [],
    };
    await db.hGravar(TABELAS.leads, lead.id, JSON.stringify(lead));
    return responder({ ok: true }, 201);
  });
}
