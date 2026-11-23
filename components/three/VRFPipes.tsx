"use client";

/* Buffers de partículas e uniforms são criados no useMemo e mutados só dentro do useFrame
   (padrão do R3F); o React Compiler os trata como imutáveis por engano. */
/* eslint-disable react-hooks/immutability */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { cena } from "@/lib/scrollState";
import { mulberry32 } from "@/lib/rng";
import {
  ANDARES, DMAX, ROOF_Y, UNIDADES_X, XR, Y_CABECALHO, ZR,
  reveal, salaX, yEvaporador, yRamal,
} from "@/lib/vrf";

const f = (n: number) => n.toFixed(3);

/** Distância de rede no shader: o "acender" avança do telhado para baixo e se espalha pelos andares. */
const netD = /* glsl */ `
  float netD(vec3 p) {
    return (${f(Y_CABECALHO + 0.05)} - p.y) + (abs(p.x - ${f(XR)}) + abs(p.z - ${f(ZR)})) * 0.55;
  }
`;

const tuboVert = /* glsl */ `
  varying vec3 vWorld;
  varying vec3 vN;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    vN = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;
const tuboFrag = /* glsl */ `
  uniform float uReveal;
  uniform float uTime;
  varying vec3 vWorld;
  varying vec3 vN;
  ${netD}
  void main() {
    float d = netD(vWorld);
    float thr = uReveal * ${f(DMAX)};
    float lit = 1.0 - smoothstep(thr - 0.6, thr, d);
    float frente = smoothstep(thr - 0.9, thr - 0.05, d) * (1.0 - smoothstep(thr - 0.05, thr + 0.3, d));
    vec3 cobre = vec3(0.72, 0.45, 0.20);
    float sh = 0.55 + 0.45 * dot(normalize(vN), normalize(vec3(0.3, 0.6, 0.7)));
    vec3 apagado = cobre * sh * 0.5;
    // aceso: cobre incandescente com reflexo azul-gelo (sem estourar para branco)
    vec3 aceso = (cobre * sh * 0.95 + vec3(0.05, 0.28, 0.55) * (0.6 + sh)) * (1.0 + 0.12 * sin(uTime * 3.0 + vWorld.y * 4.0));
    vec3 col = mix(apagado, aceso, lit) + vec3(0.3, 0.7, 1.0) * frente * 1.1;
    // tubo aceso fica translúcido: dá para ver o refrigerante correndo por dentro
    gl_FragColor = vec4(col, mix(1.0, 0.55, lit));
  }
`;

const partVert = /* glsl */ `
  uniform float uReveal;
  uniform float uEscala;
  varying float vA;
  ${netD}
  void main() {
    float d = netD(position);
    float thr = uReveal * ${f(DMAX)};
    vA = 1.0 - smoothstep(thr - 0.35, thr, d);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = uEscala * 0.17 / -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;
const partFrag = /* glsl */ `
  varying float vA;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.05, d);
    gl_FragColor = vec4(mix(vec3(0.3, 0.65, 1.0), vec3(0.9, 0.98, 1.0), a * a), a * vA);
  }
`;

type Caminho = THREE.Vector3[];

/** Constrói o caminho do refrigerante: condensadora → cabeçalho → riser → ramal do andar → evaporador. */
function caminhoSala(andar: number, col: number): Caminho {
  const ux = UNIDADES_X[col];
  const yr = yRamal(andar);
  const sx = salaX(col);
  return [
    new THREE.Vector3(ux, Y_CABECALHO, 0),
    new THREE.Vector3(XR, Y_CABECALHO, 0),
    new THREE.Vector3(XR, Y_CABECALHO, ZR),
    new THREE.Vector3(XR, yr, ZR),
    new THREE.Vector3(sx, yr, ZR),
    new THREE.Vector3(sx, yEvaporador(andar) + 0.16, ZR - 0.05),
  ];
}

function amostrar(pontos: Caminho, n: number) {
  const curva = new THREE.CurvePath<THREE.Vector3>();
  for (let i = 0; i < pontos.length - 1; i++) {
    if (pontos[i].distanceTo(pontos[i + 1]) > 1e-4) curva.add(new THREE.LineCurve3(pontos[i], pontos[i + 1]));
  }
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const p = curva.getPointAt(i / (n - 1));
    out[i * 3] = p.x;
    out[i * 3 + 1] = p.y;
    out[i * 3 + 2] = p.z;
  }
  return { amostras: out, comprimento: curva.getLength() };
}

const AMOSTRAS = 96;

export default function VRFPipes({ particulasPorSala = 26 }: { particulasPorSala?: number }) {
  /* geometria dos tubos (cabeçalho + riser + ramais + descidas aos evaporadores) */
  const tubos = useMemo(() => {
    const lista: THREE.TubeGeometry[] = [];
    const tubo = (pts: Caminho, raio = 0.045) => {
      const c = new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.02);
      lista.push(new THREE.TubeGeometry(c, Math.max(12, pts.length * 14), raio, 8, false));
    };
    // cabeçalho + riser
    tubo(
      [
        new THREE.Vector3(UNIDADES_X[2], Y_CABECALHO, 0),
        new THREE.Vector3(XR, Y_CABECALHO, 0),
        new THREE.Vector3(XR, Y_CABECALHO, ZR),
        new THREE.Vector3(XR, 0.2, ZR),
      ],
      0.07,
    );
    // saídas verticais de cada condensadora
    UNIDADES_X.forEach((x) =>
      tubo([new THREE.Vector3(x, ROOF_Y + 0.08, 0), new THREE.Vector3(x, Y_CABECALHO, 0)], 0.05),
    );
    for (let a = 0; a < ANDARES; a++) {
      const y = yRamal(a);
      tubo([new THREE.Vector3(XR, y, ZR), new THREE.Vector3(salaX(2), y, ZR)], 0.05);
      for (let c = 0; c < 3; c++) {
        tubo([new THREE.Vector3(salaX(c), y, ZR), new THREE.Vector3(salaX(c), yEvaporador(a) + 0.16, ZR - 0.05)], 0.035);
      }
    }
    return lista;
  }, []);

  /* partículas de refrigerante */
  const dados = useMemo(() => {
    const rnd = mulberry32(77);
    const caminhos: Float32Array[] = [];
    const comprimentos: number[] = [];
    for (let a = 0; a < ANDARES; a++)
      for (let c = 0; c < 3; c++) {
        const { amostras, comprimento } = amostrar(caminhoSala(a, c), AMOSTRAS);
        caminhos.push(amostras);
        comprimentos.push(comprimento);
      }
    const n = caminhos.length * particulasPorSala;
    const caminhoDe = new Uint16Array(n);
    const fase = new Float32Array(n);
    const vel = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      caminhoDe[i] = Math.floor(i / particulasPorSala);
      fase[i] = rnd();
      vel[i] = (1.4 + rnd() * 0.8) / comprimentos[caminhoDe[i]];
    }
    const pos = new Float32Array(n * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return { caminhos, caminhoDe, fase, vel, n, pos, geo };
  }, [particulasPorSala]);

  // uniforms iniciais (um conjunto por material); depois são atualizados via refs no useFrame
  const uTubos = useMemo(() => tubos.map(() => ({ uReveal: { value: 0 }, uTime: { value: 0 } })), [tubos]);
  const uPart = useMemo(() => ({ uReveal: { value: 0 }, uEscala: { value: 600 } }), []);
  const matsTubo = useRef<(THREE.ShaderMaterial | null)[]>([]);
  const matPart = useRef<THREE.ShaderMaterial>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const r = reveal(cena.vrf);
    for (const m of matsTubo.current) {
      if (!m) continue;
      m.uniforms.uReveal.value = r;
      m.uniforms.uTime.value = t;
    }
    const mp = matPart.current;
    if (mp) {
      const cam = state.camera as THREE.PerspectiveCamera;
      mp.uniforms.uReveal.value = r;
      mp.uniforms.uEscala.value = (state.gl.getPixelRatio() * state.size.height) / (2 * Math.tan((cam.fov * Math.PI) / 360));
    }

    if (r < 0.01) return; // nada aceso ainda: não gasta CPU
    const { caminhos, caminhoDe, fase, vel, n, pos, geo } = dados;
    for (let i = 0; i < n; i++) {
      const u = (fase[i] + t * vel[i]) % 1;
      const k = u * (AMOSTRAS - 1);
      const k0 = Math.floor(k);
      const k1 = Math.min(k0 + 1, AMOSTRAS - 1);
      const w = k - k0;
      const c = caminhos[caminhoDe[i]];
      pos[i * 3] = c[k0 * 3] + (c[k1 * 3] - c[k0 * 3]) * w;
      pos[i * 3 + 1] = c[k0 * 3 + 1] + (c[k1 * 3 + 1] - c[k0 * 3 + 1]) * w;
      pos[i * 3 + 2] = c[k0 * 3 + 2] + (c[k1 * 3 + 2] - c[k0 * 3 + 2]) * w;
    }
    (geo.attributes.position as THREE.BufferAttribute).needsUpdate = true;
  });

  return (
    <group>
      {tubos.map((g, i) => (
        <mesh key={i} geometry={g}>
          <shaderMaterial ref={(m) => { matsTubo.current[i] = m; }} uniforms={uTubos[i]} vertexShader={tuboVert} fragmentShader={tuboFrag} transparent depthWrite={false} />
        </mesh>
      ))}
      <points geometry={dados.geo} frustumCulled={false}>
        <shaderMaterial
          ref={matPart}
          uniforms={uPart}
          vertexShader={partVert}
          fragmentShader={partFrag}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}
