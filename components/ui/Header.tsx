"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { links, menu } from "@/lib/content";
import { pegarLenis } from "@/lib/lenis";

const IconeInstagram = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none" />
  </svg>
);

/** Header transparente que vira vidro fosco ao rolar. Menu em tela cheia no mobile. */
export default function Header() {
  const [rolou, setRolou] = useState(false);
  const [aberto, setAberto] = useState(false);

  useEffect(() => {
    const f = () => setRolou(window.scrollY > 40);
    f();
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);

  useEffect(() => {
    const lenis = pegarLenis();
    if (aberto) lenis?.stop();
    else lenis?.start();
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setAberto(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [aberto]);

  const ir = (href: string) => (e: React.MouseEvent) => {
    const alvo = document.querySelector(href);
    if (!alvo) return;
    e.preventDefault();
    setAberto(false);
    const lenis = pegarLenis();
    lenis?.start();
    if (lenis) lenis.scrollTo(alvo as HTMLElement, { duration: 1.8, offset: -40 });
    else alvo.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-[98] transition-[background-color,backdrop-filter,border-color] duration-700 ${
        rolou || aberto
          ? "border-b border-white/10 bg-abismo/60 backdrop-blur-xl"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-[var(--header-h)] max-w-[1600px] items-center justify-between px-[var(--gutter)]">
        <a href="#hero" onClick={ir("#hero")} aria-label="Giltec Climatização — início">
          <Image src="/logo/giltec-branca.webp" alt="Giltec Climatização" width={640} height={275} priority className="h-9 w-auto md:h-11" />
        </a>

        <nav aria-label="Principal" className="hidden items-center gap-8 lg:flex">
          {menu.map((m) => (
            <a
              key={m.href}
              href={m.href}
              onClick={ir(m.href)}
              className="text-[13px] font-semibold uppercase tracking-[0.16em] text-nevoa transition-colors hover:text-white"
            >
              {m.rotulo}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <a
            href={links.instagram}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram da Giltec"
            className="hidden text-nevoa transition-colors hover:text-white lg:block"
          >
            <IconeInstagram />
          </a>
          <a
            href={links.contato}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden rounded-full bg-gelo px-5 py-2.5 text-[12px] font-bold uppercase tracking-[0.14em] text-abismo shadow-[0_6px_24px_-6px_rgba(61,139,255,.8)] transition-transform hover:-translate-y-0.5 sm:inline-block"
          >
            Orçamento
          </a>
          <button
            type="button"
            aria-label={aberto ? "Fechar menu" : "Abrir menu"}
            aria-expanded={aberto}
            aria-controls="menu-mobile"
            onClick={() => setAberto((v) => !v)}
            className="flex h-11 w-11 items-center justify-center lg:hidden"
          >
            <span className="relative block h-3 w-6">
              <span className={`absolute left-0 h-[2px] w-6 bg-white transition-all duration-500 ${aberto ? "top-[5px] rotate-45" : "top-0"}`} />
              <span className={`absolute left-0 h-[2px] w-6 bg-white transition-all duration-500 ${aberto ? "top-[5px] -rotate-45" : "top-[10px]"}`} />
            </span>
          </button>
        </div>
      </div>

      <div
        id="menu-mobile"
        hidden={!aberto}
        className="border-t border-white/10 bg-abismo/95 px-[var(--gutter)] pb-10 pt-6 lg:hidden"
        style={{ minHeight: "calc(100dvh - var(--header-h))" }}
      >
        <nav aria-label="Menu mobile" className="flex flex-col gap-1">
          {menu.map((m) => (
            <a key={m.href} href={m.href} onClick={ir(m.href)} className="py-3 font-[family-name:var(--f-titulo)] text-3xl font-extrabold uppercase tracking-tight">
              {m.rotulo}
            </a>
          ))}
        </nav>
        <div className="mt-8 flex items-center gap-4">
          <a href={links.contato} target="_blank" rel="noopener noreferrer" className="rounded-full bg-gelo px-6 py-3 text-sm font-bold uppercase tracking-widest text-abismo">
            Orçamento
          </a>
          <a href={links.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram da Giltec" className="text-white">
            <IconeInstagram />
          </a>
        </div>
      </div>
    </header>
  );
}
