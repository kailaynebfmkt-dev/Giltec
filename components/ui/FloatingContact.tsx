import { linkContato } from "@/lib/contato";

/**
 * Botão flutuante de WhatsApp (canto inferior direito) com pulso suave.
 * Enquanto `whatsappNumero` (lib/content.ts) estiver vazio, abre o link oficial de contato.
 */
export default function FloatingContact() {
  return (
    <a
      href={linkContato("Olá, Giltec! Vim pelo site e gostaria de atendimento.")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Falar com a Giltec pelo WhatsApp"
      className="fixed bottom-6 right-6 z-[97] flex h-14 w-14 items-center justify-center rounded-full bg-gelo text-abismo shadow-[0_10px_40px_-8px_rgba(61,139,255,.8)] transition-transform duration-500 [transition-timing-function:var(--e-out)] hover:scale-110 md:h-16 md:w-16"
      style={{ animation: "pulso 2.6s infinite" }}
    >
      <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 21l1.65-4.8A8.9 8.9 0 1 1 8 19.5z" />
        <path
          fill="currentColor"
          stroke="none"
          d="M9.1 7.4c.2-.4.4-.4.6-.4h.5c.2 0 .4 0 .6.5l.8 1.9c.1.2.1.3 0 .5l-.3.5-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.700 2.100 1.2 1 2.1 1.300 2.400 1.500.3.100.5.100.600-.1l.9-1c.2-.3.4-.2.600-.1l1.800.9c.3.100.5.200.5.300.1.100.1.700-.1 1.300-.2.700-1.4 1.300-1.900 1.300-.5.100-1.1.100-1.800-.1-.4-.100-1-.3-1.700-.6-3-1.300-4.9-4.300-5.100-4.500-.1-.2-1.2-1.600-1.2-3.1s.8-2.2 1.100-2.5z"
        />
      </svg>
    </a>
  );
}
