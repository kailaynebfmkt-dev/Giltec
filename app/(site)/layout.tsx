import { links, marca, schemaLojas, seo } from "@/lib/content";
import Header from "@/components/ui/Header";
import Letterbox from "@/components/ui/Letterbox";
import CustomCursor from "@/components/ui/CustomCursor";
import FloatingContact from "@/components/ui/FloatingContact";
import SmoothScroll from "@/components/ui/SmoothScroll";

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

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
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
    </>
  );
}
