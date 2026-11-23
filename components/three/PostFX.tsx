"use client";

import { useMemo } from "react";
import { Bloom, ChromaticAberration, EffectComposer, Noise, Vignette } from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";
import * as THREE from "three";
import type { Perfil } from "@/lib/gpu";

/** Pós-processamento por perfil: bloom + vignette + grain (+ aberração cromática sutil no perfil alto). */
export default function PostFX({ perfil }: { perfil: Perfil }) {
  const offset = useMemo(() => new THREE.Vector2(0.0004, 0.0003), []);

  if (perfil === "alto") {
    return (
      <EffectComposer multisampling={0}>
        <Bloom intensity={0.9} luminanceThreshold={0.55} luminanceSmoothing={0.35} mipmapBlur />
        <ChromaticAberration offset={offset} radialModulation={false} modulationOffset={0} />
        <Noise opacity={0.05} blendFunction={BlendFunction.SOFT_LIGHT} />
        <Vignette eskil={false} offset={0.25} darkness={0.75} />
      </EffectComposer>
    );
  }
  return (
    <EffectComposer multisampling={0}>
      <Bloom intensity={0.7} luminanceThreshold={0.6} luminanceSmoothing={0.3} mipmapBlur />
      <Vignette eskil={false} offset={0.25} darkness={0.7} />
    </EffectComposer>
  );
}
