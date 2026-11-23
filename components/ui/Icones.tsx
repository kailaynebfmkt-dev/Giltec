/** Ícones de linha com micro-animação própria (CSS em globals.css, prefixo .ic-). */
const base = { viewBox: "0 0 96 96", fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };

const icones: Record<string, React.ReactNode> = {
  /* planta técnica que se desenha */
  projeto: (
    <svg {...base}>
      <rect x="14" y="18" width="68" height="56" rx="3" className="ic-desenha" pathLength={1} />
      <path d="M14 38h68M38 18v56" className="ic-desenha" pathLength={1} style={{ animationDelay: "0.4s" }} />
      <circle cx="60" cy="56" r="9" className="ic-desenha" pathLength={1} style={{ animationDelay: "0.8s" }} />
      <path d="M60 56l8-6" className="ic-desenha" pathLength={1} style={{ animationDelay: "1.1s" }} />
    </svg>
  ),
  /* prédio com fluxo variável */
  vrf: (
    <svg {...base}>
      <rect x="26" y="16" width="44" height="64" rx="2" />
      <path d="M26 36h44M26 56h44M48 36v20" strokeDasharray="4 5" className="ic-fluxo" />
      <rect x="34" y="8" width="28" height="8" rx="2" />
      {[0, 1, 2].map((i) => <circle key={i} cx="48" cy={26 + i * 20} r="2.4" fill="currentColor" className="ic-pisca" style={{ animationDelay: `${i * 0.35}s` }} />)}
    </svg>
  ),
  /* etiqueta de venda com cristal de gelo girando */
  venda: (
    <svg {...base}>
      <path d="M12 50 50 12h34v34L46 84z" />
      <circle cx="68" cy="28" r="4" fill="currentColor" className="ic-pisca" />
      <g className="ic-gira-lento" style={{ transformOrigin: "46px 56px" }}>
        <path d="M46 40v32M30 56h32M35 45l22 22M57 45L35 67" />
      </g>
    </svg>
  ),
  /* split com ventoinha */
  instalacao: (
    <svg {...base}>
      <rect x="10" y="22" width="76" height="26" rx="6" />
      <path d="M18 40h60" />
      <g className="ic-gira" style={{ transformOrigin: "48px 72px" }}>
        <circle cx="48" cy="72" r="14" />
        <path d="M48 58v28M34 72h28M38 62l20 20M58 62L38 82" />
      </g>
    </svg>
  ),
  /* tubo de cobre dobrado */
  tubulacoes: (
    <svg {...base} className="text-[#d99a5b]">
      <path d="M12 70h22a8 8 0 0 0 8-8V34a8 8 0 0 1 8-8h26" strokeWidth="6" opacity=".35" />
      <path d="M12 70h22a8 8 0 0 0 8-8V34a8 8 0 0 1 8-8h26" strokeWidth="2.4" strokeDasharray="5 7" className="ic-fluxo" stroke="#7fd4ff" />
      <circle cx="12" cy="70" r="3" fill="currentColor" /><circle cx="84" cy="26" r="3" fill="currentColor" />
    </svg>
  ),
  /* engrenagem */
  manutencao: (
    <svg {...base}>
      <g className="ic-gira-lento" style={{ transformOrigin: "48px 48px" }}>
        <circle cx="48" cy="48" r="12" />
        <path d="M48 14v10M48 72v10M14 48h10M72 48h10M24 24l7 7M65 65l7 7M72 24l-7 7M31 65l-7 7" />
        <circle cx="48" cy="48" r="26" />
      </g>
    </svg>
  ),
  /* documento com check */
  contratos: (
    <svg {...base}>
      <path d="M24 12h34l14 14v58H24z" />
      <path d="M58 12v14h14" />
      <path d="M34 42h28M34 54h28" />
      <path d="M36 72l8 8 16-18" className="ic-desenha" pathLength={1} style={{ animationDuration: "2.8s" }} />
    </svg>
  ),
  /* máquina de lavar */
  "linha-branca": (
    <svg {...base}>
      <rect x="20" y="10" width="56" height="76" rx="6" />
      <path d="M20 26h56" /><circle cx="32" cy="18" r="2" fill="currentColor" />
      <g className="ic-balanca" style={{ transformOrigin: "48px 54px" }}>
        <circle cx="48" cy="54" r="20" />
        <path d="M36 54c4-8 8 8 12 0s8 8 12 0" />
      </g>
    </svg>
  ),
  /* gota de higienização */
  higienizacao: (
    <svg {...base}>
      <g className="ic-gota">
        <path d="M48 12C36 30 28 40 28 54a20 20 0 0 0 40 0c0-14-8-24-20-42z" />
        <path d="M38 56a10 10 0 0 0 10 10" />
      </g>
      <path d="M72 20v10M67 25h10M20 70v8M16 74h8" className="ic-pisca" />
    </svg>
  ),
};

export default function Icone({ id, className = "" }: { id: string; className?: string }) {
  return <span className={className}>{icones[id] ?? icones.projeto}</span>;
}
