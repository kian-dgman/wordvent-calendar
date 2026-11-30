import React from 'react';

export type DinoType = 'trex-santa' | 'brachio-scarf' | 'triceratops-earmuffs' | 'stego-snow';

interface CuteDinoProps {
  type?: DinoType;
  className?: string;
  size?: number;
}

export const CuteDino: React.FC<CuteDinoProps> = ({
  type = 'trex-santa',
  className = '',
  size = 64,
}) => {
  if (type === 'trex-santa') {
    // Adorable Chibi T-Rex with Santa hat and tiny arms holding candy cane
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`select-none ${className}`}
      >
        {/* Tail */}
        <path d="M25 65 C12 68 8 50 18 45 C24 50 25 58 25 65 Z" fill="#86EFAC" />
        {/* Body */}
        <ellipse cx="44" cy="62" rx="22" ry="18" fill="#86EFAC" />
        <ellipse cx="48" cy="65" rx="14" ry="12" fill="#BBF7D0" />
        {/* Feet */}
        <ellipse cx="36" cy="80" rx="8" ry="5" fill="#4ADE80" />
        <ellipse cx="54" cy="80" rx="8" ry="5" fill="#4ADE80" />
        {/* Head */}
        <rect x="36" y="26" width="36" height="28" rx="14" fill="#86EFAC" />
        <rect x="52" y="36" width="24" height="18" rx="8" fill="#86EFAC" />
        {/* Cheeks */}
        <circle cx="50" cy="46" r="3.5" fill="#FB7185" opacity="0.6" />
        {/* Eye */}
        <circle cx="58" cy="36" r="3.5" fill="#1E293B" />
        <circle cx="59.5" cy="34.5" r="1.2" fill="white" />
        {/* Smile */}
        <path d="M64 45 Q68 49 72 45" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
        {/* Tiny Arm holding Candy Cane */}
        <rect x="52" y="58" width="10" height="5" rx="2.5" fill="#4ADE80" />
        {/* Candy cane */}
        <path d="M60 68 L60 52 C60 48 68 48 68 52" stroke="#EF4444" strokeWidth="3" strokeLinecap="round" />
        <path d="M60 64 L60 62" stroke="white" strokeWidth="3" strokeLinecap="round" />
        <path d="M60 56 L60 54" stroke="white" strokeWidth="3" strokeLinecap="round" />
        {/* Santa Hat */}
        <path d="M38 28 L54 6 L70 28 Z" fill="#EF4444" />
        {/* Hat Pom-pom */}
        <circle cx="54" cy="5" r="4.5" fill="white" />
        {/* Hat Trim */}
        <rect x="34" y="24" width="38" height="7" rx="3.5" fill="white" />
      </svg>
    );
  }

  if (type === 'brachio-scarf') {
    // Cute long-neck Brachiosaurus with colorful striped winter scarf
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`select-none ${className}`}
      >
        {/* Body */}
        <ellipse cx="60" cy="68" rx="24" ry="16" fill="#93C5FD" />
        <ellipse cx="58" cy="70" rx="16" ry="11" fill="#DBEAFE" />
        {/* Tail */}
        <path d="M80 66 C95 65 98 52 92 46 C86 52 83 60 80 66 Z" fill="#93C5FD" />
        {/* Legs */}
        <rect x="46" y="74" width="8" height="14" rx="4" fill="#60A5FA" />
        <rect x="66" y="74" width="8" height="14" rx="4" fill="#60A5FA" />
        {/* Long Neck */}
        <path d="M38 68 C35 48 30 26 26 18 C22 18 20 24 24 64 Z" fill="#93C5FD" />
        {/* Head */}
        <ellipse cx="23" cy="18" rx="11" ry="8" fill="#93C5FD" />
        <ellipse cx="17" cy="20" rx="7" ry="5" fill="#93C5FD" />
        {/* Eye */}
        <circle cx="21" cy="16" r="2.5" fill="#1E293B" />
        <circle cx="22" cy="15" r="0.9" fill="white" />
        {/* Cheeks */}
        <circle cx="20" cy="21" r="2.5" fill="#FB7185" opacity="0.6" />
        {/* Scarf wrapped around neck */}
        <rect x="23" y="42" width="16" height="8" rx="4" fill="#F43F5E" />
        <rect x="27" y="42" width="3" height="8" fill="#FBBF24" />
        <rect x="33" y="42" width="3" height="8" fill="#34D399" />
        {/* Scarf dangling end */}
        <path d="M32 48 L35 62 L29 62 Z" fill="#F43F5E" />
        <path d="M29 61 L35 61" stroke="#FBBF24" strokeWidth="2" />
        {/* Cute snow clump on head */}
        <ellipse cx="24" cy="11" rx="6" ry="3" fill="white" opacity="0.9" />
      </svg>
    );
  }

  if (type === 'triceratops-earmuffs') {
    // Triceratops with fluffy winter earmuffs
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`select-none ${className}`}
      >
        {/* Body */}
        <ellipse cx="58" cy="62" rx="24" ry="16" fill="#FDE047" />
        {/* Feet */}
        <circle cx="44" cy="76" r="6" fill="#EAB308" />
        <circle cx="68" cy="76" r="6" fill="#EAB308" />
        {/* Frill (Shield) */}
        <ellipse cx="36" cy="40" rx="18" ry="18" fill="#FACC15" />
        <circle cx="24" cy="30" r="4" fill="#EAB308" />
        <circle cx="36" cy="22" r="4" fill="#EAB308" />
        <circle cx="48" cy="30" r="4" fill="#EAB308" />
        {/* Head */}
        <circle cx="36" cy="46" rx="12" ry="12" fill="#FDE047" />
        <ellipse cx="26" cy="52" rx="8" ry="6" fill="#FDE047" />
        {/* Horns */}
        <path d="M28 36 L24 24 L32 34 Z" fill="white" />
        <path d="M44 36 L48 24 L40 34 Z" fill="white" />
        <path d="M20 50 L14 46 L20 54 Z" fill="white" />
        {/* Eyes */}
        <circle cx="34" cy="45" r="2.5" fill="#1E293B" />
        <circle cx="35" cy="44" r="0.8" fill="white" />
        {/* Cheeks */}
        <circle cx="30" cy="52" r="2.5" fill="#FB7185" opacity="0.6" />
        {/* Fluffy Earmuffs */}
        <path d="M20 40 Q36 26 52 40" stroke="#EC4899" strokeWidth="3" fill="none" />
        <circle cx="20" cy="42" r="6.5" fill="#F472B6" />
        <circle cx="20" cy="42" r="4.5" fill="white" />
        <circle cx="52" cy="42" r="6.5" fill="#F472B6" />
        <circle cx="52" cy="42" r="4.5" fill="white" />
      </svg>
    );
  }

  // Stegosaurus with snow on back plates
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`select-none ${className}`}
    >
      {/* Back plates with snow */}
      <polygon points="30,42 36,28 42,42" fill="#C084FC" />
      <polygon points="44,38 52,22 60,38" fill="#C084FC" />
      <polygon points="62,42 70,28 78,42" fill="#C084FC" />
      {/* Snow on plates */}
      <ellipse cx="36" cy="28" rx="4" ry="2" fill="white" />
      <ellipse cx="52" cy="22" rx="5" ry="2.5" fill="white" />
      <ellipse cx="70" cy="28" rx="4" ry="2" fill="white" />
      {/* Body */}
      <ellipse cx="50" cy="60" rx="28" ry="17" fill="#E9D5FF" />
      {/* Head */}
      <ellipse cx="22" cy="64" rx="10" ry="7" fill="#E9D5FF" />
      {/* Eye */}
      <circle cx="20" cy="62" r="2" fill="#1E293B" />
      {/* Cheeks */}
      <circle cx="18" cy="66" r="2" fill="#FB7185" opacity="0.6" />
      {/* Legs */}
      <rect x="36" y="70" width="8" height="12" rx="4" fill="#C084FC" />
      <rect x="58" y="70" width="8" height="12" rx="4" fill="#C084FC" />
      {/* Tail spikes */}
      <line x1="76" y1="58" x2="88" y2="52" stroke="#A855F7" strokeWidth="3" strokeLinecap="round" />
      <line x1="76" y1="62" x2="90" y2="62" stroke="#A855F7" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
};
