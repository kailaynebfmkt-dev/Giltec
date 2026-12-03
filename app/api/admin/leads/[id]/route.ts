import { ehStatus, type Lead } from "@/lib/leads";
import { banco, TABELAS } from "@/lib/server/banco";
import { comSessao, falha, lerJson, mesmaOrigem, responder } from "@/lib/server/http";

type Contexto = { params: Promise<{ id: string }> };

/** Mudar o status, registrando quem mudou e quando. Master e equipe. */
export async function PATCH(req: Request, { params }: Contexto) {
  if (!mesmaOrigem(req)) return falha("Envio não permitido.", 403);
  const { id } = await params;

  return comSessao(false, async (s) => {
    const status = (await lerJson(req, 500))?.status;
    if (!ehStatus(status)) return falha("Status inválido.", 400);

    const db = banco();
    for (let tentativa = 0; tentativa < 3; tentativa++) {
      const antigo = await db.hLer(TABELAS.leads, id);
      if (!antigo) return falha("Lead não encontrado.", 404);
      const lead = JSON.parse(antigo) as Lead;
      if (lead.status === status) return responder({ lead });

      const em = new Date().toISOString();
      const atualizado: Lead = {
        ...lead,
        status,
        statusPor: { nome: s.nome, em },
        historico: [...lead.historico, { de: lead.status, para: status, por: s.nome, em }].slice(-50),
      };
      if (await db.hTrocar(TABELAS.leads, id, antigo, JSON.stringify(atualizado))) return responder({ lead: atualizado });
    }
    return falha("Outra pessoa alterou este lead agora. Atualize a lista.", 409);
  });
}

/** Excluir um lead (spam, teste ou pedido de exclusão do cliente). Só o master. */
export async function DELETE(req: Request, { params }: Contexto) {
  if (!mesmaOrigem(req)) return falha("Envio não permitido.", 403);
  const { id } = await params;

  return comSessao(true, async () =>
    (await banco().hApagar(TABELAS.leads, id)) ? responder({ ok: true }) : falha("Lead não encontrado.", 404),
  );
}
