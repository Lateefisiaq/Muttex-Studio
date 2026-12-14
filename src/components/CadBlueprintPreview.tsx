import { useId } from 'react';
import type { MeshPreset } from '../data/studioData';

interface CadBlueprintPreviewProps {
  preset: MeshPreset;
  title: string;
}

export function CadBlueprintPreview({ preset, title }: CadBlueprintPreviewProps) {
  const uid = useId().replace(/:/g, '');
  const metalGradId = `metal-${uid}`;

  return (
    <div
      className="relative w-full h-full overflow-hidden bg-[#F3EFE6] cad-subgrid-bg select-none"
      role="img"
      aria-label={`Technical 3D CAD wireframe and orthographic study of ${title}`}
    >
      {/* Warm diffused studio paper light */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 68% 36%, rgba(217, 98, 20, 0.09), transparent 56%), radial-gradient(circle at 25% 78%, rgba(255, 255, 255, 0.6), transparent 50%)',
        }}
      />

      {/* Corner viewport alignment ticks */}
      <div className="absolute top-3 left-3 text-[10px] font-mono text-[#757168] tracking-wider">
        ORTHO / ISO
      </div>
      <div className="absolute top-3 right-3 flex items-center gap-1.5 text-[10px] font-mono text-[#757168]">
        <span className="text-[#D96214]">X</span>
        <span>Y</span>
        <span className="text-[#57554E]">Z</span>
      </div>

      {/* Crisp orthographic architectural CAD drafting vectors */}
      <svg
        viewBox="0 0 400 260"
        className="w-full h-full relative z-10 transition-transform duration-300 group-hover:scale-[1.03]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id={metalGradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
            <stop offset="55%" stopColor="#E6E1D5" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#D3CCC0" stopOpacity="0.95" />
          </linearGradient>
        </defs>

        {/* Ground perspective ellipse */}
        <ellipse cx="200" cy="218" rx="135" ry="18" stroke="#CFC9BC" strokeWidth="1.2" strokeDasharray="4 4" />

        {preset === 'spaceship' && (
          <g>
            <polygon
              points="200,48 292,166 238,184 162,184 108,166"
              fill={`url(#${metalGradId})`}
              stroke="#3F3D38"
              strokeWidth="1.4"
            />
            <polygon points="154,116 74,174 128,176 168,144" fill="#E8E4DA" stroke="#57554E" strokeWidth="1.2" />
            <polygon points="246,116 326,174 272,176 232,144" fill="#E8E4DA" stroke="#57554E" strokeWidth="1.2" />
            <polygon points="200,72 222,126 200,140 178,126" fill="#FFFFFF" stroke="#D96214" strokeWidth="1.5" />
            <line x1="200" y1="48" x2="200" y2="184" stroke="#8C877C" strokeWidth="1" />
            <line x1="168" y1="100" x2="232" y2="100" stroke="#B5AFA2" strokeWidth="1" />
            <line x1="142" y1="138" x2="258" y2="138" stroke="#B5AFA2" strokeWidth="1" />
            <rect x="166" y="184" width="22" height="12" rx="2" fill="#FFFFFF" stroke="#D96214" strokeWidth="1.3" />
            <rect x="212" y="184" width="22" height="12" rx="2" fill="#FFFFFF" stroke="#D96214" strokeWidth="1.3" />
          </g>
        )}

        {preset === 'snowmobile' && (
          <g>
            <rect x="108" y="164" width="128" height="28" rx="14" fill="#E8E4DA" stroke="#3F3D38" strokeWidth="1.4" />
            <circle cx="126" cy="178" r="8" stroke="#D96214" strokeWidth="1.2" />
            <circle cx="172" cy="178" r="8" stroke="#57554E" strokeWidth="1.2" />
            <circle cx="218" cy="178" r="8" stroke="#D96214" strokeWidth="1.2" />
            <polygon
              points="126,154 176,120 264,116 296,150 236,164 134,164"
              fill={`url(#${metalGradId})`}
              stroke="#2D2B28"
              strokeWidth="1.4"
            />
            <polygon points="214,116 236,88 262,108 244,120" fill="#FFFFFF" stroke="#D96214" strokeWidth="1.4" />
            <line x1="210" y1="104" x2="226" y2="118" stroke="#2D2B28" strokeWidth="2" />
            <path d="M254 178 L328 178 Q340 176 344 166" stroke="#2D2B28" strokeWidth="2.4" strokeLinecap="round" />
            <line x1="266" y1="146" x2="288" y2="178" stroke="#D96214" strokeWidth="1.8" />
          </g>
        )}

        {preset === 'dragon' && (
          <g>
            {[0, 1, 2, 3, 4, 5, 6].map((seg) => {
              const cx = 112 + seg * 28;
              const cy = 148 + Math.sin(seg * 0.85) * 24;
              const r = 18 - seg * 1.4;
              return (
                <g key={seg}>
                  <circle cx={cx} cy={cy} r={r} fill="#FFFFFF" stroke={seg % 2 === 0 ? '#3F3D38' : '#D96214'} strokeWidth="1.3" />
                  <polygon
                    points={`${cx},${cy - r - 10} ${cx - 6},${cy - r + 2} ${cx + 6},${cy - r + 2}`}
                    fill="#E8E4DA"
                    stroke="#D96214"
                    strokeWidth="1"
                  />
                </g>
              );
            })}
            <polygon points="84,122 122,110 128,142 96,154 74,140" fill={`url(#${metalGradId})`} stroke="#2D2B28" strokeWidth="1.4" />
            <polyline points="116,112 138,84 126,118" stroke="#D96214" strokeWidth="1.5" />
            <circle cx="98" cy="128" r="2.5" fill="#D96214" />
          </g>
        )}

        {preset === 'helmet' && (
          <g>
            <path
              d="M140 164 C132 104, 158 58, 206 58 C254 58, 276 102, 266 164 L236 188 L168 188 Z"
              fill={`url(#${metalGradId})`}
              stroke="#2D2B28"
              strokeWidth="1.5"
            />
            <polygon
              points="154,114 252,114 242,146 164,146"
              fill="#FFFFFF"
              stroke="#D96214"
              strokeWidth="1.8"
            />
            <line x1="176" y1="164" x2="224" y2="164" stroke="#57554E" strokeWidth="1.5" />
            <line x1="182" y1="172" x2="218" y2="172" stroke="#57554E" strokeWidth="1.5" />
            <line x1="262" y1="112" x2="262" y2="54" stroke="#D96214" strokeWidth="1.8" />
            <circle cx="262" cy="52" r="3" fill="#D96214" />
            <path d="M203 58 L203 188" stroke="#B5AFA2" strokeWidth="1" strokeDasharray="3 3" />
          </g>
        )}

        {preset === 'battleship' && (
          <g>
            <polygon points="84,158 124,132 288,132 324,158 296,184 108,184" fill={`url(#${metalGradId})`} stroke="#2D2B28" strokeWidth="1.5" />
            <rect x="166" y="96" width="68" height="36" fill="#E8E4DA" stroke="#3F3D38" strokeWidth="1.3" />
            <rect x="184" y="76" width="32" height="20" fill="#FFFFFF" stroke="#D96214" strokeWidth="1.3" />
            <rect x="128" y="118" width="28" height="14" fill="#FFFFFF" stroke="#2D2B28" strokeWidth="1.2" />
            <line x1="128" y1="123" x2="94" y2="115" stroke="#D96214" strokeWidth="2" />
            <line x1="128" y1="128" x2="94" y2="122" stroke="#D96214" strokeWidth="2" />
            <rect x="246" y="118" width="28" height="14" fill="#FFFFFF" stroke="#2D2B28" strokeWidth="1.2" />
            <line x1="274" y1="124" x2="306" y2="116" stroke="#3F3D38" strokeWidth="2" />
          </g>
        )}

        {preset === 'vehicle' && (
          <g>
            <line x1="110" y1="48" x2="290" y2="48" stroke="#D96214" strokeWidth="2" />
            <path
              d="M88 162 L106 132 L162 104 L238 104 L288 130 L316 146 L312 168 L88 168 Z"
              fill={`url(#${metalGradId})`}
              stroke="#2D2B28"
              strokeWidth="1.5"
            />
            <polygon points="164,110 232,110 264,132 146,132" fill="#FFFFFF" stroke="#57554E" strokeWidth="1.2" />
            <circle cx="136" cy="170" r="22" fill="#FAF7F0" stroke="#2D2B28" strokeWidth="1.8" />
            <circle cx="136" cy="170" r="10" stroke="#D96214" strokeWidth="1.4" />
            <circle cx="268" cy="170" r="22" fill="#FAF7F0" stroke="#2D2B28" strokeWidth="1.8" />
            <circle cx="268" cy="170" r="10" stroke="#D96214" strokeWidth="1.4" />
          </g>
        )}

        {preset === 'chronograph' && (
          <g>
            <rect x="172" y="42" width="56" height="44" rx="4" fill="#E8E4DA" stroke="#57554E" strokeWidth="1.3" />
            <rect x="172" y="176" width="56" height="44" rx="4" fill="#E8E4DA" stroke="#57554E" strokeWidth="1.3" />
            <circle cx="200" cy="131" r="54" fill={`url(#${metalGradId})`} stroke="#2D2B28" strokeWidth="1.6" />
            <circle cx="200" cy="131" r="42" fill="#FFFFFF" stroke="#D96214" strokeWidth="1.3" />
            <circle cx="182" cy="131" r="10" stroke="#757168" strokeWidth="1" />
            <circle cx="218" cy="131" r="10" stroke="#757168" strokeWidth="1" />
            <circle cx="200" cy="148" r="10" stroke="#757168" strokeWidth="1" />
            <line x1="200" y1="131" x2="200" y2="100" stroke="#2D2B28" strokeWidth="2" strokeLinecap="round" />
            <line x1="200" y1="131" x2="224" y2="122" stroke="#D96214" strokeWidth="1.8" strokeLinecap="round" />
            <rect x="254" y="123" width="10" height="16" rx="2" fill="#E8E4DA" stroke="#2D2B28" strokeWidth="1.2" />
          </g>
        )}

        {preset === 'character' && (
          <g>
            <ellipse cx="200" cy="198" rx="64" ry="12" fill="#E8E4DA" stroke="#D96214" strokeWidth="1.4" />
            <rect x="148" y="182" width="104" height="16" fill="#FFFFFF" stroke="#57554E" strokeWidth="1.2" />
            <polygon points="172,182 182,118 218,118 228,182" fill={`url(#${metalGradId})`} stroke="#2D2B28" strokeWidth="1.4" />
            <circle cx="200" cy="90" r="22" fill="#FFFFFF" stroke="#2D2B28" strokeWidth="1.4" />
            <polygon points="182,76 168,54 192,68" fill="#E8E4DA" stroke="#D96214" strokeWidth="1.2" />
            <polygon points="218,76 232,54 208,68" fill="#E8E4DA" stroke="#D96214" strokeWidth="1.2" />
            <line x1="142" y1="176" x2="260" y2="66" stroke="#D96214" strokeWidth="2" />
          </g>
        )}

        {preset === 'weapon' && (
          <g>
            <rect x="124" y="114" width="136" height="32" rx="2" fill={`url(#${metalGradId})`} stroke="#2D2B28" strokeWidth="1.5" />
            <rect x="260" y="120" width="76" height="12" fill="#FFFFFF" stroke="#3F3D38" strokeWidth="1.3" />
            <line x1="336" y1="126" x2="354" y2="126" stroke="#D96214" strokeWidth="2.5" />
            <polygon points="74,118 124,116 124,144 74,154" fill="#E8E4DA" stroke="#3F3D38" strokeWidth="1.3" />
            <rect x="166" y="146" width="38" height="34" rx="2" fill="#FFFFFF" stroke="#D96214" strokeWidth="1.4" />
            <polygon points="134,146 150,146 144,178 128,178" fill="#E8E4DA" stroke="#3F3D38" strokeWidth="1.2" />
            <line x1="274" y1="132" x2="294" y2="178" stroke="#57554E" strokeWidth="1.8" />
            <line x1="274" y1="132" x2="256" y2="178" stroke="#57554E" strokeWidth="1.8" />
            <rect x="164" y="102" width="48" height="12" rx="1" fill="#FFFFFF" stroke="#D96214" strokeWidth="1.2" />
          </g>
        )}
      </svg>
    </div>
  );
}
