import React from 'react';

/**
 * Custom editorial geometric board-game artwork per Game Theory game (NYT Games / Brilliant style).
 * Zero generic stock icons — crisp vector diagrams built specifically for each game concept.
 */
export function GameArtwork({ slug, className = 'w-full h-36' }: { slug: string; className?: string }) {
  switch (slug) {
    case 'guess-two-thirds':
      return (
        <svg viewBox="0 0 280 120" className={className} fill="none">
          <rect width="280" height="120" rx="14" fill="#FDECE6" />
          <line x1="28" y1="86" x2="252" y2="86" stroke="#161614" strokeWidth="2.5" strokeLinecap="round" />
          {[36, 76, 116, 156, 196, 236].map((x, i) => (
            <line key={x} x1={x} y1="80" x2={x} y2="92" stroke="#161614" strokeWidth="2" />
          ))}
          <circle cx="156" cy="56" r="14" fill="#E8E2D5" stroke="#161614" strokeWidth="2" />
          <circle cx="116" cy="56" r="16" fill="#D18612" stroke="#161614" strokeWidth="2" />
          <circle cx="84" cy="52" r="20" fill="#D94826" stroke="#161614" strokeWidth="2.5" />
          <text x="84" y="57" textAnchor="middle" fill="#FFF" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono">2/3</text>
          <path d="M148 34 C132 18, 108 18, 96 30" stroke="#161614" strokeWidth="2" strokeDasharray="4 3" />
        </svg>
      );

    case 'canteen-meetup':
      return (
        <svg viewBox="0 0 280 120" className={className} fill="none">
          <rect width="280" height="120" rx="14" fill="#E6EEF9" />
          <line x1="72" y1="36" x2="208" y2="84" stroke="#2447B3" strokeWidth="2" strokeDasharray="5 4" />
          <line x1="72" y1="84" x2="208" y2="36" stroke="#2447B3" strokeWidth="2" strokeDasharray="5 4" />
          <rect x="44" y="20" width="56" height="32" rx="8" fill="#FFF" stroke="#161614" strokeWidth="2" />
          <rect x="180" y="20" width="56" height="32" rx="8" fill="#FFF" stroke="#161614" strokeWidth="2" />
          <rect x="44" y="68" width="56" height="32" rx="8" fill="#FFF" stroke="#161614" strokeWidth="2" />
          <rect x="180" y="68" width="56" height="32" rx="8" fill="#FFF" stroke="#161614" strokeWidth="2" />
          <circle cx="140" cy="60" r="22" fill="#2447B3" stroke="#161614" strokeWidth="2.5" />
          <circle cx="140" cy="60" r="7" fill="#FFF" />
        </svg>
      );

    case 'penalty-shootout':
      return (
        <svg viewBox="0 0 280 120" className={className} fill="none">
          <rect width="280" height="120" rx="14" fill="#E4F2EC" />
          <rect x="46" y="22" width="188" height="72" rx="6" fill="#FFF" stroke="#161614" strokeWidth="2.5" />
          <line x1="140" y1="22" x2="140" y2="94" stroke="#1D6B4F" strokeWidth="1.5" strokeDasharray="4 4" />
          <path d="M140 106 Q105 70 86 50" stroke="#D94826" strokeWidth="2.5" strokeDasharray="5 4" />
          <path d="M140 106 Q175 70 194 50" stroke="#1D6B4F" strokeWidth="2.5" />
          <circle cx="194" cy="48" r="12" fill="#1D6B4F" stroke="#161614" strokeWidth="2.5" />
          <circle cx="86" cy="48" r="10" fill="#F6F3EC" stroke="#D94826" strokeWidth="2" />
        </svg>
      );

    case 'share-or-steal':
      return (
        <svg viewBox="0 0 280 120" className={className} fill="none">
          <rect width="280" height="120" rx="14" fill="#FBF1DD" />
          <rect x="64" y="20" width="66" height="82" rx="10" transform="rotate(-7 64 20)" fill="#1D6B4F" stroke="#161614" strokeWidth="2.5" />
          <text x="95" y="67" textAnchor="middle" fill="#FFF" fontSize="12" fontWeight="700" fontFamily="DM Sans">SHARE</text>
          <rect x="148" y="18" width="66" height="82" rx="10" transform="rotate(7 148 18)" fill="#D94826" stroke="#161614" strokeWidth="2.5" />
          <text x="179" y="68" textAnchor="middle" fill="#FFF" fontSize="12" fontWeight="700" fontFamily="DM Sans">STEAL</text>
        </svg>
      );

    case 'tit-for-tat-tournament':
      return (
        <svg viewBox="0 0 280 120" className={className} fill="none">
          <rect width="280" height="120" rx="14" fill="#E4F2EC" />
          <rect x="34" y="62" width="38" height="38" rx="6" fill="#FFF" stroke="#161614" strokeWidth="2" />
          <rect x="82" y="44" width="38" height="56" rx="6" fill="#D18612" stroke="#161614" strokeWidth="2" />
          <rect x="130" y="22" width="38" height="78" rx="6" fill="#1D6B4F" stroke="#161614" strokeWidth="2.5" />
          <rect x="178" y="52" width="38" height="48" rx="6" fill="#2447B3" stroke="#161614" strokeWidth="2" />
          <rect x="226" y="72" width="24" height="28" rx="6" fill="#D94826" stroke="#161614" strokeWidth="2" />
        </svg>
      );

    case 'coin-race':
    case 'ultimatum-game':
      return (
        <svg viewBox="0 0 280 120" className={className} fill="none">
          <rect width="280" height="120" rx="14" fill="#FBF1DD" />
          {[0, 1, 2, 3, 4].map((i) => (
            <circle
              key={i}
              cx={62 + i * 39}
              cy={60 + (i % 2 === 0 ? -6 : 6)}
              r="18"
              fill={i === 2 ? '#D94826' : '#F0B429'}
              stroke="#161614"
              strokeWidth="2.5"
            />
          ))}
        </svg>
      );

    case 'price-war':
    case 'sealed-bid-auction':
      return (
        <svg viewBox="0 0 280 120" className={className} fill="none">
          <rect width="280" height="120" rx="14" fill="#E6EEF9" />
          <polyline points="34,34 94,48 154,62 214,82 248,88" stroke="#D94826" strokeWidth="3" fill="none" strokeLinecap="round" />
          <polyline points="34,42 94,40 154,44 214,36 248,32" stroke="#1D6B4F" strokeWidth="3" fill="none" strokeLinecap="round" />
          <circle cx="94" cy="48" r="5" fill="#D94826" stroke="#161614" strokeWidth="1.5" />
          <circle cx="214" cy="36" r="5" fill="#1D6B4F" stroke="#161614" strokeWidth="1.5" />
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 280 120" className={className} fill="none">
          <rect width="280" height="120" rx="14" fill="#FDECE6" />
          {[68, 140, 212].map((cx, i) => (
            <g key={cx}>
              <rect x={cx - 24} y="30" width="48" height="60" rx="10" fill={i === 1 ? '#1D6B4F' : '#FFF'} stroke="#161614" strokeWidth="2.5" />
              <circle cx={cx} cy="52" r="6" fill={i === 1 ? '#FFF' : '#D94826'} />
              <line x1={cx - 10} y1="70" x2={cx + 10} y2="70" stroke={i === 1 ? '#FFF' : '#161614'} strokeWidth="2.5" strokeLinecap="round" />
            </g>
          ))}
        </svg>
      );
  }
}
