import React, { useState } from 'react';
import {
  Calendar,
  Check,
  Coins,
  Copy,
  HelpCircle,
  Map,
  Play,
  ShoppingBag,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { DailyRecord, PlayerSave } from '../types/rumorRun';
import { SKINS, getRankForXpAndStars } from '../data/config';
import { EXACT_ASSETS } from '../game/assetSprites';

interface TitleScreenProps {
  save: PlayerSave;
  todayDaily: DailyRecord | null;
  loadingCase: boolean;
  onPlayNext: () => void;
  onPlayDaily: () => void;
  onHowToPlay: () => void;
  onOpenMap: () => void;
  onOpenLocker: (tab: 'shop' | 'gossip' | 'ranks') => void;
  onToggleMute: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  save,
  todayDaily,
  loadingCase,
  onPlayNext,
  onPlayDaily,
  onHowToPlay,
  onOpenMap,
  onOpenLocker,
  onToggleMute,
}) => {
  const [copiedDaily, setCopiedDaily] = useState(false);

  const rank = getRankForXpAndStars(save.xp, save.totalStars);
  const skin = SKINS.find((s) => s.id === save.equippedSkin) || SKINS[0];

  const handleShareToday = async () => {
    if (!todayDaily?.shareText) return;
    try {
      await navigator.clipboard.writeText(todayDaily.shareText);
      setCopiedDaily(true);
      setTimeout(() => setCopiedDaily(false), 1800);
    } catch {
      setCopiedDaily(false);
    }
  };

  return (
    <div className="fixed inset-0 z-20 flex flex-col justify-between p-4 sm:p-6 pointer-events-none">
      {/* Top Status & Sound Bar */}
      <div className="flex items-start justify-between gap-2 pointer-events-auto">
        <div className="pixel-card-sm px-3 py-1.5 flex items-center gap-3 text-xs font-bold">
          <span style={{ color: rank.color }}>{rank.title}</span>
          <span className="flex items-center gap-1 text-[#b45309]">
            <Coins className="w-3.5 h-3.5" /> {save.coins}
          </span>
          <span className="flex items-center gap-1 text-[#b45309]">
            <Star className="w-3.5 h-3.5 fill-[#fbbf24]" /> {save.totalStars}
          </span>
          {save.dailyStreak > 0 && (
            <span className="hidden sm:inline text-[#15803d]">
              {save.dailyStreak}d streak
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={onToggleMute}
          className="pixel-btn px-3 py-1.5 bg-[#fff5df] text-xs font-bold flex items-center gap-1.5"
          aria-label={save.muted ? 'Turn sound on' : 'Turn sound off'}
        >
          {save.muted ? (
            <>
              <VolumeX className="w-4 h-4 text-[#b91c1c]" />
              <span className="hidden sm:inline text-[#b91c1c]">SOUND OFF</span>
            </>
          ) : (
            <>
              <Volume2 className="w-4 h-4 text-[#15803d]" />
              <span className="hidden sm:inline">SOUND ON</span>
            </>
          )}
        </button>
      </div>

      {/* Left-Aligned Logo + Menu Card so animated campus stays visible on the right */}
      <div className="my-auto sm:ml-4 w-full max-w-sm pointer-events-auto flex flex-col items-center sm:items-start gap-3.5">
        {/* Big Pixel Logo Banner */}
        <div className="text-center sm:text-left select-none">
          <div className="inline-block px-5 py-3 rounded-2xl bg-[#fff4e4]/95 border-[4px] border-[#35203b] shadow-[0_6px_0_rgba(48,24,58,0.65)]">
            <h1 className="font-display text-xl sm:text-3xl text-[#311b36] tracking-tight leading-none drop-shadow-[2px_2px_0_#ffbe3d]">
              SEMHECTIC
            </h1>
            <div className="font-display text-[11px] sm:text-xs text-[#ff2244] mt-2 tracking-widest">
              RUMOR RUN
            </div>
          </div>
        </div>

        {/* Main Card */}
        <div className="pixel-card w-full p-4 sm:p-5 bg-[#fff5df]/94 backdrop-blur-[1px] space-y-3">
          <div className="flex items-center gap-3 pb-1">
            <div className="w-14 h-16 shrink-0 bg-[#f5e1b8] border-2 border-[#2a1d17] flex items-end justify-center p-1 overflow-hidden">
              <img
                src={EXACT_ASSETS.playerGirl}
                alt="Class Rep detective"
                className="h-full w-auto object-contain pixel-art mix-blend-multiply"
                style={{ filter: skin.filter }}
              />
            </div>
            <p className="text-xs sm:text-sm font-bold text-[#3d2c1e] leading-snug text-left">
              A rumor just exploded across campus. Follow the chain and expose who started it!
            </p>
          </div>

          {/* Primary Buttons: Play, Daily Case, How to Play, Sound */}
          <button
            type="button"
            disabled={loadingCase}
            onClick={onPlayNext}
            className="pixel-btn w-full py-3 bg-[#22c55e] text-[#052e16] font-display text-xs sm:text-sm flex items-center justify-center gap-2"
          >
            <Play className="w-4 h-4 fill-current" />
            {loadingCase ? 'LOADING CASE...' : `PLAY (LV ${save.unlockedLevel})`}
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            {todayDaily ? (
              <button
                type="button"
                onClick={handleShareToday}
                className="pixel-btn py-2.5 px-2 bg-[#fef08a] text-[#2a1d17] text-xs font-bold flex items-center justify-center gap-1.5"
              >
                {copiedDaily ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copiedDaily ? 'COPIED!' : 'SHARE DAILY'}</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={loadingCase}
                onClick={onPlayDaily}
                className="pixel-btn py-2.5 px-2 bg-[#ffbe3d] text-[#2a1d17] text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <Calendar className="w-4 h-4" />
                <span>DAILY CASE</span>
              </button>
            )}

            <button
              type="button"
              onClick={onHowToPlay}
              className="pixel-btn py-2.5 px-2 bg-[#e0f2fe] text-[#0c4a6e] text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <HelpCircle className="w-4 h-4" />
              <span>HOW TO PLAY</span>
            </button>
          </div>

          {/* Secondary Campus Links */}
          <div className="grid grid-cols-3 gap-2 pt-1 border-t-2 border-[#2a1d17]/15">
            <button
              type="button"
              onClick={onOpenMap}
              className="pixel-btn py-2 px-1 bg-[#fffdf7] text-[#2a1d17] text-[11px] font-bold flex items-center justify-center gap-1"
            >
              <Map className="w-3.5 h-3.5" /> 100 LV
            </button>
            <button
              type="button"
              onClick={() => onOpenLocker('shop')}
              className="pixel-btn py-2 px-1 bg-[#fffdf7] text-[#2a1d17] text-[11px] font-bold flex items-center justify-center gap-1"
            >
              <ShoppingBag className="w-3.5 h-3.5" /> SHOP
            </button>
            <button
              type="button"
              onClick={() => onOpenLocker('gossip')}
              className="pixel-btn py-2 px-1 bg-[#fffdf7] text-[#2a1d17] text-[11px] font-bold flex items-center justify-center"
            >
              WALL
            </button>
          </div>
        </div>
      </div>

      {/* Tiny Controls Hint */}
      <div className="text-center">
        <span className="inline-block px-3.5 py-1.5 rounded-xl bg-[#35203b]/85 border-2 border-[#ffbe3d]/40 text-[#fff4e4] text-[11px] font-mono">
          WASD Move · Shift Run · Space Slide · E Catch · F Accuse
        </span>
      </div>
    </div>
  );
};
