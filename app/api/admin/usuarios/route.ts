import { randomUUID } from "node:crypto";
import { connection } from "next/server";
import { criarHash, listarUsuarios, type Usuario } from "@/lib/server/auth";
import { banco, TABELAS } from "@/lib/server/banco";
import { comSessao, falha, lerJson, mesmaOrigem, responder } from "@/lib/server/http";
import { lerNome, MAXIMO_USUARIOS, problemaNoCodigo, publico } from "@/lib/server/usuarios";

/** Listar a equipe. Só o master. */
export async function GET() {
  await connection();
  return comSessao(true, async () => responder({ usuarios: (await listarUsuarios()).map(publico) }));
}

/** Cadastrar alguém da equipe. Só o master. */
export async function POST(req: Request) {
  if (!mesmaOrigem(req)) return falha("Envio não permitido.", 403);

  return comSessao(true, async () => {
    const corpo = await lerJson(req, 1_000);
    const nome = lerNome(corpo?.nome);
    const codigo = typeof corpo?.codigo === "string" ? corpo.codigo : "";
    if (!nome) return falha("Informe o nome (2 a 60 caracteres).", 422);

    const atuais = await listarUsuarios();
    if (atuais.length >= MAXIMO_USUARIOS) return falha(`Limite de ${MAXIMO_USUARIOS} usuários atingido.`, 422);
    const problema = await problemaNoCodigo(codigo, atuais);
    if (problema) return falha(problema, 422);

    const usuario: Usuario = { id: randomUUID(), nome, hash: await criarHash(codigo), versao: 1, criadoEm: new Date().toISOString() };
    await banco().hGravar(TABELAS.usuarios, usuario.id, JSON.stringify(usuario));
    return responder({ usuario: publico(usuario) }, 201);
  });
}
