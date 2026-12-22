import React, { useState } from 'react';
import { Eye, Heart, Headphones, Pause, RotateCw, Sparkles, Volume2, VolumeX, Zap } from 'lucide-react';
import type { HudSnapshot, SkinId } from '../types';
import { ItemIconSvg, PlayerAvatar } from './PlayerAvatar';

interface GameHudProps {
  hud: HudSnapshot;
  skinId: SkinId;
  muted: boolean;
  onToggleMute: () => void;
  onPause: () => void;
  onPeek: () => void;
}

export const GameHud: React.FC<GameHudProps> = ({
  hud,
  skinId,
  muted,
  onToggleMute,
  onPause,
  onPeek,
}) => {
  const [hideRotateHint, setHideRotateHint] = useState(false);
  const pct = hud.totalItems > 0 ? Math.min(100, (hud.collected / hud.totalItems) * 100) : 100;
  const timeWarn = hud.timeLeft < 16;

  return (
    <div className="pointer-events-none fixed inset-0 z-20">
      {/* ─── MOBILE HUD (<768px): strictly top & bottom edges, safe areas, max 12% height ─── */}
      <div className="md:hidden">
        {/* Top bar: hearts (left), level name (center), counter + pause (right) */}
        <div className="cq-safe-top cq-safe-x fixed inset-x-0 top-0 flex items-center justify-between gap-2">
          {/* Left: Hearts */}
          <div className="flex shrink-0 items-center gap-1 rounded-xl border-2 border-[#593b29] bg-[#fffbf2]/82 px-2.5 py-1.5 shadow-[0_2px_0_rgba(89,59,41,0.3)]">
            {Array.from({ length: hud.maxHearts }).map((_, idx) => {
              const filled = idx < hud.hearts;
              return (
                <Heart
                  key={idx}
                  className={`h-4 w-4 ${
                    filled ? 'fill-[#f05252] text-[#7a2323]' : 'fill-[#e8dac3] text-[#a38b6d]'
                  }`}
                />
              );
            })}
          </div>

          {/* Center: Level name + timer */}
          <div className="min-w-0 flex-1 rounded-xl border-2 border-[#593b29] bg-[#fffbf2]/82 px-2.5 py-1 text-center shadow-[0_2px_0_rgba(89,59,41,0.3)]">
            <div
              className="truncate text-[14px] font-bold leading-tight text-[#3c281c]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {hud.levelTitle}
            </div>
            <div
              className={`text-[14px] font-bold leading-tight tabular-nums ${
                timeWarn ? 'text-[#d93838]' : 'text-[#8a512a]'
              }`}
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              L{hud.levelNumber} · {Math.ceil(hud.timeLeft)}s
            </div>
          </div>

          {/* Right: Counter + Pause */}
          <div className="pointer-events-auto flex shrink-0 items-center gap-2">
            <div
              className="rounded-xl border-2 border-[#593b29] bg-[#fffbf2]/82 px-2.5 py-1.5 text-[14px] font-bold leading-none text-[#3c281c] tabular-nums shadow-[0_2px_0_rgba(89,59,41,0.3)]"
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              {hud.collected}/{hud.totalItems}
            </div>
            <button
              type="button"
              onClick={onPause}
              aria-label="Pause"
              className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#593b29] bg-[#fffbf2]/85 text-[#593b29] shadow-[0_2px_0_rgba(89,59,41,0.3)] active:translate-y-0.5"
            >
              <Pause className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Compact secondary row tucked right under top bar (Peek / boosts) */}
        <div className="cq-safe-x fixed inset-x-0 top-[calc(max(12px,env(safe-area-inset-top))+60px)] flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {hud.streak >= 2 && (
              <span className="rounded-lg border-2 border-[#593b29] bg-[#fff0b3]/90 px-2.5 py-0.5 text-[14px] font-bold text-[#6e3b00]">
                x{hud.streak}
              </span>
            )}
            {hud.speedBoostTimer > 0 && (
              <span className="rounded-lg border-2 border-[#593b29] bg-[#ffe4a8]/90 px-2.5 py-0.5 text-[14px] font-bold text-[#593b29]">
                ⚡{Math.ceil(hud.speedBoostTimer)}s
              </span>
            )}
            {hud.quietShieldTimer > 0 && (
              <span className="rounded-lg border-2 border-[#593b29] bg-[#d2f7ee]/90 px-2.5 py-0.5 text-[14px] font-bold text-[#1d5e50]">
                🎧{Math.ceil(hud.quietShieldTimer)}s
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onPeek}
            disabled={hud.peeksLeft <= 0}
            className={`pointer-events-auto flex min-h-[36px] items-center gap-1.5 rounded-lg border-2 border-[#593b29] bg-[#fffbf2]/85 px-2.5 py-1 text-[14px] font-bold text-[#593b29] ${
              hud.peeksLeft > 0 ? '' : 'opacity-40'
            }`}
            style={{ fontFamily: 'var(--font-mono)' }}
          >
            <Eye className="h-4 w-4" />
            {hud.peeksLeft}
          </button>
        </div>

        {/* Soft portrait rotate hint (never blocks or forces!) */}
        {!hideRotateHint && (
          <div className="cq-safe-x cq-safe-bottom pointer-events-auto fixed inset-x-0 bottom-20 flex justify-center landscape:hidden">
            <button
              type="button"
              onClick={() => setHideRotateHint(true)}
              className="flex min-h-[40px] max-w-[90vw] items-center gap-2 rounded-full border border-[#593b29]/45 bg-[#fffbf2]/85 px-3.5 py-1.5 text-[14px] font-semibold text-[#593b29]"
            >
              <RotateCw className="h-4 w-4 shrink-0" />
              <span className="truncate">Rotate for wider view</span>
            </button>
          </div>
        )}

        {/* Thin bottom-edge progress strip */}
        <div className="cq-safe-bottom cq-safe-x fixed inset-x-0 bottom-0 flex justify-center pointer-events-none">
          <div className="h-2.5 w-36 overflow-hidden rounded-full border-2 border-[#593b29] bg-[#fffbf2]/85">
            <div
              className="h-full transition-all duration-300"
              style={{
                width: `${pct}%`,
                background: hud.exitUnlocked ? '#38ba86' : '#f59a3d',
              }}
            />
          </div>
        </div>
      </div>

      {/* ─── DESKTOP HUD (>=768px): UNCHANGED ─── */}
      <div className="hidden md:block">
        <div className="animate-cq-bounce fixed top-4 left-4 flex flex-col gap-2">
          <div className="cq-hud-card flex items-center gap-3 rounded-2xl p-2 pr-4">
            <PlayerAvatar skinId={skinId} className="h-12 w-12 shrink-0" />
            <div className="flex flex-col gap-1.5">
              <div key={`hearts_${hud.heartPopKey}`} className="flex items-center gap-1">
                {Array.from({ length: hud.maxHearts }).map((_, idx) => {
                  const filled = idx < hud.hearts;
                  return (
                    <Heart
                      key={idx}
                      className={`h-4 w-4 transition-all duration-200 ${
                        filled
                          ? 'fill-[#f05252] text-[#7a2323]'
                          : 'fill-[#e8dac3] text-[#a38b6d]'
                      } ${idx === hud.hearts ? 'animate-cq-pop' : ''}`}
                    />
                  );
                })}
              </div>
              <div className="flex items-center gap-2">
                <div className="h-2 w-20 overflow-hidden rounded-full border border-[#593b29] bg-[#efe1c8]">
                  <div
                    className="h-full transition-all duration-100"
                    style={{
                      width: `${hud.dashReady * 100}%`,
                      background: hud.dashReady >= 0.99 ? '#38ba86' : '#f59a3d',
                    }}
                  />
                </div>
                <span
                  className="text-[9px] font-bold tracking-wider text-[#6b4b36]"
                  style={{ fontFamily: 'var(--font-mono)' }}
                >
                  SPACE
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {hud.streak >= 2 && (
              <span
                className="cq-hud-card animate-cq-pop flex items-center gap-1 rounded-lg bg-[#fff0b3] px-2 py-0.5 text-[10px] font-bold text-[#6e3b00]"
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                <Sparkles className="h-3 w-3 text-[#d9851f]" />
                x{hud.streak} STREAK
              </span>
            )}
            {hud.speedBoostTimer > 0 && (
              <span
                className="cq-hud-card flex items-center gap-1 rounded-lg bg-[#ffe4a8] px-2 py-0.5 text-[10px] font-bold text-[#593b29]"
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                <Zap className="h-3 w-3 fill-[#f59a3d] text-[#593b29]" />
                CHAI {Math.ceil(hud.speedBoostTimer)}s
              </span>
            )}
            {hud.quietShieldTimer > 0 && (
              <span
                className="cq-hud-card flex items-center gap-1 rounded-lg bg-[#d2f7ee] px-2 py-0.5 text-[10px] font-bold text-[#1d5e50]"
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                <Headphones className="h-3 w-3 text-[#1d5e50]" />
                QUIET {Math.ceil(hud.quietShieldTimer)}s
              </span>
            )}
          </div>
        </div>

        <div className="animate-cq-bounce fixed inset-x-0 top-4 flex justify-center px-28">
          <div className="cq-hud-card flex flex-col items-center rounded-2xl px-5 py-1.5 text-center">
            <div
              className="flex items-center gap-2 text-[11px] font-bold tracking-[0.14em] text-[#8a512a]"
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              <span>{hud.worldName.toUpperCase()}</span>
              <span aria-hidden="true">·</span>
              <span>LVL {hud.levelNumber}</span>
              <span aria-hidden="true">·</span>
              <span className={timeWarn ? 'text-[#d93838] font-extrabold' : 'text-[#3c281c]'}>
                {Math.ceil(hud.timeLeft)}s
              </span>
            </div>
            <div
              className="max-w-[240px] truncate text-sm font-bold text-[#3c281c]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {hud.levelTitle}
            </div>
          </div>
        </div>

        <div className="pointer-events-auto fixed top-4 right-4 flex items-center gap-2">
          <button
            type="button"
            onClick={onPeek}
            disabled={hud.peeksLeft <= 0}
            aria-label="Peek list for 2 seconds (-3s)"
            title="Peek list (Q) · costs 3s"
            className={`cq-hud-card flex h-10 items-center gap-1.5 rounded-xl px-2.5 text-[11px] font-bold transition ${
              hud.peeksLeft > 0
                ? 'text-[#593b29] hover:-translate-y-0.5 hover:bg-[#ffefd1]'
                : 'opacity-45 cursor-not-allowed text-[#8a7560]'
            }`}
            style={{ fontFamily: 'var(--font-mono)' }}
          >
            <Eye className="h-3.5 w-3.5" />
            <span>PEEK ({hud.peeksLeft})</span>
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            className="cq-hud-card flex h-10 w-10 items-center justify-center rounded-xl text-[#593b29] transition hover:-translate-y-0.5 hover:bg-[#ffefd1]"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={onPause}
            aria-label="Pause"
            className="cq-hud-card flex h-10 w-10 items-center justify-center rounded-xl text-[#593b29] transition hover:-translate-y-0.5 hover:bg-[#ffefd1]"
          >
            <Pause className="h-4 w-4" />
          </button>
        </div>

        <div className="fixed inset-x-0 bottom-5 flex flex-col items-center gap-1.5 px-6">
          <div className="h-3 w-full max-w-xs overflow-hidden rounded-full border-2 border-[#593b29] bg-[#fffbf2] shadow-[0_2px_0_rgba(89,59,41,0.35)]">
            <div
              className="h-full transition-all duration-300"
              style={{
                width: `${pct}%`,
                background: hud.exitUnlocked
                  ? 'linear-gradient(90deg, #38ba86 0%, #6ee3b0 100%)'
                  : 'linear-gradient(90deg, #ffca5f 0%, #f59a3d 100%)',
              }}
            />
          </div>
          <span
            className="cq-hud-card rounded-lg px-3 py-0.5 text-[11px] font-bold tracking-[0.12em] text-[#3c281c]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {hud.nearInteractLabel
              ? hud.nearInteractLabel
              : hud.exitUnlocked
                ? 'DONE · GO TO GATE!'
                : `${hud.collected}/${hud.totalItems}`}
          </span>
        </div>
      </div>

      {/* ─── SHARED TOP-ANCHORED ALERTS (Peek flash, Boss HP, Toast) ─── */}
      {hud.peekTimer > 0 && (
        <div className="cq-safe-x fixed inset-x-0 top-24 flex justify-center">
          <div className="cq-panel animate-cq-bounce w-full max-w-[90vw] rounded-2xl px-4 py-3 text-center md:max-w-md">
            <div
              className="mb-2 text-[14px] font-bold tracking-[0.1em] text-[#8a512a] md:text-[12px] md:tracking-[0.14em]"
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              PEEK · {hud.peekTimer.toFixed(1)}s LEFT
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {hud.checklist.map((item) => (
                <div
                  key={item.id}
                  className={`flex items-center gap-1.5 rounded-lg border-2 border-[#593b29] px-2.5 py-1 text-[14px] font-bold ${
                    item.collected ? 'bg-[#d9f5e8] text-[#1f6b4b] line-through opacity-75' : 'bg-[#fffbf2] text-[#3c281c]'
                  }`}
                >
                  <ItemIconSvg kind={item.kind} className="h-4 w-4 shrink-0" />
                  <span style={{ fontFamily: 'var(--font-display)' }}>{item.label}</span>
                </div>
              ))}
            </div>
            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#efe1c8]">
              <div
                className="h-full bg-[#f59a3d]"
                style={{ width: `${Math.min(100, (hud.peekTimer / 2.2) * 100)}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {hud.isBoss && (
        <div className="cq-safe-x fixed inset-x-0 top-24 flex justify-center">
          <div className="cq-hud-card w-full max-w-sm rounded-xl px-3.5 py-2">
            <div
              className="mb-1 flex items-center justify-between text-[14px] font-bold tracking-[0.08em] text-[#b03344] md:text-[12px] md:tracking-[0.12em]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              <span className="truncate">GIANT EXAM PAPER</span>
              <span className="shrink-0">{hud.bossHp}/{hud.bossMaxHp}</span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full border border-[#593b29] bg-[#f4dfd8]">
              <div
                className="h-full bg-gradient-to-r from-[#f0655b] to-[#ffbe47] transition-all duration-200"
                style={{ width: `${(hud.bossHp / Math.max(1, hud.bossMaxHp)) * 100}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {hud.toast && hud.peekTimer <= 0 && (
        <div className="cq-safe-x fixed inset-x-0 top-24 flex justify-center">
          <div
            className="cq-hud-card animate-cq-fade max-w-[90vw] truncate rounded-xl px-4 py-1.5 text-[14px] font-bold text-[#3c281c] md:text-xs"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {hud.toast}
          </div>
        </div>
      )}

      {hud.inSilentZone && (
        <div className="cq-safe-x fixed inset-x-0 bottom-14 flex justify-center md:bottom-16">
          <span
            className="cq-hud-card rounded-lg px-3 py-1 text-[14px] font-bold tracking-wider text-[#8a512a] md:text-[12px]"
            style={{ fontFamily: 'var(--font-mono)' }}
          >
            {hud.quietShieldTimer > 0
              ? 'HEADPHONES ON!'
              : hud.crouching
                ? 'SNEAKING'
                : (
                  <>
                    <span className="md:hidden">QUIET ZONE</span>
                    <span className="hidden md:inline">HOLD SHIFT TO CROUCH</span>
                  </>
                )}
          </span>
        </div>
      )}
    </div>
  );
};
