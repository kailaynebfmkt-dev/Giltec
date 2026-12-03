import { existsSync } from "node:fs";
import path from "node:path";
import { hero } from "@/lib/content";
import Hero from "@/components/scenes/Hero";
import Confianca from "@/components/scenes/Confianca";
import VRF from "@/components/scenes/VRF";
import Produtos from "@/components/scenes/Produtos";
import LinhaBranca from "@/components/scenes/LinhaBranca";
import Agendar from "@/components/scenes/Agendar";
import Servicos from "@/components/scenes/Servicos";
import Segmentos from "@/components/scenes/Segmentos";
import Metodo from "@/components/scenes/Metodo";
import Obras from "@/components/scenes/Obras";
import Depoimentos from "@/components/scenes/Depoimentos";
import Lojas from "@/components/scenes/Lojas";
import CTAFinal from "@/components/scenes/CTAFinal";
import Rodape from "@/components/scenes/Rodape";

/** Foto da pessoa do hero: usa o primeiro arquivo que existir em /public (sem pedir arquivo inexistente). */
function acharFoto() {
  const nome = hero.fotoArquivos.find((f) => existsSync(path.join(process.cwd(), "public", f)));
  return nome ? `/${nome}` : null;
}

/** Landing page de cinema: abre direto no hero, VRF como carro-chefe e tudo o que a Giltec faz. */
export default function Home() {
  return (
    <>
      <Hero foto={acharFoto()} />
      <Confianca />
      <VRF />
      <Produtos />
      <LinhaBranca />
      <Servicos />
      <Segmentos />
      <Metodo />
      <Obras />
      <Depoimentos />
      <Lojas />
      <Agendar />
      <CTAFinal />
      <Rodape />
    </>
  );
}
