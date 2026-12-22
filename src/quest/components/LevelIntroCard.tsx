import React, { useEffect } from 'react';
import { WORLD_PALETTES } from '../levels';
import type { CollectibleItem, WorldId } from '../types';
import { ItemIconSvg } from './PlayerAvatar';

interface LevelIntroCardProps {
  worldId: WorldId;
  levelNumber: number;
  levelTitle: string;
  orderHint: string;
  targetItems: CollectibleItem[];
  storyText: string;
  onStart: () => void;
}

export const LevelIntroCard: React.FC<LevelIntroCardProps> = ({
  worldId,
  levelNumber,
  levelTitle,
  orderHint,
  targetItems,
  storyText,
  onStart,
}) => {
  const palette = WORLD_PALETTES[worldId];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        onStart();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
    };
  }, [onStart]);

  return (
    <div
      onClick={onStart}
      className="cq-safe-top cq-safe-bottom cq-safe-x fixed inset-0 z-40 flex items-center justify-center overflow-y-auto bg-[#3c281c]/35 p-4"
    >
      <div className="cq-panel animate-cq-bounce w-full max-w-[90vw] rounded-2xl p-6 text-center md:max-w-lg md:p-7">
        <span
          className="inline-block rounded-lg border-2 border-[#593b29] px-3 py-0.5 text-[14px] font-bold tracking-[0.14em] text-[#331e12] md:text-xs"
          style={{ backgroundColor: palette.accent, fontFamily: 'var(--font-mono)' }}
        >
          WORLD {worldId} · {palette.name.toUpperCase()}
        </span>

        <h2
          className="mt-3 text-2xl font-bold leading-tight text-[#3c281c] md:text-4xl"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {levelNumber}. {levelTitle}
        </h2>

        <p className="mt-2.5 whitespace-pre-line text-[14px] font-medium italic leading-relaxed text-[#6b4b36] md:text-base">
          {storyText}
        </p>

        {/* Cream notebook checklist preview showing ONLY items to catch */}
        <div className="mt-5 rounded-xl border-2 border-dashed border-[#a6825c] bg-[#f7ebd4] p-4">
          <div
            className="mb-2.5 text-[14px] font-bold tracking-[0.12em] text-[#8a512a] md:text-[11px]"
            style={{ fontFamily: 'var(--font-mono)' }}
          >
            ONLY CATCH: {orderHint}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {targetItems.map((it) => (
              <div
                key={it.id}
                className="flex items-center gap-1.5 rounded-lg border-2 border-[#593b29] bg-[#fffbf2] px-3 py-1.5 text-[14px] font-bold text-[#3c281c] shadow-[0_2px_0_#c9a882] md:text-xs"
              >
                <ItemIconSvg kind={it.kind} className="h-4 w-4 shrink-0" />
                <span style={{ fontFamily: 'var(--font-display)' }}>{it.label}</span>
              </div>
            ))}
          </div>
          <p className="mt-2.5 text-[14px] font-semibold text-[#a84242] md:text-[11px]">
            Memorize this — it hides once you start! Wrong items cost −4s.
          </p>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onStart();
          }}
          className="cq-btn-primary mt-6 min-h-[56px] w-full rounded-xl px-8 py-3 text-base font-bold tracking-[0.18em] md:min-h-0 md:w-auto md:py-2.5 md:text-sm"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          LET&apos;S GO
        </button>
      </div>
    </div>
  );
};
