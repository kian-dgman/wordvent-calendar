import React, { useMemo } from 'react';

interface Snowflake {
  id: number;
  left: number; // percentage 0-100
  size: number; // px
  duration: number; // seconds
  delay: number; // seconds
  opacity: number;
  kind: 'dot' | 'flake' | 'star';
}

export const Snowfall: React.FC = () => {
  // Generate a fixed set of snowflakes and sparkles to prevent re-renders
  const flakes: Snowflake[] = useMemo(() => {
    return Array.from({ length: 34 }).map((_, i) => ({
      id: i,
      left: Math.random() * 100,
      size: Math.random() * 6 + 4,
      duration: Math.random() * 7 + 8,
      delay: Math.random() * 5,
      opacity: Math.random() * 0.55 + 0.35,
      kind: i % 7 === 0 ? 'flake' : i % 11 === 0 ? 'star' : 'dot',
    }));
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {flakes.map((flake) =>
        flake.kind === 'dot' ? (
          <div
            key={flake.id}
            className="absolute rounded-full bg-white shadow-xs animate-snow-fall"
            style={{
              left: `${flake.left}%`,
              width: `${flake.size}px`,
              height: `${flake.size}px`,
              opacity: flake.opacity,
              animationDuration: `${flake.duration}s`,
              animationDelay: `${flake.delay}s`,
              animationIterationCount: 'infinite',
              top: '-20px',
            }}
          />
        ) : (
          <div
            key={flake.id}
            className={`absolute animate-snow-fall select-none ${
              flake.kind === 'star' ? 'text-amber-300' : 'text-white'
            }`}
            style={{
              left: `${flake.left}%`,
              fontSize: `${flake.size + 6}px`,
              opacity: flake.opacity,
              animationDuration: `${flake.duration + 2}s`,
              animationDelay: `${flake.delay}s`,
              animationIterationCount: 'infinite',
              top: '-24px',
            }}
          >
            {flake.kind === 'star' ? '✦' : '❄'}
          </div>
        )
      )}
    </div>
  );
};
