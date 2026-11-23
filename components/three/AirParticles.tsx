"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { cena } from "@/lib/scrollState";
import { mulberry32 } from "@/lib/rng";

const vertex = /* glsl */ `
  attribute float aSeed;
  attribute vec3 aRand;
  uniform float uTime;
  uniform float uSize;
  uniform vec2 uWind;
  varying float vLife;
  varying float vMix;

  void main() {
    float life = fract(aSeed + uTime * (0.07 + aRand.x * 0.06));
    float t = life * 5.0;

    // nasce na fenda de saída do aparelho
    vec3 p = vec3((aRand.y - 0.5) * 2.3, -0.42, 0.38 + (aRand.z - 0.5) * 0.25);
    // ar frio sai para frente/baixo e se abre
    vec3 v = vec3((aRand.y - 0.5) * 1.3 + uWind.x * 1.6, -0.9 - aRand.x * 0.7, 0.9 + aRand.z * 0.9);
    p += v * t;
    p.y -= 0.12 * t * t;                       // o ar frio "cai"
    p.x += sin(t * 1.7 + aRand.z * 20.0) * 0.28 * life + uWind.x * t * 0.7;
    p.y += cos(t * 1.3 + aRand.y * 20.0) * 0.16 * life + uWind.y * t * 0.4;
    p.z += sin(t * 0.9 + aRand.x * 30.0) * 0.2 * life;

    vLife = smoothstep(0.0, 0.07, life) * (1.0 - smoothstep(0.5, 1.0, life));
    vMix = life;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = uSize * (0.5 + aRand.x) * (1.0 + life * 1.6) / -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

const fragment = /* glsl */ `
  varying float vLife;
  varying float vMix;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    float a = smoothstep(0.5, 0.0, d);
    a *= a;
    vec3 ciano = vec3(0.50, 0.83, 1.0);
    vec3 gelo = vec3(0.24, 0.55, 1.0);
    vec3 col = mix(vec3(0.9, 0.97, 1.0), mix(ciano, gelo, vMix), smoothstep(0.0, 0.35, vMix));
    gl_FragColor = vec4(col, a * vLife * 0.6);
  }
`;

type Props = { quantidade: number; tamanho?: number };

/** Fluxo de ar frio em partículas — todo o movimento acontece no vertex shader (GPU). */
export default function AirParticles({ quantidade, tamanho = 30 }: Props) {
  const material = useRef<THREE.ShaderMaterial>(null);

  const { geometria, uniforms } = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(quantidade * 3);
    const seed = new Float32Array(quantidade);
    const rand = new Float32Array(quantidade * 3);
    const rnd = mulberry32(1991);
    for (let i = 0; i < quantidade; i++) {
      seed[i] = rnd();
      rand[i * 3] = rnd();
      rand[i * 3 + 1] = rnd();
      rand[i * 3 + 2] = rnd();
    }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    g.setAttribute("aRand", new THREE.BufferAttribute(rand, 3));
    return {
      geometria: g,
      uniforms: {
        uTime: { value: 0 },
        uSize: { value: tamanho },
        uWind: { value: new THREE.Vector2() },
      },
    };
  }, [quantidade, tamanho]);

  useFrame((state, dt) => {
    const m = material.current;
    if (!m) return;
    m.uniforms.uTime.value += dt;
    const w = m.uniforms.uWind.value as THREE.Vector2;
    // o vento acompanha o mouse suavemente
    w.x += (cena.mouseX - w.x) * 0.04;
    w.y += (cena.mouseY - w.y) * 0.04;
  });

  return (
    <points geometry={geometria} frustumCulled={false}>
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={vertex}
        fragmentShader={fragment}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
