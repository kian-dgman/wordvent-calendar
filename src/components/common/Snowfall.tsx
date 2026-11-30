import React, { useMemo } from 'react';

interface Snowflake {
  id: number;
  left: number; // percentage 0-100
  size: number; // px
  duration: number; // seconds
  delay: number; // seconds
  opacity: number;
}

export const Snowfall: React.FC = () => {
  // Generate a fixed set of snowflakes to prevent re-renders
  const flakes: Snowflake[] = useMemo(() => {
    return Array.from({ length: 30 }).map((_, i) => ({
      id: i,
      left: Math.random() * 100,
      size: Math.random() * 6 + 3,
      duration: Math.random() * 7 + 8,
      delay: Math.random() * 5,
      opacity: Math.random() * 0.7 + 0.3,
    }));
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {flakes.map((flake) => (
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
      ))}
    </div>
  );
};
