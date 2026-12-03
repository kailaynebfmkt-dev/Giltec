/** Regras do cadastro da equipe. SÓ SERVIDOR. */
import { conferirHash, hashMaster, type Usuario } from "./auth";

export const MAXIMO_USUARIOS = 30;
export const MINIMO_CODIGO = 6;

/** O que o painel pode ver de um usuário (nunca o hash). */
export const publico = ({ id, nome, criadoEm }: Usuario) => ({ id, nome, criadoEm });

export function lerNome(v: unknown) {
  const nome = typeof v === "string" ? v.replace(/\s+/g, " ").trim() : "";
  return nome.length >= 2 && nome.length <= 60 ? nome : null;
}

/** Devolve o motivo da recusa, ou null se o código pode ser usado. */
export async function problemaNoCodigo(codigo: string, outros: Usuario[]) {
  if (codigo.length < MINIMO_CODIGO) return `O código precisa ter pelo menos ${MINIMO_CODIGO} caracteres.`;
  if (codigo.length > 100) return "Código longo demais.";
  // o login é só pela senha, então cada pessoa precisa de um código diferente
  for (const guardado of [hashMaster(), ...outros.map((u) => u.hash)]) {
    if (guardado && (await conferirHash(codigo, guardado))) return "Escolha outro código: este não pode ser usado.";
  }
  return null;
}
