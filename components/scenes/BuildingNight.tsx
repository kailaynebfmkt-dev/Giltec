"use client";

import { useEffect, useMemo, useRef } from "react";
import { mulberry32 } from "@/lib/rng";

const TORRES = [
  { x: 40, w: 150, h: 300 }, { x: 210, w: 110, h: 220 }, { x: 340, w: 180, h: 420 },
  { x: 540, w: 120, h: 260 }, { x: 690, w: 200, h: 480 }, { x: 910, w: 130, h: 300 },
  { x: 1060, w: 170, h: 380 }, { x: 1250, w: 120, h: 240 }, { x: 1390, w: 170, h: 340 },
];
const ALTURA = 600;

/**
 * Silhueta de prédios à noite; as janelas acendem uma a uma assim que a página carrega.
 * O "acender" é transição CSS (opacidade + atraso por janela): nenhum loop de JS.
 */
export default function BuildingNight() {
  const raiz = useRef<SVGSVGElement>(null);

  const janelas = useMemo(() => {
    const rnd = mulberry32(1991);
    const lista: { x: number; y: number; acesa: boolean; o: number; atraso: number }[] = [];
    for (const t of TORRES) {
      const top = ALTURA - t.h;
      for (let y = top + 18; y < ALTURA - 14; y += 22) {
        for (let x = t.x + 12; x < t.x + t.w - 14; x += 18) {
          lista.push({ x, y, acesa: rnd() > 0.55, o: 0.25 + rnd() * 0.4, atraso: rnd() * 2.6 });
        }
      }
    }
    return lista;
  }, []);

  useEffect(() => {
    const svg = raiz.current;
    if (!svg) return;
    // acende as janelas logo após a primeira pintura (a transição CSS faz o resto)
    const id = requestAnimationFrame(() => svg.setAttribute("data-ligado", "1"));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <svg
      ref={raiz}
      aria-hidden="true"
      viewBox={`0 0 1600 ${ALTURA}`}
      preserveAspectRatio="xMidYMax slice"
      className="pointer-events-none absolute inset-x-0 bottom-0 h-[78%] w-full"
    >
      <defs>
        <linearGradient id="torre" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0b2d6b" stopOpacity="0.55" />
          <stop offset="1" stopColor="#050f26" stopOpacity="0.95" />
        </linearGradient>
      </defs>
      {TORRES.map((t, i) => (
        <rect key={i} x={t.x} y={ALTURA - t.h} width={t.w} height={t.h} fill="url(#torre)" />
      ))}
      {janelas.map((j, i) => (
        <rect
          key={i}
          className="janela"
          x={j.x}
          y={j.y}
          width={9}
          height={12}
          fill={i % 5 === 0 ? "#ffffff" : "#7fd4ff"}
          data-acesa={j.acesa ? "1" : "0"}
          style={{ ["--o" as string]: j.o, ["--d" as string]: `${j.atraso}s` }}
        />
      ))}
    </svg>
  );
}
