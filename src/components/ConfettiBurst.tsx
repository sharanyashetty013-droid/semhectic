import React, { useMemo } from 'react';

interface ConfettiBurstProps {
  active: boolean;
}

const COLORS = ['#25d366', '#fbbf24', '#38bdf8', '#f472b6', '#c084fc', '#fef08a'];

export const ConfettiBurst: React.FC<ConfettiBurstProps> = ({ active }) => {
  const pieces = useMemo(
    () =>
      Array.from({ length: 42 }, (_, i) => ({
        id: i,
        left: `${(i * 2.38 + (i % 5) * 3) % 98}%`,
        size: i % 3 === 0 ? 10 : 7,
        color: COLORS[i % COLORS.length],
        delay: `${(i % 9) * 0.08}s`,
        duration: `${1.8 + (i % 6) * 0.28}s`,
      })),
    [],
  );

  if (!active) return null;

  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden z-50"
      aria-hidden="true"
    >
      {pieces.map((p) => (
        <div
          key={p.id}
          className="absolute -top-4 animate-confetti border border-black/30"
          style={{
            left: p.left,
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
            '--delay': p.delay,
            '--duration': p.duration,
          } as React.CSSProperties}
        />
      ))}
    </div>
  );
};
