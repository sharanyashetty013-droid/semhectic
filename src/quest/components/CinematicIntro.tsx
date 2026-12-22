import React, { useEffect, useRef, useState } from 'react';
import { sfxBassSlam, sfxPhonePing } from '../sound';

interface CinematicIntroProps {
  onTimeUpdate: (t: number) => void;
  onTitleSlam: () => void;
  onComplete: () => void;
}

const WORDS = ['One semester.', 'Five worlds.', 'One student.'];

export const CinematicIntro: React.FC<CinematicIntroProps> = ({
  onTimeUpdate,
  onTitleSlam,
  onComplete,
}) => {
  const [elapsed, setElapsed] = useState(0);
  const pingedRef = useRef(false);
  const slammedRef = useRef(false);
  const finishedRef = useRef(false);

  useEffect(() => {
    const start = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const t = (now - start) / 1000;
      setElapsed(t);
      onTimeUpdate(t);

      if (t >= 0.32 && !pingedRef.current) {
        pingedRef.current = true;
        sfxPhonePing();
      }
      if (t >= 6.0 && !slammedRef.current) {
        slammedRef.current = true;
        sfxBassSlam();
        onTitleSlam();
      }
      if (t >= 8.0 && !finishedRef.current) {
        finishedRef.current = true;
        onComplete();
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter' || e.code === 'Escape') {
        e.preventDefault();
        if (!finishedRef.current) {
          finishedRef.current = true;
          onComplete();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKey);
    };
  }, [onComplete, onTimeUpdate, onTitleSlam]);

  const fadeOut = elapsed > 7.4 ? Math.max(0, 1 - (elapsed - 7.4) / 0.6) : 1;

  return (
    <div
      className="fixed inset-0 z-40 flex flex-col items-center justify-center pointer-events-auto"
      style={{ opacity: fadeOut, transition: 'opacity 180ms linear' }}
      onClick={() => {
        if (!finishedRef.current) {
          finishedRef.current = true;
          onComplete();
        }
      }}
    >
      {/* Warm espresso letterbox bars for cinematic feel (desktop only) */}
      <div className="pointer-events-none fixed inset-x-0 top-0 hidden h-14 bg-[#241712]/90 md:block" />
      <div className="pointer-events-none fixed inset-x-0 bottom-0 hidden h-14 bg-[#241712]/90 md:block" />

      {/* Word-by-word story text */}
      {elapsed >= 1.2 && elapsed < 5.9 && (
        <div className="pointer-events-none flex flex-wrap items-center justify-center gap-x-5 gap-y-2 px-6 text-center">
          {WORDS.map((w, idx) => {
            const show = elapsed >= 1.3 + idx * 1.15;
            return (
              <span
                key={w}
                className={`text-2xl tracking-[0.06em] text-[#fff6e6] transition-all duration-700 sm:text-4xl ${
                  show ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
                }`}
                style={{
                  fontFamily: 'var(--font-display)',
                  textShadow: '0 4px 16px rgba(36,23,18,0.85)',
                }}
              >
                {w}
              </span>
            );
          })}
        </div>
      )}

      {/* Title slam at t = 6.0 */}
      {elapsed >= 6.0 && (
        <div className="pointer-events-none animate-cq-slam text-center px-6">
          <div
            className="cq-logo-glow text-[28px] font-bold tracking-[0.06em] sm:text-6xl sm:tracking-[0.08em]"
            style={{ fontFamily: 'var(--font-pixel)' }}
          >
            CAMPUS QUEST
          </div>
        </div>
      )}

      {/* Quiet skip button */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          if (!finishedRef.current) {
            finishedRef.current = true;
            onComplete();
          }
        }}
        className="fixed right-[max(1rem,env(safe-area-inset-right))] bottom-[max(0.875rem,env(safe-area-inset-bottom))] z-50 min-h-[44px] rounded-xl border-2 border-[#593b29]/40 bg-[#fffbf2]/95 px-4 py-2 text-sm font-bold tracking-[0.12em] text-[#3c281c] transition hover:bg-[#ffefd1] md:right-5 md:bottom-3.5 md:min-h-0 md:rounded-md md:border md:border-[#ffefc8]/40 md:bg-[#fffbf2]/90 md:px-2.5 md:py-1 md:text-[11px] md:tracking-[0.14em]"
        style={{ fontFamily: 'var(--font-mono)' }}
      >
        <span className="md:hidden">SKIP</span>
        <span className="hidden md:inline">SPACE · SKIP</span>
      </button>
    </div>
  );
};
