/**
 * The certificate's artwork, drawn in the page's own 1123 × 794 coordinates so
 * it scales and prints with the text: brand-gradient frame and edge bar, arcs
 * and a glow in the top-right corner, a seal, a faded dot grid and waves along
 * the bottom. Kept faint where text sits on top of it.
 */
const W = 1123;
const H = 794;
const ORANGE = "#D84315";

/** A rosette: a star with `n` points between two radii. */
function rosette(cx: number, cy: number, outer: number, inner: number, n: number) {
  return Array.from({ length: n * 2 }, (_, i) => {
    const r = i % 2 ? inner : outer;
    const a = (Math.PI * i) / n - Math.PI / 2;
    return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
  }).join(" ");
}

export default function CertificateArt({ year }: { year: string }) {
  const seal = { x: 958, y: 150 };
  const textR = 52;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="pointer-events-none absolute inset-0 h-full w-full"
      aria-hidden
    >
      <defs>
        <linearGradient id="cert-brand" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FF8A50" />
          <stop offset="0.55" stopColor={ORANGE} />
          <stop offset="1" stopColor="#BF360C" />
        </linearGradient>
        <linearGradient id="cert-bar" gradientUnits="userSpaceOnUse" x1="0" y1="22" x2="0" y2={H - 22}>
          <stop offset="0" stopColor="#FFB74D" />
          <stop offset="0.45" stopColor={ORANGE} />
          <stop offset="1" stopColor="#BF360C" />
        </linearGradient>
        <radialGradient id="cert-glow">
          <stop offset="0" stopColor="#FFB74D" stopOpacity="0.32" />
          <stop offset="1" stopColor="#FFB74D" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="cert-wave" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={ORANGE} stopOpacity="0" />
          <stop offset="1" stopColor={ORANGE} stopOpacity="0.14" />
        </linearGradient>
        <pattern id="cert-dots" width="18" height="18" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="3" r="1.6" fill={ORANGE} />
        </pattern>
        <radialGradient id="cert-dots-fade">
          <stop offset="0" stopColor="white" />
          <stop offset="1" stopColor="black" />
        </radialGradient>
        <mask id="cert-dots-mask">
          <rect x="740" y="290" width="360" height="300" fill="url(#cert-dots-fade)" />
        </mask>
        <path
          id="cert-seal-path"
          d={`M ${seal.x - textR},${seal.y} a ${textR},${textR} 0 1,1 ${textR * 2},0 a ${textR},${textR} 0 1,1 ${-textR * 2},0`}
        />
      </defs>

      {/* Soft light in two corners */}
      <circle cx="1030" cy="90" r="340" fill="url(#cert-glow)" />
      <circle cx="0" cy={H} r="260" fill="url(#cert-glow)" opacity="0.6" />

      {/* Arcs radiating from the top-right corner */}
      {[190, 240, 290, 340, 390, 440].map((r, i) => (
        <circle
          key={r}
          cx={W}
          cy="0"
          r={r}
          fill="none"
          stroke={ORANGE}
          strokeOpacity={0.2 - i * 0.03}
          strokeWidth={i % 2 ? 1 : 1.6}
          strokeDasharray={i === 2 ? "2 7" : undefined}
        />
      ))}

      {/* Faded dot grid */}
      <rect x="740" y="290" width="360" height="300" fill="url(#cert-dots)" opacity="0.2" mask="url(#cert-dots-mask)" />

      {/* Waves along the bottom */}
      <path d={`M 420 ${H} C 640 700, 860 800, ${W} 640 L ${W} ${H} Z`} fill="url(#cert-wave)" />
      <path d={`M 600 ${H} C 780 730, 960 790, ${W} 700 L ${W} ${H} Z`} fill="url(#cert-wave)" />
      <path
        d={`M 380 ${H - 8} C 620 690, 860 790, ${W} 620`}
        fill="none"
        stroke={ORANGE}
        strokeOpacity="0.22"
        strokeWidth="1.2"
      />

      {/* Frame and edge bar */}
      <rect x="22" y="22" width={W - 44} height={H - 44} rx="6" fill="none" stroke="url(#cert-brand)" strokeWidth="3" />
      <rect x="34" y="34" width={W - 68} height={H - 68} rx="3" fill="none" stroke={ORANGE} strokeOpacity="0.14" strokeWidth="1" />
      <rect x="23.5" y="23.5" width="13" height={H - 47} rx="4.5" fill="url(#cert-bar)" />

      {/* Seal */}
      <g>
        <polygon points={rosette(seal.x, seal.y, 78, 70, 36)} fill="url(#cert-brand)" />
        <circle cx={seal.x} cy={seal.y} r="64" fill="none" stroke="white" strokeOpacity="0.85" strokeWidth="1.5" />
        <circle cx={seal.x} cy={seal.y} r="40" fill="none" stroke="white" strokeOpacity="0.85" strokeWidth="1" />
        <text fill="white" fontSize="10" fontWeight="700" letterSpacing="2.4">
          <textPath href="#cert-seal-path" textLength={2 * Math.PI * textR - 6} lengthAdjust="spacing">
            GROW WITH ALCANCENG • CERTIFIED •
          </textPath>
        </text>
        <circle cx={seal.x} cy={seal.y - 8} r="17" fill="white" />
        <path
          d={`M ${seal.x - 8} ${seal.y - 8} l 5.5 5.5 l 10 -11`}
          fill="none"
          stroke={ORANGE}
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <text x={seal.x} y={seal.y + 26} textAnchor="middle" fill="white" fontSize="13" fontWeight="700" letterSpacing="1.5">
          {year}
        </text>
      </g>
    </svg>
  );
}
