"use client";

export default function RobloxPointer() {
  return (
    <div className="animate-bob select-none" style={{ fontSize: 0 }}>
      <svg
        width="160"
        height="200"
        viewBox="0 0 160 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Shadow */}
        <ellipse cx="80" cy="192" rx="38" ry="8" fill="rgba(0,0,0,0.35)" />

        {/* Left leg */}
        <rect x="52" y="138" width="24" height="44" rx="4" fill="#CC0000" />
        {/* Left shoe */}
        <rect x="46" y="176" width="30" height="12" rx="5" fill="#111" />

        {/* Right leg */}
        <rect x="84" y="138" width="24" height="44" rx="4" fill="#CC0000" />
        {/* Right shoe */}
        <rect x="82" y="176" width="30" height="12" rx="5" fill="#111" />

        {/* Body */}
        <rect x="44" y="90" width="72" height="54" rx="8" fill="#CC0000" />

        {/* Chef apron patch */}
        <rect x="62" y="96" width="36" height="42" rx="6" fill="#FFF5CC" />

        {/* Left arm — raised pointing right */}
        <rect
          x="14"
          y="72"
          width="22"
          height="50"
          rx="8"
          fill="#CC0000"
          transform="rotate(-50 14 72)"
        />
        {/* Left hand */}
        <circle cx="10" cy="116" r="10" fill="#FFD5A8" />

        {/* Right arm down */}
        <rect x="116" y="94" width="22" height="44" rx="8" fill="#CC0000" />
        {/* Right hand */}
        <circle cx="127" cy="141" r="10" fill="#FFD5A8" />

        {/* Neck */}
        <rect x="70" y="70" width="20" height="24" rx="4" fill="#FFD5A8" />

        {/* Head */}
        <rect x="46" y="22" width="68" height="60" rx="10" fill="#FFD5A8" />

        {/* Chef hat */}
        <rect x="50" y="8" width="60" height="24" rx="6" fill="white" />
        <rect x="58" y="2" width="44" height="20" rx="8" fill="white" />
        <rect x="48" y="28" width="64" height="8" rx="3" fill="#FFD700" />

        {/* Eyes */}
        <rect x="60" y="42" width="14" height="14" rx="3" fill="white" />
        <rect x="86" y="42" width="14" height="14" rx="3" fill="white" />
        <rect x="64" y="45" width="7" height="7" rx="2" fill="#222" />
        <rect x="90" y="45" width="7" height="7" rx="2" fill="#222" />
        {/* Eye shine */}
        <circle cx="67" cy="46" r="2" fill="white" />
        <circle cx="93" cy="46" r="2" fill="white" />

        {/* Smile */}
        <path
          d="M 64 66 Q 80 76 96 66"
          stroke="#333"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />

        {/* Pointing arrow */}
        <g className="animate-bounce-x">
          <path
            d="M 22 100 L 4 100"
            stroke="#FFD700"
            strokeWidth="3"
            strokeDasharray="5 3"
            strokeLinecap="round"
          />
          <polygon points="4,95 4,105 -6,100" fill="#FFD700" />
        </g>
      </svg>
    </div>
  );
}
