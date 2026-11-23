"use client";

import { useEffect, useRef } from "react";

/** Cursor de cristal de gelo com rastro de partículas frias (canvas 2D leve). Só com mouse. */
export default function CustomCursor() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const fino = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cv = canvas.current;
    if (!fino || reduzido || !cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;

    document.documentElement.classList.add("cursor-on");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const ajustar = () => {
      cv.width = window.innerWidth * dpr;
      cv.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    ajustar();
    window.addEventListener("resize", ajustar);

    type P = { x: number; y: number; vx: number; vy: number; v: number; r: number };
    const particulas: P[] = [];
    const alvo = { x: -100, y: -100 };
    const pos = { x: -100, y: -100 };
    let hover = 0;
    let raf = 0;

    let rodando = false;
    const acordar = () => {
      if (!rodando) {
        rodando = true;
        raf = requestAnimationFrame(quadro);
      }
    };
    const mover = (e: PointerEvent) => {
      alvo.x = e.clientX;
      alvo.y = e.clientY;
      acordar();
      for (let i = 0; i < 2; i++) {
        particulas.push({
          x: e.clientX, y: e.clientY,
          vx: (Math.random() - 0.5) * 0.6, vy: Math.random() * 0.5 + 0.1,
          v: 1, r: Math.random() * 1.8 + 0.6,
        });
      }
      if (particulas.length > 90) particulas.splice(0, particulas.length - 90);
      const t = e.target as HTMLElement | null;
      hover = t?.closest("a,button,input,select,textarea,[data-cursor]") ? 1 : 0;
    };
    window.addEventListener("pointermove", mover, { passive: true });

    let raio = 7;
    const quadro = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      pos.x += (alvo.x - pos.x) * 0.22;
      pos.y += (alvo.y - pos.y) * 0.22;
      raio += ((hover ? 16 : 7) - raio) * 0.18;

      for (let i = particulas.length - 1; i >= 0; i--) {
        const p = particulas[i];
        p.x += p.vx; p.y += p.vy; p.v -= 0.025;
        if (p.v <= 0) { particulas.splice(i, 1); continue; }
        ctx.globalAlpha = p.v * 0.7;
        ctx.fillStyle = "#7fd4ff";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * p.v, 0, Math.PI * 2);
        ctx.fill();
      }

      // cristal: losango (hexágono achatado) com brilho
      ctx.globalAlpha = 1;
      ctx.save();
      ctx.translate(pos.x, pos.y);
      ctx.rotate(Math.PI / 4);
      ctx.shadowColor = "#3d8bff";
      ctx.shadowBlur = 14;
      ctx.strokeStyle = "#e8f6ff";
      ctx.fillStyle = hover ? "rgba(127,212,255,.25)" : "rgba(127,212,255,.55)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.rect(-raio / 2, -raio / 2, raio, raio);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // parado e sem partículas: dorme até o próximo movimento (zero custo em repouso)
      const parado = Math.abs(alvo.x - pos.x) < 0.3 && Math.abs(alvo.y - pos.y) < 0.3 && particulas.length === 0 && Math.abs(raio - (hover ? 16 : 7)) < 0.2;
      if (parado) {
        rodando = false;
        return;
      }
      raf = requestAnimationFrame(quadro);
    };

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", mover);
      window.removeEventListener("resize", ajustar);
      document.documentElement.classList.remove("cursor-on");
    };
  }, []);

  return <canvas ref={canvas} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[99] h-full w-full" />;
}
