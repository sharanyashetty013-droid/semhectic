import React, { useEffect, useState } from 'react';
import { loadExactAssets } from '../game/assetSprites';

interface LoadingScreenProps {
  onComplete: () => void;
}

const TIPS = [
  'Rumors travel faster than Wi-Fi.',
  'Never trust a screenshot.',
  'Check the Notice Board before you panic.',
  'One quiet question beats ten loud guesses.',
  'Toppers double-check. Sleepers barely remember.',
  'Trace the chain backwards to the very first ping.',
];

const STARS = [
  { x: '10%', y: '14%', s: 4, d: '0s' },
  { x: '24%', y: '22%', s: 3, d: '0.6s' },
  { x: '78%', y: '16%', s: 4, d: '0.3s' },
  { x: '88%', y: '28%', s: 3, d: '1.1s' },
  { x: '16%', y: '76%', s: 3, d: '0.9s' },
  { x: '82%', y: '74%', s: 4, d: '0.2s' },
  { x: '48%', y: '11%', s: 3, d: '1.4s' },
  { x: '64%', y: '82%', s: 3, d: '0.7s' },
  { x: '34%', y: '84%', s: 4, d: '0.5s' },
  { x: '91%', y: '56%', s: 3, d: '1.2s' },
  { x: '7%', y: '48%', s: 3, d: '0.4s' },
];

/**
 * Calm, atmospheric, slow pixel-art loading screen (~5.4s gentle progression)
 * with soft twinkling stars, glowing campus lantern emblem, and smooth rotating tips.
 */
export const LoadingScreen: React.FC<LoadingScreenProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(2);
  const [tipIndex, setTipIndex] = useState(0);
  const [tipVisible, setTipVisible] = useState(true);
  const [assetsDone, setAssetsDone] = useState(false);

  useEffect(() => {
    let alive = true;
    loadExactAssets().finally(() => {
      if (alive) setAssetsDone(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    const tipTimer = window.setInterval(() => {
      setTipVisible(false);
      window.setTimeout(() => {
        setTipIndex((i) => (i + 1) % TIPS.length);
        setTipVisible(true);
      }, 280);
    }, 2100);
    return () => window.clearInterval(tipTimer);
  }, []);

  useEffect(() => {
    const stepTimer = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) return 100;
        const cap = assetsDone ? 100 : 88;
        return Math.min(cap, prev + (assetsDone ? 3 : 2));
      });
    }, 150);
    return () => window.clearInterval(stepTimer);
  }, [assetsDone]);

  useEffect(() => {
    if (progress >= 100) {
      const doneTimer = window.setTimeout(onComplete, 550);
      return () => window.clearTimeout(doneTimer);
    }
    return undefined;
  }, [progress, onComplete]);

  const blocks = 16;
  const filled = Math.round((progress / 100) * blocks);

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center p-6 text-[#fff5df] overflow-hidden"
      style={{
        background: 'linear-gradient(180deg, #1f1a2c 0%, #2d2236 48%, #3c2b2c 100%)',
      }}
    >
      {/* Subtle twinkling pixel stars */}
      {STARS.map((st, idx) => (
        <div
          key={idx}
          className="absolute bg-[#fef3c7] opacity-70 animate-pulse"
          style={{
            left: st.x,
            top: st.y,
            width: st.s,
            height: st.s,
            animationDelay: st.d,
            animationDuration: '2.4s',
          }}
          aria-hidden="true"
        />
      ))}

      {/* Soft warm horizon halo */}
      <div
        className="absolute w-[34rem] h-[34rem] rounded-full pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(255,190,61,0.16) 0%, rgba(255,190,61,0) 68%)',
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-md space-y-7 text-center">
        {/* Aesthetic bobbing glowing campus lantern / phone emblem */}
        <div className="mx-auto w-16 h-16 bg-[#ffbe3d] border-[4px] border-[#fff5df] shadow-[0_0_28px_rgba(255,190,61,0.45),5px_5px_0_#1a121b] flex items-center justify-center animate-hud-bounce">
          <svg viewBox="0 0 16 16" className="w-9 h-9 pixel-art" aria-hidden="true">
            <rect x="4" y="1" width="8" height="14" fill="#2a1d17" />
            <rect x="5" y="2" width="6" height="10" fill="#fef08a" />
            <rect x="6" y="4" width="4" height="2" fill="#ef4444" />
            <rect x="6" y="7" width="4" height="2" fill="#ef4444" />
            <rect x="7" y="13" width="2" height="1" fill="#fff5df" />
          </svg>
        </div>

        <div>
          <h1 className="font-display text-2xl sm:text-3xl text-[#ffbe3d] tracking-wider drop-shadow-[4px_4px_0_#1a121b]">
            SEMHECTIC
          </h1>
          <div className="font-display text-[11px] sm:text-xs text-[#fce7f3] mt-2.5 tracking-[0.26em] opacity-90">
            RUMOR RUN
          </div>
        </div>

        {/* Calm segmented pixel progress bar */}
        <div className="space-y-2.5">
          <div
            className="mx-auto w-full max-w-xs p-1.5 bg-[#1b1420] border-[3px] border-[#fff5df]/90 shadow-[5px_5px_0_#120d16] grid gap-1"
            style={{ gridTemplateColumns: `repeat(${blocks}, minmax(0, 1fr))` }}
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            {Array.from({ length: blocks }).map((_, idx) => (
              <div
                key={idx}
                className={`h-5 transition-all duration-300 ${
                  idx < filled
                    ? idx >= blocks - 3
                      ? 'bg-[#4ade80]'
                      : 'bg-[#ffbe3d]'
                    : 'bg-[#312639]'
                }`}
              />
            ))}
          </div>
          <div className="font-mono text-xs tracking-widest text-[#fde68a]">
            PREPARING CAMPUS · {progress}%
          </div>
        </div>

        {/* Smooth fading rotating rumor tip */}
        <div className="min-h-[52px] flex items-center justify-center px-5 py-2.5 bg-[#1b1420]/70 border-2 border-[#ffbe3d]/45">
          <p
            className={`text-xs sm:text-sm font-bold text-[#fff5df] transition-opacity duration-300 ${
              tipVisible ? 'opacity-100' : 'opacity-0'
            }`}
          >
            &ldquo;{TIPS[tipIndex]}&rdquo;
          </p>
        </div>
      </div>
    </div>
  );
};
