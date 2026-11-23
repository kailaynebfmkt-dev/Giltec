import { links } from "@/lib/content";

/** Botão flutuante de contato (canto inferior direito) com pulso suave. */
export default function FloatingContact() {
  return (
    <a
      href={links.contato}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Falar com a Giltec — solicitar orçamento"
      className="fixed bottom-6 right-6 z-[97] flex h-14 w-14 items-center justify-center rounded-full bg-gelo text-abismo shadow-[0_10px_40px_-8px_rgba(61,139,255,.8)] transition-transform duration-500 [transition-timing-function:var(--e-out)] hover:scale-110 md:h-16 md:w-16"
      style={{ animation: "pulso 2.6s infinite" }}
    >
      <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 20.5l1.6-5.4A8.4 8.4 0 1 1 21 11.5Z" />
        <path d="M8.5 10.5h7M8.5 13.5h4" />
      </svg>
    </a>
  );
}
