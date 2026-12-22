import React, { useState } from 'react';
import { ArrowLeft, Lock, Star, Trophy } from 'lucide-react';
import { ALL_LEVELS, WORLD_PALETTES } from '../levels';
import { sfxButtonClick, sfxButtonHover } from '../sound';
import {
  getTotalStars,
  getWorldStars,
  isWorldComplete,
  SKIN_DEFS,
  TRAIL_DEFS,
} from '../storage';
import type { QuestSave, SkinId, TrailId, WorldId } from '../types';
import { PlayerAvatar } from './PlayerAvatar';

interface WorldMapProps {
  save: QuestSave;
  initialWorld?: WorldId;
  onSelectLevel: (levelNumber: number) => void;
  onSelectSkin: (skin: SkinId) => void;
  onSelectTrail: (trail: TrailId) => void;
  onBack: () => void;
}

const NODE_POSITIONS: Array<{ id: WorldId; x: number; y: number }> = [
  { id: 1, x: 10, y: 66 },
  { id: 2, x: 30, y: 36 },
  { id: 3, x: 50, y: 64 },
  { id: 4, x: 70, y: 32 },
  { id: 5, x: 90, y: 54 },
];

export const WorldMap: React.FC<WorldMapProps> = ({
  save,
  initialWorld = 1,
  onSelectLevel,
  onSelectSkin,
  onSelectTrail,
  onBack,
}) => {
  const [tab, setTab] = useState<'map' | 'journey'>('map');
  const [selectedWorld, setSelectedWorld] = useState<WorldId>(initialWorld);
  const totalStars = getTotalStars(save);
  const worldLevels = ALL_LEVELS.filter((l) => l.worldId === selectedWorld);
  const palette = WORLD_PALETTES[selectedWorld];

  const worldsDone = ([1, 2, 3, 4, 5] as WorldId[]).filter((w) => isWorldComplete(save, w)).length;
  const completedLevels = Object.values(save.levels).filter((r) => r.stars >= 1).length;

  return (
    <div
      className="fixed inset-0 z-30 flex flex-col overflow-hidden text-[#3c281c]"
      style={{
        background: 'linear-gradient(180deg, #d7f0ff 0%, #fef4dd 52%, #e4f0d0 100%)',
      }}
    >
      {/* Safe-area Header: cleanly wraps into 2 uncramped rows on narrow phones */}
      <header className="cq-safe-top cq-safe-x flex shrink-0 flex-col gap-2.5 border-b-[2.5px] border-[#593b29] bg-[#fffbf2] pb-3 shadow-[0_3px_0_#d8be98] md:flex-row md:items-center md:justify-between md:px-8 md:py-3">
        <div className="flex items-center justify-between gap-2 md:contents">
          <button
            type="button"
            onClick={() => {
              sfxButtonClick();
              onBack();
            }}
            className="cq-btn-ghost flex min-h-[44px] items-center gap-2 rounded-lg px-3 py-1.5 text-[14px] font-bold whitespace-nowrap shrink-0 md:min-h-0 md:text-sm"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            <ArrowLeft className="h-4 w-4" />
            Menu
          </button>

          <div className="cq-hud-card flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[14px] font-bold text-[#3c281c] tabular-nums whitespace-nowrap shrink-0 md:order-3 md:py-1 md:text-sm">
            <Star className="h-4 w-4 fill-[#ffbe3b] text-[#7a4b12]" />
            {totalStars} / 150
          </div>
        </div>

        <div className="grid w-full grid-cols-2 gap-2 rounded-xl border-2 border-[#593b29] bg-[#f4e5c8] p-1 md:order-2 md:flex md:w-auto md:gap-1">
          <button
            type="button"
            onClick={() => {
              sfxButtonClick();
              setTab('map');
            }}
            className={`min-h-[44px] rounded-lg px-3 py-1.5 text-[14px] font-bold tracking-[0.08em] transition whitespace-nowrap md:min-h-0 md:px-4 md:text-xs md:tracking-[0.14em] ${
              tab === 'map'
                ? 'bg-[#ffca5f] text-[#331e12] border-2 border-[#593b29]'
                : 'text-[#6b4b36] hover:text-[#3c281c] border-2 border-transparent'
            }`}
            style={{ fontFamily: 'var(--font-display)' }}
          >
            WORLD MAP
          </button>
          <button
            type="button"
            onClick={() => {
              sfxButtonClick();
              setTab('journey');
            }}
            className={`min-h-[44px] rounded-lg px-3 py-1.5 text-[14px] font-bold tracking-[0.08em] transition whitespace-nowrap md:min-h-0 md:px-4 md:text-xs md:tracking-[0.14em] ${
              tab === 'journey'
                ? 'bg-[#ffca5f] text-[#331e12] border-2 border-[#593b29]'
                : 'text-[#6b4b36] hover:text-[#3c281c] border-2 border-transparent'
            }`}
            style={{ fontFamily: 'var(--font-display)' }}
          >
            OUTFITS
          </button>
        </div>
      </header>

      {tab === 'map' ? (
        <div className="cq-safe-x cq-safe-bottom flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto py-5 md:px-10 md:py-6">
          {/* Mobile compact world selector (vertical-friendly, zero squishing at 360px) */}
          <div className="grid grid-cols-5 gap-2 md:hidden">
            {NODE_POSITIONS.map((node) => {
              const wPal = WORLD_PALETTES[node.id];
              const worldFirstLvl = (node.id - 1) * 10 + 1;
              const unlocked = save.unlockedLevel >= worldFirstLvl;
              const selected = selectedWorld === node.id;
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => {
                    sfxButtonClick();
                    setSelectedWorld(node.id);
                  }}
                  className={`flex min-h-[60px] flex-col items-center justify-center rounded-xl border-2 px-1 py-1.5 text-center transition ${
                    selected
                      ? 'border-[#593b29] bg-[#ffefc9] shadow-[0_3px_0_#593b29]'
                      : 'border-[#c9a882] bg-[#fffbf2]'
                  }`}
                >
                  <span
                    className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#593b29] text-[14px] font-bold"
                    style={{ backgroundColor: unlocked ? wPal.accent : '#e3d7c3' }}
                  >
                    {unlocked ? node.id : <Lock className="h-4 w-4" />}
                  </span>
                  <span className="mt-1 text-[14px] font-bold leading-none text-[#3c281c]">
                    W{node.id}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Desktop Parchment world map board with dashed SVG path (unchanged!) */}
          <div className="cq-panel relative mx-auto hidden h-52 w-full max-w-4xl shrink-0 rounded-2xl bg-[#fff8e7] md:block">
            <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
              <path
                d="M10 66 Q20 38 30 36 T50 64 T70 32 T90 54"
                fill="none"
                stroke="#d6ba96"
                strokeWidth="1.6"
                strokeDasharray="3 3"
              />
              <path
                d="M10 66 Q20 38 30 36 T50 64 T70 32 T90 54"
                fill="none"
                stroke="#e08b36"
                strokeWidth="1.6"
                className="animate-cq-path"
              />
            </svg>

            {NODE_POSITIONS.map((node) => {
              const wPal = WORLD_PALETTES[node.id];
              const worldFirstLvl = (node.id - 1) * 10 + 1;
              const unlocked = save.unlockedLevel >= worldFirstLvl;
              const selected = selectedWorld === node.id;
              const stars = getWorldStars(save, node.id);

              return (
                <button
                  key={node.id}
                  type="button"
                  onMouseEnter={sfxButtonHover}
                  onClick={() => {
                    sfxButtonClick();
                    setSelectedWorld(node.id);
                  }}
                  style={{ left: `${node.x}%`, top: `${node.y}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group"
                >
                  <span
                    className={`flex h-14 w-14 items-center justify-center rounded-full border-[3px] border-[#593b29] text-sm font-bold transition ${
                      selected
                        ? 'scale-110 shadow-[0_5px_0_#593b29]'
                        : unlocked
                          ? 'shadow-[0_3px_0_#8c6c4d] group-hover:scale-105'
                          : 'opacity-55'
                    }`}
                    style={{
                      backgroundColor: unlocked ? wPal.accent : '#e3d7c3',
                      color: unlocked ? '#331e12' : '#7a6552',
                      fontFamily: 'var(--font-pixel)',
                    }}
                  >
                    {unlocked ? node.id : <Lock className="h-4 w-4" />}
                  </span>
                  <span
                    className={`mt-2 rounded-md px-1.5 text-xs font-bold tracking-wider whitespace-nowrap ${
                      selected ? 'bg-[#ffefd1] text-[#3c281c] border border-[#593b29]' : 'text-[#593b29]'
                    }`}
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {wPal.name}
                  </span>
                  <span className="text-[10px] font-bold text-[#8a512a] tabular-nums" style={{ fontFamily: 'var(--font-mono)' }}>
                    {stars}/30 ★
                  </span>
                </button>
              );
            })}
          </div>

          {/* Selected World Level Grid */}
          <div className="mx-auto w-full max-w-4xl">
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
              <div className="min-w-0">
                <h2
                  className="text-xl font-bold tracking-wide text-[#3c281c] md:text-2xl"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  World {selectedWorld} · {palette.name}
                </h2>
                <p className="text-[14px] font-medium text-[#6b4b36] md:text-sm">{palette.goalLabel}</p>
              </div>
              <span
                className="rounded-lg border-2 border-[#593b29]/40 bg-[#fffbf2] px-2.5 py-0.5 text-[14px] font-bold text-[#6b4b36] md:text-xs"
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                {(selectedWorld - 1) * 10 + 1}–{selectedWorld * 10}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
              {worldLevels.map((lvl) => {
                const unlocked = lvl.number <= save.unlockedLevel;
                const rec = save.levels[lvl.number];
                const stars = rec?.stars || 0;

                return (
                  <button
                    key={lvl.number}
                    type="button"
                    disabled={!unlocked}
                    onMouseEnter={() => unlocked && sfxButtonHover()}
                    onClick={() => {
                      sfxButtonClick();
                      onSelectLevel(lvl.number);
                    }}
                    className={`flex min-h-[76px] flex-col items-center justify-between rounded-xl border-[2.5px] p-3.5 text-center transition ${
                      unlocked
                        ? 'border-[#593b29] bg-[#fffbf2] shadow-[0_3px_0_#c9a882] hover:-translate-y-0.5 hover:bg-[#ffefd1]'
                        : 'border-[#b8a58d] bg-[#eee3cf] opacity-60 cursor-not-allowed'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between">
                      <span
                        className="text-[14px] font-bold text-[#8a512a] tabular-nums md:text-xs"
                        style={{ fontFamily: 'var(--font-mono)' }}
                      >
                        {lvl.number}
                      </span>
                      {!unlocked && <Lock className="h-4 w-4 text-[#7a6552]" />}
                    </div>

                    <span
                      className="my-1.5 w-full truncate text-[14px] font-bold text-[#3c281c] md:text-xs"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {lvl.title}
                    </span>

                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3].map((s) => (
                        <Star
                          key={s}
                          className={`h-4 w-4 md:h-3.5 md:w-3.5 ${
                            s <= stars
                              ? 'fill-[#ffbe3b] text-[#7a4b12]'
                              : 'fill-[#e8dcc7] text-[#baa68b]'
                          }`}
                        />
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        /* Journey Stats + Unlockable Outfits & Glow Trails */
        <div className="cq-safe-x cq-safe-bottom mx-auto flex min-h-0 w-full max-w-4xl flex-1 flex-col gap-6 overflow-y-auto py-5 md:px-10 md:py-6">
          <div className="cq-panel grid grid-cols-3 gap-3 rounded-2xl p-4 text-center md:p-6">
            <div>
              <div className="flex items-center justify-center gap-1 text-xl font-bold text-[#d9851f] tabular-nums md:text-3xl" style={{ fontFamily: 'var(--font-display)' }}>
                <Trophy className="h-5 w-5 md:h-6 md:w-6" />
                {worldsDone}/5
              </div>
              <p className="mt-1 text-[14px] font-semibold text-[#6b4b36] md:text-[12px]">Worlds</p>
            </div>
            <div>
              <div className="text-xl font-bold text-[#3c281c] tabular-nums md:text-3xl" style={{ fontFamily: 'var(--font-display)' }}>
                {completedLevels}/50
              </div>
              <p className="mt-1 text-[14px] font-semibold text-[#6b4b36] md:text-[12px]">Levels</p>
            </div>
            <div>
              <div className="text-xl font-bold text-[#229163] tabular-nums md:text-3xl" style={{ fontFamily: 'var(--font-display)' }}>
                {totalStars}
              </div>
              <p className="mt-1 text-[14px] font-semibold text-[#6b4b36] md:text-[12px]">Stars</p>
            </div>
          </div>

          <section>
            <h3 className="text-xl font-bold tracking-wide text-[#3c281c] md:text-lg" style={{ fontFamily: 'var(--font-display)' }}>
              Outfits
            </h3>
            <div className="mt-3 grid gap-3 md:grid-cols-3">
              {SKIN_DEFS.map((skin) => {
                const unlocked = totalStars >= skin.starsRequired;
                const active = save.selectedSkin === skin.id;
                return (
                  <button
                    key={skin.id}
                    type="button"
                    disabled={!unlocked}
                    onClick={() => {
                      sfxButtonClick();
                      onSelectSkin(skin.id);
                    }}
                    className={`flex flex-col items-start rounded-xl border-[2.5px] p-4 text-left transition ${
                      active
                        ? 'border-[#593b29] bg-[#ffefc9] shadow-[0_4px_0_#593b29]'
                        : unlocked
                          ? 'border-[#593b29] bg-[#fffbf2] shadow-[0_3px_0_#c9a882] hover:bg-[#ffefd1]'
                          : 'border-[#b8a58d] bg-[#eee3cf] opacity-60 cursor-not-allowed'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between">
                      <PlayerAvatar skinId={skin.id} className="h-14 w-14" />
                      <span
                        className={`rounded-md px-2 py-1 text-[14px] font-bold md:text-[12px] ${
                          active ? 'bg-[#ffca5f] text-[#331e12] border border-[#593b29]' : 'text-[#8a512a]'
                        }`}
                        style={{ fontFamily: 'var(--font-mono)' }}
                      >
                        {active ? 'ON' : unlocked ? 'USE' : `${skin.starsRequired} ★`}
                      </span>
                    </div>
                    <span className="mt-3 text-[15px] font-bold text-[#3c281c]" style={{ fontFamily: 'var(--font-display)' }}>
                      {skin.name}
                    </span>
                    <span className="mt-0.5 text-[14px] text-[#6b4b36] md:text-xs">{skin.desc}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <section>
            <h3 className="text-xl font-bold tracking-wide text-[#3c281c] md:text-lg" style={{ fontFamily: 'var(--font-display)' }}>
              Glow Trails
            </h3>
            <div className="mt-3 grid gap-3 md:grid-cols-3">
              {TRAIL_DEFS.map((tr) => {
                const unlocked = totalStars >= tr.starsRequired;
                const active = save.selectedTrail === tr.id;
                return (
                  <button
                    key={tr.id}
                    type="button"
                    disabled={!unlocked}
                    onClick={() => {
                      sfxButtonClick();
                      onSelectTrail(tr.id);
                    }}
                    className={`flex min-h-[56px] items-center justify-between rounded-xl border-[2.5px] p-4 transition ${
                      active
                        ? 'border-[#593b29] bg-[#ffefc9] shadow-[0_4px_0_#593b29]'
                        : unlocked
                          ? 'border-[#593b29] bg-[#fffbf2] shadow-[0_3px_0_#c9a882] hover:bg-[#ffefd1]'
                          : 'border-[#b8a58d] bg-[#eee3cf] opacity-60 cursor-not-allowed'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className="h-6 w-6 rounded-full border-2 border-[#593b29]"
                        style={{ backgroundColor: tr.glow }}
                      />
                      <span className="text-[15px] font-bold text-[#3c281c]" style={{ fontFamily: 'var(--font-display)' }}>
                        {tr.name}
                      </span>
                    </div>
                    <span className="text-[14px] font-bold text-[#8a512a] md:text-[12px]" style={{ fontFamily: 'var(--font-mono)' }}>
                      {active ? 'ON' : unlocked ? 'USE' : `${tr.starsRequired} ★`}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
