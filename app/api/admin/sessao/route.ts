import { connection } from "next/server";
import { abrirSessao, fecharSessao, hashMaster, identificar } from "@/lib/server/auth";
import { banco } from "@/lib/server/banco";
import { comSessao, falha, ipDe, lerJson, mesmaOrigem, proteger, responder } from "@/lib/server/http";

const JANELA = 15 * 60;
const TENTATIVAS_POR_IP = 8;
const TENTATIVAS_NO_TOTAL = 100;

/** Quem está logado. */
export async function GET() {
  await connection();
  return comSessao(false, async (s) => responder({ usuario: s }));
}

/** Entrar com a senha/código individual. */
export async function POST(req: Request) {
  if (!mesmaOrigem(req)) return falha("Envio não permitido.", 403);

  return proteger(async () => {
    const corpo = await lerJson(req, 1_000);
    const senha = typeof corpo?.senha === "string" ? corpo.senha : "";
    if (!senha || senha.length > 100) return falha("Digite sua senha.", 400);
    if (!hashMaster()) return falha("O acesso administrativo ainda não foi configurado (ADMIN_MASTER_HASH).", 503);

    // conta antes de conferir, para barrar tentativas em paralelo
    const db = banco();
    const chaveIp = `giltec:limite:login:${ipDe(req)}`;
    const doIp = await db.contar(chaveIp, JANELA);
    if (doIp > TENTATIVAS_POR_IP || (await db.contar("giltec:limite:login:total", JANELA)) > TENTATIVAS_NO_TOTAL) {
      return falha("Muitas tentativas. Aguarde 15 minutos e tente de novo.", 429);
    }

    const quem = await identificar(senha);
    if (!quem) return falha("Senha incorreta.", 401);

    await db.apagar(chaveIp);
    await abrirSessao(quem);
    return responder({ usuario: { id: quem.id, nome: quem.nome, papel: quem.papel } });
  });
}

/** Sair. */
export async function DELETE(req: Request) {
  if (!mesmaOrigem(req)) return falha("Envio não permitido.", 403);
  return proteger(async () => {
    await fecharSessao();
    return responder({ ok: true });
  });
}
