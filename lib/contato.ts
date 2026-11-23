import { links, whatsappNumero } from "./content";

/** Link para falar com a Giltec com uma mensagem pré-pronta (WhatsApp se houver número; senão, link oficial). */
export function linkContato(mensagem: string) {
  if (whatsappNumero) return `https://wa.me/${whatsappNumero}?text=${encodeURIComponent(mensagem)}`;
  return links.contato;
}

export const temWhatsapp = () => Boolean(whatsappNumero);
