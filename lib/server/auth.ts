/**
 * Login do painel. SÓ SERVIDOR.
 *
 * - Nenhuma senha existe no código. A do administrador master vem da variável ADMIN_MASTER_HASH
 *   (gerada com `npm run senha-master`); as da equipe ficam no banco, só como hash scrypt com sal.
 * - A sessão é um token aleatório em cookie httpOnly; o banco guarda apenas o hash do token.
 * - Remover um usuário ou trocar o código dele derruba as sessões abertas.
 */
import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { banco, TABELAS } from "./banco";

const COOKIE = "giltec_sessao";
const DURACAO = 60 * 60 * 12; // 12 horas

export type Usuario = { id: string; nome: string; hash: string; versao: number; criadoEm: string };
export type Sessao = { id: string; nome: string; papel: "master" | "equipe" };

const sha256 = (v: string) => createHash("sha256").update(v).digest("hex");

const derivar = (senha: string, sal: Buffer) =>
  new Promise<Buffer>((ok, erro) => scrypt(senha.normalize("NFKC"), sal, 64, (e, chave) => (e ? erro(e) : ok(chave))));

export async function criarHash(senha: string) {
  const sal = randomBytes(16);
  return `scrypt:${sal.toString("hex")}:${(await derivar(senha, sal)).toString("hex")}`;
}

export async function conferirHash(senha: string, guardado: string) {
  const [tipo, sal, chave] = guardado.split(":");
  if (tipo !== "scrypt" || !sal || !chave) return false;
  const esperada = Buffer.from(chave, "hex");
  const obtida = await derivar(senha, Buffer.from(sal, "hex"));
  return esperada.length === obtida.length && timingSafeEqual(esperada, obtida);
}

export const hashMaster = () => process.env.ADMIN_MASTER_HASH?.trim() || "";

export async function listarUsuarios(): Promise<Usuario[]> {
  const todos = await banco().hTodos(TABELAS.usuarios);
  return todos.map((u) => JSON.parse(u) as Usuario).sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
}

/** Descobre de quem é o código digitado (o login pede só a senha individual). */
export async function identificar(senha: string): Promise<(Sessao & { versao: string }) | null> {
  const mestre = hashMaster();
  if (mestre && (await conferirHash(senha, mestre))) {
    return { id: "master", nome: "Administrador master", papel: "master", versao: sha256(mestre) };
  }
  for (const u of await listarUsuarios()) {
    if (await conferirHash(senha, u.hash)) return { id: u.id, nome: u.nome, papel: "equipe", versao: String(u.versao) };
  }
  return null;
}

export async function abrirSessao(quem: { id: string; versao: string }) {
  const token = randomBytes(32).toString("hex");
  await banco().gravar(`giltec:sessao:${sha256(token)}`, JSON.stringify({ id: quem.id, versao: quem.versao }), DURACAO);
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: DURACAO,
  });
}

export async function fecharSessao() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await banco().apagar(`giltec:sessao:${sha256(token)}`);
  jar.delete(COOKIE);
}

/** Quem está logado agora, conferindo no banco se o acesso ainda vale. */
export async function sessaoAtual(): Promise<Sessao | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token || !/^[0-9a-f]{64}$/.test(token)) return null;

  const bruto = await banco().ler(`giltec:sessao:${sha256(token)}`);
  if (!bruto) return null;
  const { id, versao } = JSON.parse(bruto) as { id: string; versao: string };

  if (id === "master") {
    const mestre = hashMaster();
    return mestre && versao === sha256(mestre) ? { id, nome: "Administrador master", papel: "master" } : null;
  }
  const registro = await banco().hLer(TABELAS.usuarios, id);
  if (!registro) return null;
  const u = JSON.parse(registro) as Usuario;
  return String(u.versao) === versao ? { id: u.id, nome: u.nome, papel: "equipe" } : null;
}
