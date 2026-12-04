import React from 'react';

const LIGHT_BULBS = [
  { x: 60, y: 18, color: '#ef4444', delay: '0s' },
  { x: 140, y: 26, color: '#fbbf24', delay: '0.5s' },
  { x: 220, y: 20, color: '#22c55e', delay: '1.0s' },
  { x: 300, y: 14, color: '#38bdf8', delay: '1.5s' },
  { x: 380, y: 22, color: '#f43f5e', delay: '0.3s' },
  { x: 460, y: 26, color: '#fbbf24', delay: '0.8s' },
  { x: 540, y: 18, color: '#22c55e', delay: '1.3s' },
  { x: 620, y: 14, color: '#38bdf8', delay: '0.2s' },
  { x: 700, y: 22, color: '#ef4444', delay: '0.9s' },
  { x: 780, y: 26, color: '#fbbf24', delay: '1.4s' },
  { x: 860, y: 18, color: '#22c55e', delay: '0.6s' },
  { x: 940, y: 15, color: '#f43f5e', delay: '1.1s' },
];

export const FestiveBackdrop: React.FC = () => {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
      {/* Warm Cozy Radial Glows */}
      <div className="absolute -top-24 -left-24 w-80 h-80 rounded-full bg-rose-200/45 blur-3xl" />
      <div className="absolute -top-20 right-0 w-72 h-72 rounded-full bg-amber-200/40 blur-3xl" />
      <div className="absolute bottom-0 left-1/4 w-96 h-72 rounded-full bg-emerald-200/40 blur-3xl" />

      {/* Top Twinkling Christmas Fairy Lights Garland */}
      <svg
        viewBox="0 0 1000 56"
        preserveAspectRatio="none"
        className="w-full h-10 sm:h-12 opacity-90"
      >
        <path
          d="M0,6 Q125,34 250,14 T500,18 T750,16 T1000,8"
          fill="none"
          stroke="#166534"
          strokeWidth="2.5"
          strokeLinecap="round"
          opacity="0.55"
        />
        {LIGHT_BULBS.map((bulb, idx) => (
          <g key={idx} className="animate-twinkle" style={{ animationDelay: bulb.delay }}>
            <circle cx={bulb.x} cy={bulb.y + 4} r="10" fill={bulb.color} opacity="0.22" />
            <rect x={bulb.x - 2} y={bulb.y - 4} width="4" height="4" rx="1" fill="#166534" opacity="0.7" />
            <ellipse cx={bulb.x} cy={bulb.y + 4} rx="4.5" ry="6.5" fill={bulb.color} opacity="0.9" />
            <circle cx={bulb.x - 1.2} cy={bulb.y + 2} r="1.2" fill="#ffffff" opacity="0.75" />
          </g>
        ))}
      </svg>

      {/* Bottom Snowy Evergreen Hills & Cute Pine Trees */}
      <svg
        viewBox="0 0 1200 220"
        preserveAspectRatio="xMidYMax slice"
        className="absolute bottom-0 inset-x-0 w-full h-36 sm:h-48 opacity-85"
      >
        {/* Back Snow Hill */}
        <path
          d="M0,150 Q260,95 540,140 T1020,120 T1200,145 L1200,220 L0,220 Z"
          fill="#d1fae5"
          opacity="0.65"
        />

        {/* Cute Pine Trees (Left & Right Clusters) */}
        {[
          { x: 95, y: 138, scale: 0.95 },
          { x: 175, y: 146, scale: 0.72 },
          { x: 1030, y: 142, scale: 0.78 },
          { x: 1110, y: 132, scale: 1.05 },
        ].map((tree, idx) => (
          <g key={idx} transform={`translate(${tree.x}, ${tree.y}) scale(${tree.scale})`}>
            {/* Trunk */}
            <rect x="-5" y="14" width="10" height="16" rx="2" fill="#92400e" opacity="0.75" />
            {/* Foliage layers */}
            <polygon points="0,-46 -24,-10 24,-10" fill="#15803d" opacity="0.75" />
            <polygon points="0,-30 -30,6 30,6" fill="#166534" opacity="0.8" />
            <polygon points="0,-14 -34,20 34,20" fill="#14532d" opacity="0.8" />
            {/* Snow caps */}
            <polygon points="0,-46 -11,-29 11,-29" fill="#ffffff" opacity="0.85" />
            {/* Tiny Gold Star */}
            <circle cx="0" cy="-49" r="4.5" fill="#fbbf24" />
            {/* Tiny Ornaments */}
            <circle cx="-10" cy="-16" r="2.8" fill="#f43f5e" />
            <circle cx="11" cy="-3" r="2.8" fill="#fbbf24" />
            <circle cx="-14" cy="11" r="2.8" fill="#38bdf8" />
            <circle cx="9" cy="12" r="2.8" fill="#f43f5e" />
          </g>
        ))}

        {/* Front Rolling Snowbank */}
        <path
          d="M0,175 Q320,145 640,175 T1200,165 L1200,220 L0,220 Z"
          fill="#ffffff"
          opacity="0.78"
        />
      </svg>
    </div>
  );
};
