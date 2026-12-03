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
  /* multi-split: uma unidade externa, duas internas */
  "multi-split": (
    <svg {...base}>
      <rect x="8" y="14" width="36" height="16" rx="4" /><rect x="52" y="14" width="36" height="16" rx="4" />
      <path d="M26 30v14h22v10M70 30v14H48" strokeDasharray="4 5" className="ic-fluxo" />
      <rect x="22" y="54" width="52" height="30" rx="4" />
      <g className="ic-gira" style={{ transformOrigin: "40px 69px" }}>
        <circle cx="40" cy="69" r="9" /><path d="M40 60v18M31 69h18" />
      </g>
      <path d="M58 63h9M58 69h9M58 75h9" />
    </svg>
  ),
  /* cassete de forro, soprando em quatro direções */
  cassete: (
    <svg {...base}>
      <rect x="26" y="26" width="44" height="44" rx="6" /><rect x="38" y="38" width="20" height="20" rx="3" />
      {["M48 20V8", "M48 76v12", "M20 48H8", "M76 48h12"].map((d, i) => (
        <path key={d} d={d} strokeDasharray="3 4" className="ic-fluxo" style={{ animationDelay: `${i * 0.2}s` }} />
      ))}
      <circle cx="48" cy="48" r="2.4" fill="currentColor" className="ic-pisca" />
    </svg>
  ),
  /* piso-teto */
  "piso-teto": (
    <svg {...base}>
      <path d="M8 12h80M8 86h80" />
      <rect x="18" y="52" width="46" height="34" rx="5" />
      <path d="M26 62h30M26 70h30" />
      <circle cx="55" cy="78" r="2.2" fill="currentColor" className="ic-pisca" />
      {["M30 44c4-8 12-10 22-10", "M46 46c6-6 14-8 26-6"].map((d, i) => (
        <path key={d} d={d} strokeDasharray="4 5" className="ic-fluxo" style={{ animationDelay: `${i * 0.3}s` }} />
      ))}
    </svg>
  ),
  /* fachada comercial climatizada */
  comercial: (
    <svg {...base}>
      <path d="M12 36 20 16h56l8 20z" /><path d="M18 36v48h60V36" />
      <rect x="40" y="56" width="16" height="28" /><rect x="25" y="46" width="10" height="14" /><rect x="61" y="46" width="10" height="14" />
      <path d="M8 84h80" />
      <circle cx="48" cy="26" r="3" fill="currentColor" className="ic-pisca" />
    </svg>
  ),
  /* economia de energia: raio */
  economia: (
    <svg {...base}>
      <path d="M54 10 24 54h22l-6 32 32-46H50z" className="ic-desenha" pathLength={1} />
      <path d="M74 66v16M68 76l6 6 6-6" className="ic-pisca" />
    </svg>
  ),
  /* controle individual: termômetro e ajustes */
  controle: (
    <svg {...base}>
      <path d="M26 58V20a8 8 0 0 1 16 0v38a16 16 0 1 1-16 0z" />
      <path d="M34 66V34" strokeWidth="4" className="ic-pisca" />
      <path d="M58 24h26M58 46h26M58 68h26" />
      {[[66, 24], [78, 46], [64, 68]].map(([x, y], i) => (
        <circle key={y} cx={x} cy={y} r="5" fill="currentColor" className="ic-pisca" style={{ animationDelay: `${i * 0.35}s` }} />
      ))}
    </svg>
  ),
  /* menos espaço ocupado */
  espaco: (
    <svg {...base}>
      <rect x="14" y="14" width="68" height="68" rx="5" strokeDasharray="5 6" className="ic-fluxo" />
      <rect x="34" y="34" width="28" height="28" rx="3" />
      <path d="M20 20l9 9M29 21v8h-8M76 20l-9 9M67 21v8h8M20 76l9-9M21 67h8v8M76 76l-9-9M75 67h-8v8" />
    </svg>
  ),
  /* geladeira */
  geladeira: (
    <svg {...base}>
      <rect x="28" y="8" width="40" height="80" rx="6" /><path d="M28 38h40" />
      <path d="M36 20v10M36 48v16" strokeWidth="3.4" />
      <circle cx="58" cy="23" r="2.4" fill="currentColor" className="ic-pisca" />
    </svg>
  ),
  /* freezer horizontal */
  freezer: (
    <svg {...base}>
      <rect x="10" y="34" width="76" height="44" rx="6" /><path d="M10 46h76M40 40h16M20 78v8M76 78v8" />
      <g className="ic-gira-lento" style={{ transformOrigin: "48px 62px" }}>
        <path d="M48 52v20M39 57l18 10M57 57 39 67" />
      </g>
      <path d="M30 14v12M24 20h12M66 18v10M61 23h10" className="ic-pisca" />
    </svg>
  ),
  /* lava e seca */
  "lava-seca": (
    <svg {...base}>
      <rect x="20" y="10" width="56" height="76" rx="6" /><path d="M20 26h56" />
      <circle cx="32" cy="18" r="2" fill="currentColor" /><circle cx="42" cy="18" r="2" fill="currentColor" className="ic-pisca" />
      <circle cx="48" cy="56" r="20" />
      <g className="ic-gira" style={{ transformOrigin: "48px 56px" }}>
        <path d="M48 42a14 14 0 0 1 12 7M48 70a14 14 0 0 1-12-7" />
      </g>
      <path d="M44 62c-3-4 3-6 0-11M53 62c-3-4 3-6 0-11" className="ic-pisca" />
    </svg>
  ),
  /* fogão */
  fogao: (
    <svg {...base}>
      <rect x="18" y="30" width="60" height="56" rx="5" /><path d="M18 46h60" /><rect x="28" y="56" width="40" height="20" rx="3" />
      <circle cx="30" cy="38" r="2.4" fill="currentColor" /><circle cx="48" cy="38" r="2.4" fill="currentColor" /><circle cx="66" cy="38" r="2.4" fill="currentColor" />
      <path d="M32 24c-4-5 4-8 0-14M48 24c-4-5 4-8 0-14M64 24c-4-5 4-8 0-14" className="ic-pisca" />
    </svg>
  ),
  /* micro-ondas */
  microondas: (
    <svg {...base}>
      <rect x="8" y="22" width="80" height="52" rx="6" /><rect x="16" y="30" width="48" height="36" rx="3" />
      <path d="M74 34h6M74 44h6M18 74v6M78 74v6" />
      <circle cx="77" cy="58" r="4" />
      <path d="M28 48c4-8 8 8 12 0s8 8 12 0" className="ic-fluxo" strokeDasharray="5 4" />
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
