import React from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { sfxButtonClick, sfxButtonHover } from '../sound';
import type { SkinId } from '../types';
import { PlayerAvatar } from './PlayerAvatar';

interface TitleMenuProps {
  skinId: SkinId;
  totalStars: number;
  unlockedLevel: number;
  muted: boolean;
  onPlay: () => void;
  onOpenMap: () => void;
  onOpenHowToPlay: () => void;
  onOpenSettings: () => void;
  onToggleMute: () => void;
}

export const TitleMenu: React.FC<TitleMenuProps> = ({
  skinId,
  totalStars,
  unlockedLevel,
  muted,
  onPlay,
  onOpenMap,
  onOpenHowToPlay,
  onOpenSettings,
  onToggleMute,
}) => {
  return (
    <div className="cq-safe-top cq-safe-bottom cq-safe-x pointer-events-none fixed inset-0 z-20 flex flex-col items-center justify-center gap-4 overflow-y-auto py-3 md:justify-between md:overflow-visible md:py-9">
      {/* Bright cream mute toggle top-right */}
      <button
        type="button"
        onClick={onToggleMute}
        aria-label={muted ? 'Unmute audio' : 'Mute audio'}
        className="cq-hud-card pointer-events-auto fixed flex h-11 w-11 items-center justify-center rounded-xl transition hover:-translate-y-0.5 hover:bg-[#ffefd1]"
        style={{
          top: 'max(14px, env(safe-area-inset-top))',
          right: 'max(14px, env(safe-area-inset-right))',
        }}
      >
        {muted ? <VolumeX className="h-5 w-5 text-[#593b29]" /> : <Volume2 className="h-5 w-5 text-[#593b29]" />}
      </button>

      {/* Big crisp pixel logo + real girl portrait top-center */}
      <div className="flex flex-col items-center text-center animate-cq-bounce md:mt-2">
        <PlayerAvatar skinId={skinId} className="mb-1.5 h-[68px] w-[68px] sm:mb-3 sm:h-24 sm:w-24" />
        <span
          className="rounded-lg border-2 border-[#593b29] bg-[#fffbf2] px-3 py-0.5 text-[14px] font-bold tracking-[0.22em] text-[#593b29] shadow-[0_2px_0_rgba(89,59,41,0.3)] md:text-sm"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          SEMHECTIC
        </span>
        <h1
          className="cq-logo-glow mt-1.5 text-2xl font-bold leading-tight tracking-[0.05em] sm:mt-2 sm:text-5xl lg:text-6xl"
          style={{ fontFamily: 'var(--font-pixel)' }}
        >
          CAMPUS QUEST
        </h1>
        <p
          className="cq-hud-card mt-1.5 max-w-[90vw] truncate rounded-xl px-4 py-0.5 text-[14px] font-bold tracking-wide text-[#3c281c] sm:mt-3 sm:py-1 md:text-sm"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Level {unlockedLevel}/50 · {totalStars} ★
        </p>
      </div>

      {/* Stacked tactile cream & amber buttons (min 56px tall on mobile!) */}
      <nav className="pointer-events-auto flex w-[calc(100%-24px)] max-w-[360px] shrink-0 flex-col gap-2.5 animate-cq-slide-up md:mb-6 md:max-w-[270px] md:gap-2.5">
        <button
          type="button"
          onMouseEnter={sfxButtonHover}
          onClick={() => {
            sfxButtonClick();
            onPlay();
          }}
          className="cq-btn-primary min-h-[56px] w-full rounded-xl py-3 text-base font-bold tracking-[0.18em] md:min-h-0"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          PLAY
        </button>
        <button
          type="button"
          onMouseEnter={sfxButtonHover}
          onClick={() => {
            sfxButtonClick();
            onOpenMap();
          }}
          className="cq-btn-ghost min-h-[56px] w-full rounded-xl py-2.5 text-[15px] font-bold tracking-[0.14em] md:min-h-0 md:text-sm"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          LEVELS &amp; OUTFITS
        </button>
        <button
          type="button"
          onMouseEnter={sfxButtonHover}
          onClick={() => {
            sfxButtonClick();
            onOpenHowToPlay();
          }}
          className="cq-btn-ghost min-h-[56px] w-full rounded-xl py-2.5 text-[15px] font-bold tracking-[0.14em] md:min-h-0 md:text-sm"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          HOW TO PLAY
        </button>
        <button
          type="button"
          onMouseEnter={sfxButtonHover}
          onClick={() => {
            sfxButtonClick();
            onOpenSettings();
          }}
          className="cq-btn-ghost min-h-[56px] w-full rounded-xl py-2.5 text-[15px] font-bold tracking-[0.14em] md:min-h-0 md:text-sm"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          SETTINGS
        </button>
      </nav>
    </div>
  );
};
