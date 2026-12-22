import React, { useEffect, useState } from 'react';
import { ensureGirlSpriteLoaded, getGirlPortraitUrl } from '../sprite';

interface LoadingScreenProps {
  onDone: () => void;
}

const TIPS = [
  'Every semester is a new world',
  'Small steps finish big quests',
  'Rest is part of the journey',
  'Catch only what each place needs',
];

const LOGO_PIECES = ['SEM', 'HEC', 'TIC'];

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ onDone }) => {
  const [progress, setProgress] = useState(0);
  const [tipIdx, setTipIdx] = useState(0);
  const [ready, setReady] = useState(false);
  const [girlSrc, setGirlSrc] = useState<string>(() => getGirlPortraitUrl('sweater'));

  useEffect(() => {
    let active = true;
    ensureGirlSpriteLoaded().then(() => {
      if (active) setGirlSrc(getGirlPortraitUrl('sweater'));
    });
    return () => {
      active = false;
    };
  }, []);

  // Slow cinematic ~4.8 second fill
  useEffect(() => {
    const start = performance.now();
    const duration = 4800;
    let raf = 0;

    const step = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 1.45);
      setProgress(eased * 100);
      if (p < 1) {
        raf = requestAnimationFrame(step);
      } else {
        setReady(true);
      }
    };
    raf = requestAnimationFrame(step);

    const tipTimer = window.setInterval(() => {
      setTipIdx((prev) => (prev + 1) % TIPS.length);
    }, 1600);

    return () => {
      cancelAnimationFrame(raf);
      window.clearInterval(tipTimer);
    };
  }, []);

  // Any key proceeds once ready
  useEffect(() => {
    if (!ready) return;
    const handleKey = () => onDone();
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [ready, onDone]);

  return (
    <div
      onClick={() => ready && onDone()}
      className="fixed inset-0 z-50 flex h-[100dvh] flex-col items-center justify-center px-6 text-center cq-safe-top cq-safe-bottom cq-safe-x overflow-hidden"
      style={{
        background: 'linear-gradient(180deg, #9ed5ff 0%, #d8f0ff 42%, #fff1cf 78%, #f6e2b8 100%)',
      }}
    >
      {/* Cute fluffy clouds */}
      <div className="pointer-events-none fixed inset-x-0 top-12 flex justify-between px-10 opacity-75">
        <div className="h-9 w-28 rounded-full bg-white/90 shadow-sm" />
        <div className="h-11 w-36 rounded-full bg-white/85 shadow-sm translate-y-6" />
      </div>

      {/* Bouncing real pixel-art girl hero */}
      <div className="mb-4 flex flex-col items-center">
        <div className="animate-bounce">
          <img
            src={girlSrc}
            alt="Campus Quest student"
            className="h-28 w-auto object-contain drop-shadow-[0_8px_0_rgba(89,59,41,0.18)] sm:h-32"
            style={{ imageRendering: 'pixelated' }}
          />
        </div>
        <div className="h-2.5 w-16 rounded-full bg-[#593b29]/15 -mt-1" />
      </div>

      {/* Assembling logo with crisp espresso drop shadow & shine sweep */}
      <div className="relative overflow-hidden px-4 py-2">
        <div
          className="flex items-center justify-center gap-0.5 text-[28px] font-bold tracking-[0.06em] sm:text-5xl cq-logo-glow"
          style={{ fontFamily: 'var(--font-pixel)' }}
        >
          {LOGO_PIECES.map((piece, idx) => (
            <span
              key={piece}
              className="animate-cq-piece inline-block"
              style={{ animationDelay: `${idx * 240}ms` }}
            >
              {piece}
            </span>
          ))}
        </div>
        <div
          className="mt-2.5 text-lg font-bold tracking-[0.32em] text-[#593b29] animate-cq-piece sm:text-2xl"
          style={{ fontFamily: 'var(--font-display)', animationDelay: '780ms' }}
        >
          CAMPUS QUEST
        </div>
        <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-transparent via-white/55 to-transparent animate-cq-shine" />
      </div>

      {/* Cream-paper pixel progress bar */}
      <div className="mt-9 w-full max-w-md">
        <div className="h-6 w-full rounded-xl border-[3px] border-[#593b29] bg-[#fffbf2] p-1 shadow-[0_4px_0_#c9a882]">
          <div
            className="h-full rounded-md transition-[width] duration-75"
            style={{
              width: `${progress}%`,
              background:
                'repeating-linear-gradient(90deg, #ffca5f 0px, #ffca5f 14px, #f59a3d 14px, #f59a3d 18px)',
            }}
          />
        </div>
        <div
          className="mt-2.5 text-right text-sm font-bold text-[#6b4b36] tabular-nums md:text-xs"
          style={{ fontFamily: 'var(--font-mono)' }}
        >
          {Math.round(progress)}%
        </div>
      </div>

      {/* Rotating warm ink tips */}
      <p
        key={tipIdx}
        className="mt-5 min-h-[1.75rem] max-w-sm text-sm font-medium italic tracking-wide text-[#593b29] animate-cq-fade sm:text-base"
      >
        &ldquo;{TIPS[tipIdx]}&rdquo;
      </p>

      {/* Press any key button once ready */}
      <div className="mt-8 flex min-h-[56px] w-full items-center justify-center md:h-12 md:min-h-0">
        {ready && (
          <button
            type="button"
            onClick={onDone}
            className="cq-btn-primary min-h-[56px] w-[calc(100%-24px)] max-w-[360px] rounded-xl px-7 py-2.5 text-sm font-bold tracking-[0.14em] md:min-h-0 md:w-auto md:max-w-none md:tracking-[0.16em]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            <span className="md:hidden">TAP TO BEGIN</span>
            <span className="hidden md:inline">PRESS ANY KEY TO BEGIN</span>
          </button>
        )}
      </div>
    </div>
  );
};
