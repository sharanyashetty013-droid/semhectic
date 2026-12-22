import React, { useEffect } from 'react';
import { Star } from 'lucide-react';
import { sfxButtonClick, sfxStarDing } from '../sound';
import type { LevelClearResult, LevelFailResult } from '../types';

interface PauseOverlayProps {
  levelLabel: string;
  onResume: () => void;
  onRestart: () => void;
  onOpenMap: () => void;
  onOpenSettings: () => void;
  onTitle: () => void;
}

export const PauseOverlay: React.FC<PauseOverlayProps> = ({
  levelLabel,
  onResume,
  onRestart,
  onOpenMap,
  onOpenSettings,
  onTitle,
}) => (
  <div className="cq-safe-top cq-safe-bottom cq-safe-x fixed inset-0 z-40 flex items-center justify-center overflow-y-auto bg-[#3c281c]/35 p-4">
    <div className="cq-panel animate-cq-bounce flex w-full max-w-[90vw] flex-col items-center rounded-2xl p-6 text-center md:max-w-xs md:p-7">
      <div
        className="text-[14px] font-bold tracking-[0.16em] text-[#8a512a] md:text-xs"
        style={{ fontFamily: 'var(--font-mono)' }}
      >
        {levelLabel}
      </div>
      <h2
        className="mt-1 text-2xl font-bold tracking-[0.14em] text-[#3c281c]"
        style={{ fontFamily: 'var(--font-display)' }}
      >
        PAUSED
      </h2>
      <div className="mt-6 flex w-full flex-col gap-3">
        <button
          type="button"
          onClick={() => {
            sfxButtonClick();
            onResume();
          }}
          className="cq-btn-primary min-h-[56px] w-full rounded-xl py-2.5 text-base font-bold tracking-[0.14em] md:min-h-0 md:text-sm"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          RESUME
        </button>
        <button
          type="button"
          onClick={() => {
            sfxButtonClick();
            onRestart();
          }}
          className="cq-btn-ghost min-h-[56px] w-full rounded-xl py-2 text-[14px] font-bold tracking-[0.14em] md:min-h-0 md:text-xs"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          RESTART LEVEL
        </button>
        <button
          type="button"
          onClick={() => {
            sfxButtonClick();
            onOpenMap();
          }}
          className="cq-btn-ghost min-h-[56px] w-full rounded-xl py-2 text-[14px] font-bold tracking-[0.14em] md:min-h-0 md:text-xs"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          WORLD MAP
        </button>
        <button
          type="button"
          onClick={() => {
            sfxButtonClick();
            onOpenSettings();
          }}
          className="cq-btn-ghost min-h-[56px] w-full rounded-xl py-2 text-[14px] font-bold tracking-[0.14em] md:min-h-0 md:text-xs"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          SETTINGS
        </button>
        <button
          type="button"
          onClick={() => {
            sfxButtonClick();
            onTitle();
          }}
          className="mt-1 min-h-[44px] text-[14px] font-semibold tracking-[0.12em] text-[#6b4b36] transition hover:text-[#3c281c] md:min-h-0 md:text-xs"
        >
          Title Menu
        </button>
      </div>
    </div>
  </div>
);

interface ClearOverlayProps {
  result: LevelClearResult;
  recap: { recap: string; grade: string } | null;
  onNext: () => void;
  onReplay: () => void;
  onMap: () => void;
}

export const ClearOverlay: React.FC<ClearOverlayProps> = ({
  result,
  recap,
  onNext,
  onReplay,
  onMap,
}) => {
  useEffect(() => {
    const timers: number[] = [];
    for (let i = 0; i < result.starsEarned; i++) {
      timers.push(window.setTimeout(() => sfxStarDing(i), 260 + i * 240));
    }
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [result.starsEarned]);

  return (
    <div className="cq-safe-top cq-safe-bottom cq-safe-x fixed inset-0 z-40 flex items-center justify-center overflow-y-auto bg-[#3c281c]/35 p-4">
      <div className="cq-panel animate-cq-bounce flex w-full max-w-[90vw] flex-col items-center rounded-2xl p-6 text-center md:max-w-md md:p-8">
        <span
          className="rounded-lg border-2 border-[#593b29] bg-[#d9f5e8] px-3 py-0.5 text-[14px] font-bold tracking-[0.14em] text-[#1f6b4b] md:text-xs"
          style={{ fontFamily: 'var(--font-mono)' }}
        >
          {result.worldName.toUpperCase()} · LVL {result.levelNumber}
        </span>
        <h2
          className="animate-cq-slam cq-logo-glow mt-3 text-2xl font-bold tracking-[0.06em] md:text-4xl"
          style={{ fontFamily: 'var(--font-pixel)' }}
        >
          {result.levelNumber === 50 ? 'YOU DID IT!' : 'LEVEL CLEAR'}
        </h2>

        {/* Stars stack vertically on narrow mobile screens (<768px), horizontal on desktop */}
        <div className="mt-5 flex flex-col items-center gap-2 md:mt-6 md:flex-row md:gap-3">
          {[1, 2, 3].map((s) => {
            const earned = s <= result.starsEarned;
            return (
              <Star
                key={s}
                className={`h-10 w-10 md:h-11 md:w-11 ${
                  earned
                    ? 'animate-cq-star fill-[#ffbe3b] text-[#7a4b12]'
                    : 'fill-[#ece0cc] text-[#bca68b]'
                }`}
                style={{ animationDelay: `${220 + s * 200}ms` }}
              />
            );
          })}
        </div>

        <div
          className="mt-4 flex flex-wrap items-center justify-center gap-3 text-[14px] font-bold text-[#6b4b36] md:mt-5 md:text-xs"
          style={{ fontFamily: 'var(--font-mono)' }}
        >
          <span>{result.timeSec.toFixed(1)}s</span>
          <span aria-hidden="true">·</span>
          <span>{result.noDamage ? 'No Damage' : 'Hit Taken'}</span>
          <span aria-hidden="true">·</span>
          <span>{result.underTime ? 'Fast Run' : `Goal ${result.starTime}s`}</span>
        </div>

        {result.worldCompleted && recap && (
          <div className="mt-4 w-full rounded-xl border-2 border-dashed border-[#a6825c] bg-[#f7ebd4] p-4 text-center">
            <div
              className="text-[14px] font-bold tracking-[0.14em] text-[#b35c1e] md:text-xs"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {recap.grade}
            </div>
            <p className="mt-1.5 text-[14px] font-medium italic text-[#3c281c]">{recap.recap}</p>
          </div>
        )}

        <div className="mt-6 flex w-full flex-col gap-3 md:mt-7 md:flex-row md:gap-2.5">
          <button
            type="button"
            onClick={() => {
              sfxButtonClick();
              onNext();
            }}
            className="cq-btn-primary min-h-[56px] w-full flex-1 rounded-xl py-2.5 text-base font-bold tracking-[0.14em] md:min-h-0 md:text-sm"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {result.levelNumber >= 50 ? 'WORLD MAP' : 'NEXT LEVEL'}
          </button>
          <button
            type="button"
            onClick={() => {
              sfxButtonClick();
              onReplay();
            }}
            className="cq-btn-ghost min-h-[56px] w-full rounded-xl px-4 py-2.5 text-[14px] font-bold tracking-[0.14em] md:min-h-0 md:w-auto md:text-xs"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            REPLAY
          </button>
          <button
            type="button"
            onClick={() => {
              sfxButtonClick();
              onMap();
            }}
            className="cq-btn-ghost min-h-[56px] w-full rounded-xl px-4 py-2.5 text-[14px] font-bold tracking-[0.14em] md:min-h-0 md:w-auto md:text-xs"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            MAP
          </button>
        </div>
      </div>
    </div>
  );
};

interface FailOverlayProps {
  result: LevelFailResult;
  seniorTip: string | null;
  onRetry: () => void;
  onMap: () => void;
}

export const FailOverlay: React.FC<FailOverlayProps> = ({
  result,
  seniorTip,
  onRetry,
  onMap,
}) => (
  <div className="cq-safe-top cq-safe-bottom cq-safe-x fixed inset-0 z-40 flex items-center justify-center overflow-y-auto bg-[#6b2424]/28 p-4">
    <div className="cq-panel animate-cq-slide-up flex w-full max-w-[90vw] flex-col items-center rounded-2xl p-6 text-center md:max-w-sm md:p-7">
      <h2
        className="text-xl font-bold tracking-[0.08em] text-[#b83737] md:text-2xl"
        style={{ fontFamily: 'var(--font-display)' }}
      >
        OOPS — {result.reason.toUpperCase()}
      </h2>
      <p className="mt-2 text-[14px] font-medium text-[#6b4b36]">
        No penalty! Shake it off and jump straight back into Level {result.levelNumber}.
      </p>

      {seniorTip && (
        <div className="mt-4 w-full rounded-xl border-2 border-dashed border-[#a6825c] bg-[#f7ebd4] p-3.5 text-left">
          <div
            className="text-[14px] font-bold tracking-[0.14em] text-[#8a512a] md:text-[11px]"
            style={{ fontFamily: 'var(--font-mono)' }}
          >
            SENIOR&apos;S TIP
          </div>
          <p className="mt-1 text-[14px] font-medium italic text-[#3c281c]">&ldquo;{seniorTip}&rdquo;</p>
        </div>
      )}

      <div className="mt-6 flex w-full flex-col gap-3 md:flex-row md:gap-2.5">
        <button
          type="button"
          onClick={() => {
            sfxButtonClick();
            onRetry();
          }}
          className="cq-btn-primary min-h-[56px] w-full flex-1 rounded-xl py-2.5 text-base font-bold tracking-[0.16em] md:min-h-0 md:text-sm"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          TRY AGAIN
        </button>
        <button
          type="button"
          onClick={() => {
            sfxButtonClick();
            onMap();
          }}
          className="cq-btn-ghost min-h-[56px] w-full rounded-xl px-4 py-2.5 text-[14px] font-bold tracking-[0.14em] md:min-h-0 md:w-auto md:text-xs"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          MAP
        </button>
      </div>
    </div>
  </div>
);
