"use client";

export default function RobloxPeek() {
  return (
    <div className="animate-float select-none" style={{ fontSize: 0 }}>
      <svg
        width="130"
        height="220"
        viewBox="0 0 130 220"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Bowl being held */}
        <ellipse cx="65" cy="170" rx="46" ry="18" fill="#FFD700" opacity="0.9" />
        <path d="M 20 158 Q 65 185 110 158" fill="#FFC200" stroke="#E5A800" strokeWidth="1.5" />
        {/* Steam */}
        <path d="M 50 148 Q 53 138 50 128" stroke="white" strokeWidth="2.5" strokeLinecap="round" opacity="0.5" />
        <path d="M 65 145 Q 68 133 65 121" stroke="white" strokeWidth="2.5" strokeLinecap="round" opacity="0.5" />
        <path d="M 80 148 Q 83 138 80 128" stroke="white" strokeWidth="2.5" strokeLinecap="round" opacity="0.5" />

        {/* Left arm under bowl */}
        <rect x="12" y="140" width="20" height="38" rx="8" fill="#CC0000" />
        {/* Left hand */}
        <circle cx="22" cy="180" r="11" fill="#FFD5A8" />

        {/* Right arm */}
        <rect x="98" y="140" width="20" height="38" rx="8" fill="#CC0000" />
        {/* Right hand */}
        <circle cx="108" cy="180" r="11" fill="#FFD5A8" />

        {/* Body */}
        <rect x="32" y="100" width="66" height="55" rx="8" fill="#CC0000" />
        {/* Apron */}
        <rect x="48" y="106" width="34" height="44" rx="6" fill="#FFF5CC" />
        {/* Apron string */}
        <rect x="30" y="110" width="70" height="6" rx="3" fill="#FFD700" />

        {/* Neck */}
        <rect x="57" y="80" width="16" height="24" rx="4" fill="#FFD5A8" />

        {/* Head */}
        <rect x="32" y="24" width="66" height="62" rx="10" fill="#FFD5A8" />

        {/* Chef hat */}
        <rect x="36" y="10" width="58" height="22" rx="6" fill="white" />
        <rect x="44" y="2" width="42" height="18" rx="8" fill="white" />
        <rect x="34" y="28" width="62" height="8" rx="3" fill="#FFD700" />
        {/* Hat star */}
        <text x="57" y="22" fontSize="12" fill="#FFD700">★</text>

        {/* Eyes */}
        <rect x="44" y="44" width="15" height="15" rx="4" fill="white" />
        <rect x="71" y="44" width="15" height="15" rx="4" fill="white" />
        <rect x="48" y="47" width="7" height="7" rx="2" fill="#222" />
        <rect x="75" y="47" width="7" height="7" rx="2" fill="#222" />
        {/* Eye shine */}
        <circle cx="50" cy="48" r="2" fill="white" />
        <circle cx="77" cy="48" r="2" fill="white" />

        {/* Smile */}
        <path
          d="M 48 69 Q 65 80 82 69"
          stroke="#333"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />

        {/* Blush */}
        <ellipse cx="42" cy="68" rx="8" ry="5" fill="#FF9999" opacity="0.5" />
        <ellipse cx="88" cy="68" rx="8" ry="5" fill="#FF9999" opacity="0.5" />
      </svg>
    </div>
  );
}
