import React, { useEffect, useState } from 'react';
import { SkipForward, Smartphone } from 'lucide-react';
import { sfxPhonePing, sfxTitleSlam } from '../game/sound';

interface IntroSequenceProps {
  rumorTitle: string;
  rumorText: string;
  onFinish: () => void;
}

/**
 * 5-second skippable cinematic intro over the live Golden Hour campus:
 * 0.0–1.7s: Phone ping with hot-red alert
 * 1.7–3.2s: Rippling red shockwave across campus
 * 3.2–5.0s: Bold title slam: "Someone started this. Find them."
 */
export const IntroSequence: React.FC<IntroSequenceProps> = ({
  rumorTitle,
  rumorText,
  onFinish,
}) => {
  const [phase, setPhase] = useState<'ping' | 'wave' | 'slam'>('ping');
  const [elapsedMs, setElapsedMs] = useState(0);

  useEffect(() => {
    sfxPhonePing();
    const start = performance.now();

    const tick = window.setInterval(() => {
      const ms = performance.now() - start;
      setElapsedMs(ms);
      if (ms >= 5000) {
        window.clearInterval(tick);
        onFinish();
      } else if (ms >= 3150) {
        setPhase((prev) => {
          if (prev !== 'slam') sfxTitleSlam();
          return 'slam';
        });
      } else if (ms >= 1600) {
        setPhase((prev) => {
          if (prev !== 'wave') sfxPhonePing();
          return 'wave';
        });
      }
    }, 50);

    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter' || e.code === 'Escape') {
        e.preventDefault();
        window.clearInterval(tick);
        onFinish();
      }
    };
    window.addEventListener('keydown', onKey);

    return () => {
      window.clearInterval(tick);
      window.removeEventListener('keydown', onKey);
    };
  }, [onFinish]);

  const progressPct = Math.min(100, (elapsedMs / 5000) * 100);

  return (
    <div
      className="fixed inset-0 z-40 flex flex-col items-center justify-center overflow-hidden cursor-pointer"
      style={{
        background: 'radial-gradient(circle at center, rgba(53,24,58,0.28) 0%, rgba(30,14,38,0.72) 100%)',
      }}
      onClick={onFinish}
      role="dialog"
      aria-label="Case intro animation"
    >
      {/* Rippling hot-red rumor shockwaves across the Golden Hour campus */}
      {(phase === 'wave' || phase === 'slam') && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-44 h-44 rounded-full border-[6px] border-[#ff2244] animate-ping opacity-80" />
          <div
            className="absolute w-80 h-80 rounded-full border-[4px] border-[#fb7185] animate-ping opacity-60"
            style={{ animationDelay: '0.22s' }}
          />
          <div
            className="absolute w-[34rem] h-[34rem] rounded-full bg-[#ff2244]/20 border-[4px] border-[#ff2244]/75 transition-transform duration-700"
            style={{ transform: phase === 'slam' ? 'scale(1.9)' : 'scale(0.85)' }}
          />
        </div>
      )}

      {/* Center story beat */}
      <div className="relative z-10 max-w-lg px-5 text-center space-y-4 pointer-events-none">
        {phase === 'ping' && (
          <div className="animate-modal-pop flex flex-col items-center gap-4">
            <div className="w-20 h-24 rounded-2xl bg-[#35203b] border-[4px] border-[#ffbe3d] shadow-[0_10px_28px_rgba(255,34,68,0.35)] p-2 flex flex-col items-center justify-center gap-1 animate-panic-pulse">
              <Smartphone className="w-8 h-8 text-[#ffbe3d]" />
              <span className="font-display text-[7px] text-[#ff2244]">PING!</span>
            </div>
            <div className="pixel-card px-5 py-3 bg-[#fff4e4]">
              <div className="font-display text-[9px] text-[#ff2244] mb-1">
                GROUP CHAT · NOW
              </div>
              <div className="text-sm sm:text-base font-bold text-[#311b36]">
                &ldquo;{rumorText}&rdquo;
              </div>
            </div>
          </div>
        )}

        {phase === 'wave' && (
          <div className="animate-modal-pop space-y-3">
            <div className="inline-block px-4 py-1.5 rounded-xl bg-[#ff2244] border-[3px] border-[#35203b] font-display text-[10px] text-[#fff4e4] shadow-[0_4px_0_#35203b]">
              SPREADING FAST!
            </div>
            <div className="pixel-card px-5 py-3.5 bg-[#fff1f2] border-[#ff2244]">
              <div className="font-display text-xs sm:text-sm text-[#991b1b]">
                {rumorTitle}
              </div>
            </div>
          </div>
        )}

        {phase === 'slam' && (
          <div className="animate-title-slam space-y-3.5">
            <h2 className="font-display text-xl sm:text-3xl text-[#fff4e4] leading-snug drop-shadow-[0_5px_0_#311b36]">
              Someone started this.
            </h2>
            <div className="inline-block px-6 py-3 rounded-2xl bg-[#ffbe3d] border-[4px] border-[#311b36] shadow-[0_6px_0_#311b36]">
              <span className="font-display text-lg sm:text-2xl text-[#311b36]">
                Find them.
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Bottom progress strip + Skip button */}
      <div className="fixed bottom-5 left-5 right-5 flex items-center justify-between gap-4 z-20">
        <div className="flex-1 max-w-xs h-3 rounded-full bg-[#24122b] border-2 border-[#fff4e4] overflow-hidden p-0.5">
          <div
            className="h-full rounded-full bg-[#ff2244] transition-all duration-75"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onFinish();
          }}
          className="pixel-btn px-4 py-2 bg-[#fff4e4] text-[#311b36] text-xs font-bold flex items-center gap-1.5"
        >
          <span>SKIP</span>
          <SkipForward className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
