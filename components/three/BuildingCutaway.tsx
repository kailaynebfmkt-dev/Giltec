"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Edges, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { cena } from "@/lib/scrollState";
import {
  ALT, ANDARES, LARG, PROF, ROOF_Y, SALA_W, UNIDADES_X,
  anexo, corTemp, fantasmaSplit, montarSalas, salaLit, salaX, yEvaporador,
} from "@/lib/vrf";
import { vrf } from "@/lib/content";

const ANEXO_X = LARG / 2 + 1.35;
const ANEXO_L = 2.4;
const ANEXO_ANDARES = 3;

/** Rótulo da sala (nome + temperatura) desenhado em canvas 2D → sprite. Aparece quando a sala acende. */
function RotuloSala({ nome, temp, idx, posicao }: { nome: string; temp: number; idx: number; posicao: [number, number, number] }) {
  const mat = useRef<THREE.SpriteMaterial>(null);

  const textura = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 192;
    const ctx = c.getContext("2d")!;
    const familia = getComputedStyle(document.documentElement).getPropertyValue("--font-display").trim() || "Impact";
    ctx.fillStyle = "rgba(5,15,38,0.78)";
    ctx.strokeStyle = "rgba(201,214,234,0.45)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(6, 6, 500, 180, 34);
    ctx.fill();
    ctx.stroke();
    ctx.textAlign = "center";
    ctx.fillStyle = "#c9d6ea";
    ctx.font = "600 30px ui-monospace, Consolas, monospace";
    ctx.fillText(nome.toUpperCase(), 256, 62);
    ctx.fillStyle = "#7fd4ff";
    ctx.font = `110px ${familia}`;
    ctx.fillText(`${temp}°C`, 256, 158);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [nome, temp]);

  useFrame(() => {
    if (mat.current) mat.current.opacity = salaLit(cena.vrf, idx);
  });

  return (
    <sprite position={posicao} scale={[1.55, 0.58, 1]}>
      <spriteMaterial ref={mat} map={textura} transparent opacity={0} depthTest={false} toneMapped={false} />
    </sprite>
  );
}

function Condensadora({ x, indice }: { x: number; indice: number }) {
  const ventilador = useRef<THREE.Group>(null);
  useFrame((state, dt) => {
    // inversor: a rotação varia com a "demanda" — nunca é liga/desliga
    const demanda = 0.55 + 0.45 * Math.sin(state.clock.elapsedTime * 0.5 + indice * 1.7);
    const aceso = Math.min(1, cena.vrf * 8);
    if (ventilador.current) ventilador.current.rotation.y += dt * (1 + 9 * demanda) * aceso;
  });
  return (
    <group position={[x, ROOF_Y + 0.42, 0]}>
      <RoundedBox args={[1.1, 0.8, 0.95]} radius={0.05} smoothness={4}>
        <meshPhysicalMaterial color="#e9f0fb" roughness={0.35} metalness={0.25} clearcoat={0.6} />
      </RoundedBox>
      {/* grelha + ventilador no topo */}
      <mesh position={[0, 0.405, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.34, 0.025, 8, 40]} />
        <meshStandardMaterial color="#1b2a44" metalness={0.8} roughness={0.4} />
      </mesh>
      <group ref={ventilador} position={[0, 0.41, 0]}>
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} rotation={[0, (i * Math.PI) / 2, 0]} position={[0, 0, 0]}>
            <boxGeometry args={[0.62, 0.012, 0.11]} />
            <meshStandardMaterial color="#0b2d6b" metalness={0.5} roughness={0.5} />
          </mesh>
        ))}
        <mesh>
          <cylinderGeometry args={[0.05, 0.05, 0.03, 12]} />
          <meshStandardMaterial color="#7fd4ff" emissive="#3d8bff" emissiveIntensity={1.2} />
        </mesh>
      </group>
    </group>
  );
}

/** Prédio em corte (maquete translúcida) com condensadoras VRF, evaporadores, salas, anexo e "splits fantasmas". */
export default function BuildingCutaway({ rotulos = true }: { rotulos?: boolean }) {
  const salas = useMemo(() => montarSalas(vrf.salas), []);
  const luzSala = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const ledSala = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const fantasmas = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const fantasmaGrupo = useRef<THREE.Group>(null);
  const anexoGrupo = useRef<THREE.Group>(null);
  const anexoMats = useRef<(THREE.Material | null)[]>([]);
  const unidade4 = useRef<THREE.Group>(null);

  const matVidro = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: "#2a62c8", transparent: true, opacity: 0.07, roughness: 0.1, metalness: 0, side: THREE.DoubleSide, depthWrite: false }),
    [],
  );

  useFrame(() => {
    const p = cena.vrf;
    salas.forEach((s, i) => {
      const l = salaLit(p, s.idx);
      const m = luzSala.current[i];
      if (m) m.opacity = l * 0.42;
      const led = ledSala.current[i];
      if (led) led.opacity = 0.25 + l * 0.75;
    });

    const g = fantasmaSplit(p);
    fantasmas.current.forEach((m) => m && (m.opacity = g * 0.75));
    if (fantasmaGrupo.current) {
      fantasmaGrupo.current.visible = g > 0.002;
      fantasmaGrupo.current.scale.setScalar(0.85 + 0.15 * g);
    }

    const a = anexo(p);
    if (anexoGrupo.current) anexoGrupo.current.visible = a > 0.002;
    anexoMats.current.forEach((m) => m && (m.opacity = a * (m.userData.max ?? 0.5)));
    if (unidade4.current) unidade4.current.scale.setScalar(Math.max(0.001, a));
  });

  const andaresArr = Array.from({ length: ANDARES + 1 }, (_, i) => i);

  return (
    <group>
      {/* base da maquete */}
      <mesh position={[0.9, -0.14, 0]}>
        <boxGeometry args={[LARG + 6.4, 0.18, PROF + 2.4]} />
        <meshStandardMaterial color="#071a42" metalness={0.4} roughness={0.55} />
        <Edges color="#3d8bff" threshold={15} />
      </mesh>

      {/* lajes */}
      {andaresArr.map((i) => (
        <mesh key={i} position={[0, i * ALT, 0]}>
          <boxGeometry args={[LARG + 0.2, 0.07, PROF + 0.2]} />
          <meshStandardMaterial color="#12336f" metalness={0.45} roughness={0.35} transparent opacity={i === 0 ? 1 : 0.82} />
          <Edges color="#7fd4ff" threshold={15} />
        </mesh>
      ))}

      {/* colunas de canto */}
      {[-1, 1].flatMap((sx) => [-1, 1].map((sz) => (
        <mesh key={`${sx}${sz}`} position={[(sx * LARG) / 2, ROOF_Y / 2, (sz * PROF) / 2]}>
          <boxGeometry args={[0.1, ROOF_Y, 0.1]} />
          <meshStandardMaterial color="#1a4aa6" metalness={0.6} roughness={0.3} />
        </mesh>
      )))}

      {/* paredes de vidro: fundo e laterais (frente aberta = corte) */}
      <mesh position={[0, ROOF_Y / 2, -PROF / 2]} material={matVidro}>
        <planeGeometry args={[LARG, ROOF_Y]} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[(s * LARG) / 2, ROOF_Y / 2, 0]} rotation={[0, Math.PI / 2, 0]} material={matVidro}>
          <planeGeometry args={[PROF, ROOF_Y]} />
        </mesh>
      ))}

      {/* divisórias das salas */}
      {andaresArr.slice(0, ANDARES).flatMap((a) => [-1, 1].map((s) => (
        <mesh key={`${a}${s}`} position={[(s * SALA_W) / 2, a * ALT + ALT / 2, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[PROF, ALT - 0.07]} />
          <meshBasicMaterial color="#7fd4ff" transparent opacity={0.05} side={THREE.DoubleSide} depthWrite={false} />
          <Edges color="#3d8bff" threshold={15} />
        </mesh>
      )))}

      {/* salas: luz de piso por temperatura + evaporador com LED */}
      {salas.map((s, i) => {
        const [r, g, b] = corTemp(s.temp);
        const cor = new THREE.Color(r, g, b);
        return (
          <group key={s.id}>
            <mesh position={[salaX(s.col), s.andar * ALT + 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[SALA_W - 0.12, PROF - 0.12]} />
              <meshBasicMaterial ref={(m) => { luzSala.current[i] = m; }} color={cor} transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} />
            </mesh>
            <group position={[salaX(s.col), yEvaporador(s.andar), -1.3]}>
              <RoundedBox args={[0.95, 0.26, 0.3]} radius={0.05} smoothness={3}>
                <meshPhysicalMaterial color="#f2f7ff" roughness={0.3} clearcoat={0.8} />
              </RoundedBox>
              <mesh position={[0.36, -0.02, 0.155]}>
                <circleGeometry args={[0.02, 12]} />
                <meshBasicMaterial ref={(m) => { ledSala.current[i] = m; }} color={cor} transparent toneMapped={false} />
              </mesh>
            </group>
            {rotulos && s.nome && (
              <RotuloSala nome={s.nome} temp={s.temp} idx={s.idx} posicao={[salaX(s.col), s.andar * ALT + 0.62, 0.75]} />
            )}
          </group>
        );
      })}

      {/* condensadoras VRF no topo */}
      {UNIDADES_X.map((x, i) => (
        <Condensadora key={x} x={x} indice={i} />
      ))}

      {/* "splits fantasmas": como seria a fachada com split convencional (aparecem e somem no beat 4) */}
      <group ref={fantasmaGrupo} visible={false}>
        {salas.map((s, i) => (
          <mesh key={s.id} position={[salaX(s.col) + 0.55, s.andar * ALT + 0.45, PROF / 2 + 0.28]}>
            <boxGeometry args={[0.55, 0.38, 0.28]} />
            <meshBasicMaterial ref={(m) => { fantasmas.current[i] = m; }} color="#ff7a6b" transparent opacity={0} toneMapped={false} />
          </mesh>
        ))}
      </group>

      {/* anexo (escalabilidade): novas salas acendem ao lado, sem mexer na fachada */}
      <group ref={anexoGrupo} visible={false}>
        {Array.from({ length: ANEXO_ANDARES + 1 }, (_, i) => (
          <mesh key={i} position={[ANEXO_X, i * ALT, 0]}>
            <boxGeometry args={[ANEXO_L, 0.06, PROF]} />
            <meshBasicMaterial ref={(m) => { anexoMats.current[i] = m; if (m) m.userData.max = 0.55; }} color="#7fd4ff" transparent opacity={0} depthWrite={false} />
            <Edges color="#7fd4ff" threshold={15} />
          </mesh>
        ))}
        {Array.from({ length: ANEXO_ANDARES }, (_, a) => (
          <mesh key={a} position={[ANEXO_X, a * ALT + 0.07, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[ANEXO_L - 0.15, PROF - 0.15]} />
            <meshBasicMaterial ref={(m) => { anexoMats.current[ANEXO_ANDARES + 1 + a] = m; if (m) m.userData.max = 0.4; }} color={new THREE.Color(0.5, 0.82, 1)} transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} />
          </mesh>
        ))}
        <group ref={unidade4} position={[ANEXO_X, ANEXO_ANDARES * ALT + 0.4, 0]}>
          <RoundedBox args={[1.0, 0.7, 0.85]} radius={0.05} smoothness={4}>
            <meshPhysicalMaterial color="#e9f0fb" roughness={0.35} metalness={0.25} clearcoat={0.6} />
          </RoundedBox>
        </group>
      </group>
    </group>
  );
}
