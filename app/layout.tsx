import type { Metadata, Viewport } from "next";
import { Bebas_Neue, Inter, Inter_Tight } from "next/font/google";
import "./globals.css";
import { links, marca, schemaLojas, seo } from "@/lib/content";
import Header from "@/components/ui/Header";
import Letterbox from "@/components/ui/Letterbox";
import CustomCursor from "@/components/ui/CustomCursor";
import FloatingContact from "@/components/ui/FloatingContact";
import SmoothScroll from "@/components/ui/SmoothScroll";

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

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": schemaLojas.map((l) => ({
    "@type": ["HVACBusiness", "LocalBusiness"],
    name: l.nome,
    description: seo.description,
    foundingDate: String(marca.desde),
    url: "https://giltec.com.br", // [PLACEHOLDER]
    sameAs: [links.instagram, links.contato],
    hasMap: l.mapa,
    address: { "@type": "PostalAddress", addressLocality: l.cidade, addressRegion: l.estado, addressCountry: "BR" },
    areaServed: ["Osório", "Imbé", "Tramandaí", "Litoral Norte do Rio Grande do Sul"],
  })),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${titulo.variable} ${texto.variable} ${display.variable}`}>
      <body>
        <a href="#conteudo" className="sr-only-skip">
          Ir para o conteúdo
        </a>
        <SmoothScroll />
        <Header />
        <main id="conteudo">{children}</main>

        {/* camadas globais de "filme" */}
        <div className="vignette" aria-hidden="true" />
        <div className="grain" aria-hidden="true" />
        <Letterbox />
        <CustomCursor />
        <FloatingContact />

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
      </body>
    </html>
  );
}
