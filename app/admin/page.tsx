import type { Metadata } from "next";
import Painel from "@/components/admin/Painel";

export const metadata: Metadata = {
  title: "Área administrativa | Giltec Climatização",
  robots: { index: false, follow: false },
};

/**
 * A página em si não carrega dado nenhum: tudo vem de /api/admin/*,
 * que só responde depois do login conferido no servidor.
 */
export default function AdminPage() {
  return <Painel />;
}
