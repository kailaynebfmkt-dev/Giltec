"use client";

import { Suspense, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox, useTexture } from "@react-three/drei";
import * as THREE from "three";
import { cena } from "@/lib/scrollState";
import AirParticles from "./AirParticles";

function Logo() {
  const tex = useTexture("/logo/giltec-azul.png", (t) => {
    const textura = (Array.isArray(t) ? t[0] : t) as THREE.Texture;
    textura.colorSpace = THREE.SRGBColorSpace;
    textura.anisotropy = 8;
  });
  return (
    <mesh position={[-0.74, 0.1, 0.392]}>
      <planeGeometry args={[0.62, 0.62 * (388 / 902)]} />
      <meshBasicMaterial map={tex} transparent toneMapped={false} />
    </mesh>
  );
}

type Props = { particulas: number };

/**
 * Evaporadora split estilizada, modelada com primitivas (sem assets externos).
 * Oscila lentamente e acompanha o mouse; o scroll aproxima a câmera (feito em HeroCanvas).
 */
export default function ACUnit({ particulas }: Props) {
  const grupo = useRef<THREE.Group>(null);
  const aleta = useRef<THREE.Mesh>(null);
  const led = useRef<THREE.MeshStandardMaterial>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const g = grupo.current;
    if (!g) return;
    const alvoY = Math.sin(t * 0.25) * 0.32 + cena.mouseX * 0.28 - 0.18;
    const alvoX = -cena.mouseY * 0.1 + 0.04;
    g.rotation.y += (alvoY - g.rotation.y) * 0.05;
    g.rotation.x += (alvoX - g.rotation.x) * 0.05;
    g.position.y = Math.sin(t * 0.7) * 0.05; // flutuação
    if (aleta.current) aleta.current.rotation.x = -0.55 + Math.sin(t * 0.8) * 0.12; // aleta oscilando
    if (led.current) led.current.emissiveIntensity = 1.6 + Math.sin(t * 2.2) * 0.5;
  });

  return (
    <group ref={grupo}>
      {/* corpo */}
      <RoundedBox args={[2.7, 0.9, 0.72]} radius={0.14} smoothness={6} castShadow>
        <meshPhysicalMaterial color="#f4f8ff" roughness={0.28} metalness={0.05} clearcoat={1} clearcoatRoughness={0.12} />
      </RoundedBox>

      {/* faixa frontal levemente rebaixada */}
      <RoundedBox args={[2.5, 0.5, 0.05]} radius={0.04} position={[0, 0.1, 0.36]}>
        <meshPhysicalMaterial color="#eaf1fc" roughness={0.2} clearcoat={1} />
      </RoundedBox>

      {/* fenda de saída de ar */}
      <mesh position={[0, -0.33, 0.3]}>
        <boxGeometry args={[2.3, 0.13, 0.5]} />
        <meshStandardMaterial color="#071225" roughness={0.9} />
      </mesh>
      {/* aleta */}
      <mesh ref={aleta} position={[0, -0.4, 0.5]} rotation={[-0.55, 0, 0]}>
        <boxGeometry args={[2.25, 0.03, 0.3]} />
        <meshPhysicalMaterial color="#f4f8ff" roughness={0.25} clearcoat={1} />
      </mesh>

      {/* display e LED */}
      <mesh position={[0.95, 0.12, 0.372]}>
        <boxGeometry args={[0.34, 0.12, 0.01]} />
        <meshStandardMaterial color="#06142e" roughness={0.3} metalness={0.4} />
      </mesh>
      <mesh position={[1.04, 0.12, 0.38]}>
        <sphereGeometry args={[0.022, 16, 16]} />
        <meshStandardMaterial ref={led} color="#7fd4ff" emissive="#7fd4ff" emissiveIntensity={1.8} toneMapped={false} />
      </mesh>

      <Suspense fallback={null}>
        <Logo />
      </Suspense>

      <AirParticles quantidade={particulas} />
    </group>
  );
}
