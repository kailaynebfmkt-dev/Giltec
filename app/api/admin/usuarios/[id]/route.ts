import { criarHash, listarUsuarios } from "@/lib/server/auth";
import { banco, TABELAS } from "@/lib/server/banco";
import { comSessao, falha, lerJson, mesmaOrigem, responder } from "@/lib/server/http";
import { lerNome, problemaNoCodigo, publico } from "@/lib/server/usuarios";

type Contexto = { params: Promise<{ id: string }> };

/** Editar nome e/ou trocar o código. Só o master. */
export async function PATCH(req: Request, { params }: Contexto) {
  if (!mesmaOrigem(req)) return falha("Envio não permitido.", 403);
  const { id } = await params;

  return comSessao(true, async () => {
    const corpo = await lerJson(req, 1_000);
    const nome = lerNome(corpo?.nome);
    const codigo = typeof corpo?.codigo === "string" ? corpo.codigo : "";
    if (!nome) return falha("Informe o nome (2 a 60 caracteres).", 422);

    const atuais = await listarUsuarios();
    const usuario = atuais.find((u) => u.id === id);
    if (!usuario) return falha("Usuário não encontrado.", 404);

    const atualizado = { ...usuario, nome };
    if (codigo) {
      const problema = await problemaNoCodigo(codigo, atuais.filter((u) => u.id !== id));
      if (problema) return falha(problema, 422);
      atualizado.hash = await criarHash(codigo);
      atualizado.versao = usuario.versao + 1; // derruba as sessões abertas com o código antigo
    }
    await banco().hGravar(TABELAS.usuarios, id, JSON.stringify(atualizado));
    return responder({ usuario: publico(atualizado) });
  });
}

/** Remover da equipe (o acesso cai na hora). Só o master. */
export async function DELETE(req: Request, { params }: Contexto) {
  if (!mesmaOrigem(req)) return falha("Envio não permitido.", 403);
  const { id } = await params;

  return comSessao(true, async () =>
    (await banco().hApagar(TABELAS.usuarios, id)) ? responder({ ok: true }) : falha("Usuário não encontrado.", 404),
  );
}
