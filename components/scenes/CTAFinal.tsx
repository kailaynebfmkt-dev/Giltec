"use client";

import { useEffect, useRef, useState } from "react";
import { ctaFinal, links } from "@/lib/content";
import { linkContato, temWhatsapp } from "@/lib/contato";
import Button from "@/components/ui/Button";
import Revela from "@/components/ui/Revela";

/** Partículas de ar frio subindo lentamente, como créditos finais (canvas 2D leve). */
function Subindo() {
  const cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = cv.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = 0, h = 0, raf = 0, visivel = true;
    const ps = Array.from({ length: window.innerWidth < 700 ? 40 : 90 }, (_, i) => ({ x: ((i * 97) % 100) / 100, y: ((i * 53) % 100) / 100, r: 0.8 + ((i * 31) % 10) / 6, v: 0.015 + ((i * 17) % 10) / 500 }));
    const ajustar = () => {
      w = c.clientWidth; h = c.clientHeight;
      c.width = w * dpr; c.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    ajustar();
    window.addEventListener("resize", ajustar);
    const io = new IntersectionObserver(([e]) => { visivel = e.isIntersecting; });
    io.observe(c);
    let ult = performance.now();
    const quadro = (t: number) => {
      raf = requestAnimationFrame(quadro);
      if (!visivel) { ult = t; return; }
      const dt = Math.min((t - ult) / 1000, 0.1);
      ult = t;
      ctx.clearRect(0, 0, w, h);
      for (const p of ps) {
        if (!reduzido) p.y -= p.v * dt;
        if (p.y < -0.05) { p.y = 1.05; }
        ctx.globalAlpha = 0.18 + p.r * 0.14;
        ctx.fillStyle = "#9fdcff";
        ctx.beginPath();
        ctx.arc(p.x * w, p.y * h, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };
    raf = requestAnimationFrame(quadro);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", ajustar); io.disconnect(); };
  }, []);
  return <canvas ref={cv} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />;
}

const campo = "w-full rounded-xl border border-white/20 bg-white/[0.06] px-4 py-3.5 text-base text-white placeholder:text-nevoa/50 transition-colors focus:border-ciano focus:bg-white/10 focus:outline-none";
const rotulo = "mb-2 block font-mono text-[11px] uppercase tracking-[0.2em] text-nevoa";

/** CENA 10 — CTA FINAL ("créditos finais") + formulário curto que monta a mensagem e abre o contato. */
export default function CTAFinal() {
  const [aviso, setAviso] = useState("");

  const enviar = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const v = (k: string) => String(f.get(k) ?? "").trim();
    const msg = [
      "Olá, Giltec! Gostaria de um orçamento.",
      `Nome: ${v("nome")}`,
      `Empresa/Condomínio: ${v("empresa")}`,
      `Tipo: ${v("tipo")}`,
      `Cidade: ${v("cidade")}`,
      v("mensagem") ? `Mensagem: ${v("mensagem")}` : "",
    ].filter(Boolean).join("\n");

    if (!temWhatsapp()) {
      // sem WhatsApp configurado: copia a mensagem e abre o link oficial de contato
      try { await navigator.clipboard.writeText(msg); setAviso("Mensagem copiada! Cole na conversa que abriu em nova aba."); }
      catch { setAviso("Abrimos o contato em nova aba. Descreva seu pedido por lá."); }
    } else {
      setAviso("Abrindo a conversa com a Giltec…");
    }
    window.open(linkContato(msg), "_blank", "noopener,noreferrer");
  };

  return (
    <section id="contato" className="cv-cta relative overflow-hidden bg-[radial-gradient(80%_60%_at_50%_100%,#0b2d6b_0%,#050f26_70%)] px-[var(--gutter)] py-[clamp(3.5rem,7vw,6rem)]" aria-label="Contato">
      <Subindo />
      <div className="relative mx-auto max-w-[1100px] text-center">
        <Revela>
          <p className="mb-5 font-mono text-[11px] uppercase tracking-[0.3em] text-ciano md:text-xs">Fale com a Giltec</p>
          <h2 className="mx-auto max-w-4xl text-[clamp(1.7rem,3.6vw,3.2rem)] font-black uppercase leading-[0.98]">{ctaFinal.titulo}</h2>
          <p className="mx-auto mt-4 max-w-2xl text-[clamp(0.95rem,1.2vw,1.1rem)] text-nevoa">{ctaFinal.sub}</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Button href={ctaFinal.orcamento.href} className="px-7 py-4 text-sm">{ctaFinal.orcamento.rotulo}</Button>
            <Button href={ctaFinal.instagram.href} variante="secundario" className="px-7 py-4 text-sm">{ctaFinal.instagram.rotulo}</Button>
          </div>
        </Revela>

        <Revela atraso={0.1} className="mx-auto mt-[clamp(2.25rem,5vw,3.5rem)] max-w-3xl text-left">
          <form onSubmit={enviar} className="grid gap-5 rounded-3xl border border-white/15 bg-white/[0.05] p-6 backdrop-blur-xl md:grid-cols-2 md:p-9">
            <p className="text-lg font-bold md:col-span-2">Prefere deixar seus dados?</p>
            <div><label className={rotulo} htmlFor="f-nome">Nome</label><input id="f-nome" name="nome" required autoComplete="name" className={campo} /></div>
            <div><label className={rotulo} htmlFor="f-empresa">Empresa / Condomínio</label><input id="f-empresa" name="empresa" autoComplete="organization" className={campo} /></div>
            <div>
              <label className={rotulo} htmlFor="f-tipo">Tipo</label>
              <select id="f-tipo" name="tipo" required defaultValue="" className={`${campo} appearance-none`}>
                <option value="" disabled className="text-abismo">Selecione…</option>
                {ctaFinal.formulario.tipos.map((t) => <option key={t} value={t} className="text-abismo">{t}</option>)}
              </select>
            </div>
            <div><label className={rotulo} htmlFor="f-cidade">Cidade</label><input id="f-cidade" name="cidade" required autoComplete="address-level2" className={campo} /></div>
            <div className="md:col-span-2"><label className={rotulo} htmlFor="f-msg">Mensagem</label><textarea id="f-msg" name="mensagem" rows={4} className={campo} /></div>
            <div className="flex flex-wrap items-center gap-5 md:col-span-2">
              <button type="submit" className="rounded-full bg-gelo px-8 py-4 text-sm font-bold uppercase tracking-[0.14em] text-abismo shadow-[0_10px_40px_-8px_rgba(61,139,255,.85)] transition-transform hover:-translate-y-0.5">
                Enviar pedido
              </button>
              <p role="status" aria-live="polite" className="text-sm text-ciano">{aviso}</p>
            </div>
          </form>
          <p className="mt-4 text-center text-xs text-nevoa/60">Ao enviar, abrimos o contato oficial da Giltec ({links.contato.replace("https://", "")}) com a sua mensagem pronta.</p>
        </Revela>
      </div>
    </section>
  );
}
