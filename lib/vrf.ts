import { suave } from "./scrollState";

/* ───────── geometria do prédio (maquete) ───────── */
export const ANDARES = 6;
export const ALT = 1.1; // pé-direito por andar
export const LARG = 6; // x
export const PROF = 3; // z
export const SALAS_POR_ANDAR = 3;
export const SALA_W = LARG / SALAS_POR_ANDAR;
export const ROOF_Y = ANDARES * ALT; // 6.6

/** Coluna de tubulação principal (riser), no fundo à esquerda. */
export const XR = -2.85;
export const ZR = -1.2;
/** Posições x das condensadoras no telhado. */
export const UNIDADES_X = [-1.5, 0, 1.5];
export const Y_CABECALHO = ROOF_Y + 0.3;

export const salaX = (col: number) => -LARG / 2 + SALA_W * (col + 0.5);
export const tetoY = (andar: number) => (andar + 1) * ALT;
export const yRamal = (andar: number) => tetoY(andar) - 0.12;
export const yEvaporador = (andar: number) => tetoY(andar) - 0.3;

/** Distância de rede (do telhado para baixo) — mesma fórmula do shader. */
export const DMAX = 11.5;
export const distRede = (x: number, y: number, z: number) =>
  Y_CABECALHO + 0.05 - y + (Math.abs(x - XR) + Math.abs(z - ZR)) * 0.55;

/* ───────── salas ───────── */
export type Sala = { id: string; andar: number; col: number; temp: number; nome?: string; idx: number };

const TEMPS = [22, 20, 24, 21, 23, 19, 22, 25, 20, 23, 21, 22, 24, 19, 22, 20, 23, 21];

/** 18 salas; as 3 nomeadas vêm de content.ts (nome + temperatura). */
export function montarSalas(nomeadas: { nome: string; temp: number }[]): Sala[] {
  const lista: Sala[] = [];
  for (let a = ANDARES - 1; a >= 0; a--) {
    for (let c = 0; c < SALAS_POR_ANDAR; c++) {
      lista.push({ id: `${a}-${c}`, andar: a, col: c, temp: TEMPS[lista.length % TEMPS.length], idx: lista.length });
    }
  }
  const poe = (andar: number, col: number, n?: { nome: string; temp: number }) => {
    const s = lista.find((x) => x.andar === andar && x.col === col);
    if (s && n) {
      s.nome = n.nome;
      s.temp = n.temp;
    }
  };
  poe(3, 1, nomeadas[0]); // Sala 1
  poe(0, 0, nomeadas[1]); // Recepção
  poe(0, 2, nomeadas[2]); // Academia
  return lista;
}

/** Cor da sala: 19 °C = azul gelo intenso → 25 °C = branco azulado suave. */
export function corTemp(temp: number): [number, number, number] {
  const t = Math.min(1, Math.max(0, (temp - 19) / 6));
  return [0.24 + 0.6 * t, 0.55 + 0.38 * t, 1.0];
}

/* ───────── linha do tempo da animação (0→1), conduzida por tempo ───────── */
/** Posição de cada etapa na linha do tempo (a câmera viaja até ela). */
export const BEATS = [0.17, 0.35, 0.53, 0.71, 0.89];
export const reveal = (p: number) => suave(0.1, 0.42, p) * 1.08;
export const salaLit = (p: number, idx: number) => {
  const t0 = 0.4 + (idx / 18) * 0.16;
  return suave(t0, t0 + 0.05, p);
};
export const fantasmaSplit = (p: number) => suave(0.6, 0.64, p) * (1 - suave(0.7, 0.745, p));
export const anexo = (p: number) => suave(0.8, 0.9, p);
/** Visibilidade (0→1) do beat i no scroll p. */
export const janelaBeat = (p: number, i: number) => {
  const c = BEATS[i];
  return suave(c - 0.095, c - 0.06, p) * (1 - suave(c + 0.06, c + 0.095, p));
};
