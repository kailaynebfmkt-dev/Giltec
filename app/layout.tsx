import type { Metadata, Viewport } from "next";
import { Bebas_Neue, Inter, Inter_Tight } from "next/font/google";
import "./globals.css";
import { marca, seo } from "@/lib/content";

const titulo = Inter_Tight({ subsets: ["latin"], weight: ["700", "800", "900"], variable: "--font-titulo", display: "swap" });
const texto = Inter({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-texto", display: "swap" });
const display = Bebas_Neue({ subsets: ["latin"], weight: "400", variable: "--font-display", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://giltec.com.br"), // [PLACEHOLDER] trocar pelo domínio final
  title: seo.title,
  description: seo.description,
  keywords: seo.keywords,
  openGraph: {
    title: seo.title,
    description: seo.description,
    type: "website",
    locale: "pt_BR",
    siteName: marca.nome,
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Giltec Climatização" }],
  },
  twitter: { card: "summary_large_image", title: seo.title, description: seo.description },
};

export const viewport: Viewport = {
  themeColor: "#050f26",
  viewportFit: "cover",
};

/** Base comum. Os efeitos de "filme" do site ficam em app/(site)/layout.tsx; o painel /admin não os usa. */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${titulo.variable} ${texto.variable} ${display.variable}`}>
      <body>{children}</body>
    </html>
  );
}
