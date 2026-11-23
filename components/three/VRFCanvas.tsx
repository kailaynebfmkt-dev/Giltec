"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, Preload } from "@react-three/drei";
import * as THREE from "three";
import BuildingCutaway from "./BuildingCutaway";
import VRFPipes from "./VRFPipes";
import PostFX from "./PostFX";
import { cena } from "@/lib/scrollState";
import type { Perfil } from "@/lib/gpu";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Trilho da câmera: estabelecimento → telhado → crane down pelos andares → recuo (fachada) → órbita no anexo → térreo. */
const POSICOES = [
  V(7, 11.5, 15.5), V(5, 9.4, 11.5), V(3.6, 8.6, 8.2), V(2.8, 6.2, 8.4), V(1.2, 4.2, 7.6),
  V(-0.8, 2.6, 7), V(0.4, 3.4, 14.5), V(-6.5, 2.4, 11), V(-5.2, 1, 7.4),
];
const ALVOS = [
  V(0, 4.6, 0), V(0, 6.2, 0), V(0, 6.6, 0), V(0, 5.4, 0), V(0, 3.8, 0),
  V(0, 2.8, 0), V(0, 3.4, 0), V(1, 2.8, 0), V(0.5, 1.4, 0),
];

function Camera() {
  const curvaPos = useMemo(() => new THREE.CatmullRomCurve3(POSICOES, false, "catmullrom", 0.5), []);
  const curvaAlvo = useMemo(() => new THREE.CatmullRomCurve3(ALVOS, false, "catmullrom", 0.5), []);
  const suave = useRef(0);
  const pos = useRef(new THREE.Vector3());
  const alvo = useRef(new THREE.Vector3());

  useFrame(({ camera, size }, dt) => {
    // inércia de câmera independente do FPS
    suave.current += (cena.vrf - suave.current) * (1 - Math.exp(-Math.min(dt, 0.25) * 6));
    const p = Math.min(0.9999, Math.max(0, suave.current));
    curvaPos.getPoint(p, pos.current);
    curvaAlvo.getPoint(p, alvo.current);

    // retrato (celular): afasta a câmera para caber a maquete inteira
    const aspecto = size.width / size.height;
    const fator = Math.max(1, 1.34 / aspecto);
    pos.current.sub(alvo.current).multiplyScalar(fator).add(alvo.current);

    camera.position.set(pos.current.x + cena.mouseX * 0.25, pos.current.y - cena.mouseY * 0.15, pos.current.z);
    camera.lookAt(alvo.current);
  });
  return null;
}

type Props = { perfil: Perfil; ativo: boolean };

export default function VRFCanvas({ perfil, ativo }: Props) {
  const [pronto, setPronto] = useState(false);

  useEffect(() => {
    const mover = (e: PointerEvent) => {
      cena.mouseX = (e.clientX / window.innerWidth) * 2 - 1;
      cena.mouseY = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", mover, { passive: true });
    return () => window.removeEventListener("pointermove", mover);
  }, []);

  const leve = perfil === "baixo";

  return (
    <Canvas
      aria-hidden="true"
      className={`!absolute inset-0 transition-opacity duration-1000 ${pronto ? "opacity-100" : "opacity-0"}`}
      frameloop={ativo ? "always" : "never"}
      dpr={perfil === "alto" ? [1, 2] : [1, 1.5]}
      camera={{ position: [7, 11.5, 15.5], fov: 36, near: 0.1, far: 120 }}
      gl={{ antialias: perfil === "alto", alpha: false, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x050f26, 1);
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        setPronto(true);
      }}
    >
      <fog attach="fog" args={["#050f26", 22, 60]} />
      <Camera />
      <ambientLight intensity={0.5} color="#8fb8ff" />
      <directionalLight position={[6, 10, 8]} intensity={1.4} color="#ffffff" />
      <pointLight position={[-6, 3, 6]} intensity={40} color="#3d8bff" distance={22} />
      <pointLight position={[5, 7, -3]} intensity={20} color="#7fd4ff" distance={18} />

      <Environment resolution={64} frames={1}>
        <Lightformer form="rect" intensity={2.4} position={[0, 6, 5]} scale={[12, 2, 1]} color="#cfe6ff" />
        <Lightformer form="rect" intensity={1.6} position={[-6, 2, 3]} rotation={[0, Math.PI / 2, 0]} scale={[8, 3, 1]} color="#3d8bff" />
      </Environment>

      {/* piso da maquete */}
      <gridHelper args={[60, 60, "#1f4890", "#0b2d6b"]} position={[0, -0.24, 0]} />

      <BuildingCutaway rotulos />
      <VRFPipes particulasPorSala={leve ? 14 : 26} />
      <PostFX perfil={perfil === "alto" ? "medio" : perfil} />
      {/* compila shaders/texturas na montagem, para não travar no primeiro quadro visível */}
      <Preload all />
    </Canvas>
  );
}
