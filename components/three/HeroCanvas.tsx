"use client";

import { useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import ACUnit from "./ACUnit";
import PostFX from "./PostFX";
import { cena } from "@/lib/scrollState";
import type { Perfil } from "@/lib/gpu";

const PARTICULAS: Record<Perfil, number> = { alto: 5500, medio: 3000, baixo: 1400, estatico: 0 };

/**
 * Posiciona a unidade no canto superior direito (acima do ombro da pessoa) e faz uma entrada de
 * câmera (dolly) por tempo, sem depender de rolagem. O mouse desloca a câmera levemente.
 */
function Camera() {
  const alvo = useRef(new THREE.Vector3());
  const t = useRef(0);

  useFrame(({ camera, size }, dt) => {
    t.current = Math.min(1, t.current + Math.min(dt, 0.1) / 3.2);
    const entrada = 1 - Math.pow(1 - t.current, 4); // easeOutQuart
    const largo = size.width / size.height > 1.1;
    // desktop: unidade no alto à direita; retrato: pequena, no topo à direita
    // (câmera para a esquerda/baixo = objeto aparece à direita/cima)
    const baseX = largo ? -2.1 : -1.0;
    const baseY = largo ? -1.45 : -3.7;
    const baseZ = largo ? 11 : 17;
    const recuo = (1 - entrada) * (largo ? 4.5 : 6);
    const x = baseX + (1 - entrada) * 1.2 + cena.mouseX * 0.18;
    const y = baseY - (1 - entrada) * 0.4 - cena.mouseY * 0.1;
    camera.position.set(x, y, baseZ - recuo);
    // olha reto (eixo paralelo): o deslocamento da câmera posiciona a unidade na tela
    alvo.current.set(x, y, 0);
    camera.lookAt(alvo.current);
  });
  return null;
}

type Props = { perfil: Perfil; ativo: boolean };

export default function HeroCanvas({ perfil, ativo }: Props) {
  const [pronto, setPronto] = useState(false);

  useEffect(() => {
    const mover = (e: PointerEvent) => {
      cena.mouseX = (e.clientX / window.innerWidth) * 2 - 1;
      cena.mouseY = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", mover, { passive: true });
    return () => window.removeEventListener("pointermove", mover);
  }, []);

  return (
    <Canvas
      aria-hidden="true"
      className={`!absolute inset-0 transition-opacity duration-1000 ${pronto ? "opacity-100" : "opacity-0"}`}
      frameloop={ativo ? "always" : "never"} // só renderiza quando o hero está na tela
      dpr={perfil === "alto" ? [1, 2] : [1, 1.5]}
      camera={{ position: [-2.7, -1.45, 11], fov: 38, near: 0.1, far: 50 }}
      gl={{ antialias: perfil === "alto", alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        setPronto(true);
      }}
    >
      <Camera />
      <ambientLight intensity={0.25} color="#8fb8ff" />
      <directionalLight position={[3, 4, 5]} intensity={1.2} color="#ffffff" />
      <pointLight position={[-4, -1, 3]} intensity={16} color="#3d8bff" distance={14} />
      <pointLight position={[3, -2, -2]} intensity={10} color="#7fd4ff" distance={12} />

      {/* ambiente gerado por luzes (sem baixar HDR externo) */}
      <Environment resolution={64} frames={1}>
        <Lightformer intensity={1.3} position={[0, 4, 3]} scale={[8, 2, 1]} color="#cfe6ff" />
        <Lightformer intensity={1.4} position={[-5, 0, 2]} rotation={[0, Math.PI / 2, 0]} scale={[6, 2, 1]} color="#3d8bff" />
        <Lightformer intensity={1} position={[5, 0, -2]} rotation={[0, -Math.PI / 2, 0]} scale={[6, 2, 1]} color="#7fd4ff" />
      </Environment>

      <ACUnit particulas={PARTICULAS[perfil]} />
      <PostFX perfil={perfil} />
    </Canvas>
  );
}
