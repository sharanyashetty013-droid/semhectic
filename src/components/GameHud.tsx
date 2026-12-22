import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Clock,
  Flame,
  Hand,
  HelpCircle,
  Megaphone,
  Pause,
  Search,
  Smartphone,
  Sparkles,
  Volume2,
  VolumeX,
  Wind,
  X,
  Zap,
} from 'lucide-react';
import type { HudSnapshot, LevelDef, RumorCase } from '../types/rumorRun';
import { formatTime } from '../data/config';

interface GameHudProps {
  hud: HudSnapshot;
  levelDef: LevelDef;
  rumorCase: RumorCase;
  isDaily: boolean;
  muted: boolean;
  confirmAccuseName: string | null;
  onRequestAccuse: (name: string) => void;
  onConfirmAccuse: () => void;
  onCancelAccuse: () => void;
  onToggleMute: () => void;
  onPause: () => void;
  onTalk: () => void;
  onSlide: () => void;
  onMegaphone: () => void;
  onHelper: () => void;
}

export const GameHud: React.FC<GameHudProps> = ({
  hud,
  levelDef,
  rumorCase,
  isDaily,
  muted,
  confirmAccuseName,
  onRequestAccuse,
  onConfirmAccuse,
  onCancelAccuse,
  onToggleMute,
  onPause,
  onTalk,
  onSlide,
  onMegaphone,
  onHelper,
}) => {
  const [notebookOpen, setNotebookOpen] = useState(false);

  const panicHigh = hud.panicPct >= 70;
  const megaReady = hud.megaphoneCd <= 0.05;
  const megaPct = Math.max(0, Math.min(100, (1 - hud.megaphoneCd / Math.max(1, hud.megaphoneMaxCd)) * 100));
  const slideReady = hud.slideCd <= 0.05;
  const slidePct = Math.max(0, Math.min(100, (1 - hud.slideCd / Math.max(0.1, hud.slideMaxCd)) * 100));

  const hasAskedOnce = hud.questionsUsed >= 1;
  const hasFoundProof = hud.checkedSpotsCount >= 1;

  const canCheckSpot = Boolean(hud.nearbySpot && !hud.nearbySpot.checked);
  const canTalkStudent = Boolean(hud.nearbyStudent);
  const talkEnabled = canCheckSpot || (canTalkStudent && hud.questionsLeft > 0);
  const talkLabel = canCheckSpot
    ? `CHECK`
    : canTalkStudent
      ? `CATCH ${hud.nearbyStudent!.name.toUpperCase()}`
      : 'CATCH';

  const chainOrder = useMemo(() => {
    if (hud.chainNotes.length === 0) return [];
    const chronological = [...hud.chainNotes].reverse();
    const list: string[] = [chronological[0].from];
    chronological.forEach((n) => {
      if (list[list.length - 1] === n.from && !list.includes(n.to)) {
        list.push(n.to);
      } else if (!list.includes(n.to)) {
        list.push(n.to);
      }
    });
    return list;
  }, [hud.chainNotes]);

  const dangerInfected = hud.dangerBuildings.filter((b) => b.infected);

  return (
    <div className="fixed inset-0 pointer-events-none z-20 flex flex-col justify-between p-2.5 sm:p-3.5">
      {/* Top Bar — Unified Rounded Golden Hour Pixel System */}
      <div className="flex items-start justify-between gap-2 pr-[112px] sm:pr-[152px]">
        <div className="flex flex-col gap-1.5 min-w-0 max-w-md w-full">
          {/* Big readable icon-led stat strip */}
          <div className="pixel-card-sm px-2.5 py-1.5 flex items-center gap-2 sm:gap-3 flex-wrap tabular-nums">
            <span className="font-display text-[8px] sm:text-[9px] text-[#8a523e] whitespace-nowrap">
              {isDaily ? 'DAILY' : levelDef.isBoss ? 'BOSS' : `LV${levelDef.level}`}
            </span>

            <div className="flex items-center gap-1.5 sm:gap-2 ml-auto text-xs sm:text-sm font-bold">
              <span className="flex items-center gap-1 text-[#b45309]" title="Sources">
                <Search className="w-3.5 h-3.5" />
                {hud.sourcesFound}/{hud.sourcesTotal}
              </span>
              <span
                className={`flex items-center gap-1 ${hud.questionsLeft <= 2 ? 'text-[#ff2244]' : 'text-[#0369a1]'}`}
                title="Questions"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                {hud.questionsLeft}
              </span>
              <span
                className={`flex items-center gap-1 font-display text-[10px] sm:text-[11px] ${
                  hud.timeLeft <= 20 ? 'text-[#ff2244] animate-panic-pulse' : 'text-[#15803d]'
                }`}
                title="Time"
              >
                <Clock className="w-3.5 h-3.5" />
                {formatTime(hud.timeLeft)}
              </span>
            </div>
          </div>

          {/* Panic Meter + Building Danger */}
          <div
            className={`pixel-card-sm px-2.5 py-1.5 flex items-center gap-2 ${
              panicHigh ? 'animate-panic-pulse border-[#ff2244]' : ''
            }`}
          >
            <Flame className={`w-4 h-4 shrink-0 ${panicHigh ? 'text-[#ff2244]' : 'text-[#d97706]'}`} />
            <div className="flex-1 h-3 rounded-full bg-[#edd2b3] border-2 border-[#35203b] relative overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-150"
                style={{
                  width: `${Math.min(100, Math.round(hud.panicPct))}%`,
                  backgroundColor: panicHigh ? '#ff2244' : hud.panicPct >= 40 ? '#f59e0b' : '#22c55e',
                }}
              />
            </div>
            <span className="font-display text-[9px] text-[#311b36] w-9 text-right tabular-nums shrink-0">
              {Math.round(hud.panicPct)}%
            </span>
          </div>

          {/* Compact Stamina + Speed Boost + Combo Row */}
          <div className="flex items-center gap-2">
            <div className="pixel-card-sm px-2 py-1 flex items-center gap-1.5 w-36">
              <Zap className="w-3.5 h-3.5 text-[#d97706] fill-[#ffbe3d] shrink-0" />
              <div className="flex-1 h-2 rounded-full bg-[#edd2b3] border border-[#35203b] overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-75"
                  style={{
                    width: `${Math.round(hud.stamina)}%`,
                    backgroundColor: hud.speedBoostLeft > 0 ? '#38bdf8' : hud.stamina < 25 ? '#ff2244' : '#ffbe3d',
                  }}
                />
              </div>
            </div>

            {hud.combo >= 2 && (
              <div className="pixel-card-sm px-2 py-0.5 bg-[#ffbe3d] flex items-center gap-1.5 animate-modal-pop">
                <span className="font-display text-[9px] text-[#311b36]">x{hud.combo}</span>
                <div className="w-10 h-1.5 rounded-full bg-[#35203b]/25 overflow-hidden">
                  <div
                    className="h-full bg-[#ff2244]"
                    style={{ width: `${Math.round(hud.comboTimerPct)}%` }}
                  />
                </div>
              </div>
            )}

            {dangerInfected.length > 0 && (
              <div className="pixel-card-sm px-2 py-0.5 bg-[#ff2244] text-[#fff4e4] font-display text-[7px] animate-panic-pulse">
                ! {dangerInfected.map((d) => d.label[0]).join('+')}
              </div>
            )}
          </div>

          {/* Clean Chain Strip */}
          {chainOrder.length >= 2 && (
            <div className="pixel-card-sm px-2.5 py-1 bg-[#e0f2fe] flex flex-wrap items-center gap-1 text-xs font-bold text-[#0c4a6e] animate-modal-pop">
              {chainOrder.map((name, idx) => {
                const isLast = idx === chainOrder.length - 1;
                return (
                  <React.Fragment key={`${name}-${idx}`}>
                    {idx > 0 && <span className="text-[#0284c7]">&larr;</span>}
                    <span className={isLast ? 'px-1.5 py-0.5 rounded-md bg-[#ffbe3d] border border-[#35203b] text-[#311b36]' : ''}>
                      {name}
                    </span>
                  </React.Fragment>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Utility Icons */}
        <div className="flex items-center gap-1.5 pointer-events-auto shrink-0">
          <button
            type="button"
            onClick={() => setNotebookOpen((v) => !v)}
            className={`pixel-btn px-2.5 py-1.5 flex items-center gap-1 text-xs font-bold tabular-nums ${
              notebookOpen ? 'bg-[#ffbe3d]' : 'bg-[#fff4e4]'
            }`}
            aria-label="Toggle clue notebook"
          >
            <BookOpen className="w-4 h-4" />
            <span>{hud.clues.length}</span>
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            className="pixel-btn p-2 bg-[#fff4e4]"
            aria-label={muted ? 'Unmute sound' : 'Mute sound'}
          >
            {muted ? <VolumeX className="w-4 h-4 text-[#ff2244]" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={onPause}
            className="pixel-btn p-2 bg-[#fff4e4]"
            aria-label="Pause game"
          >
            <Pause className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Collapsible Notebook Drawer */}
      {notebookOpen && (
        <div className="fixed top-[84px] right-3 z-30 w-72 sm:w-80 max-h-[56vh] flex flex-col pixel-card pointer-events-auto animate-modal-pop">
          <div className="flex items-center justify-between px-3 py-2 bg-[#fbd6b8] border-b-2 border-[#35203b] rounded-t-[11px]">
            <div className="flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-[#8a523e]" />
              <span className="font-display text-[9px] text-[#311b36]">
                CLUES {hud.clues.length}/{hud.maxNotebookSlots}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setNotebookOpen(false)}
              className="p-0.5 hover:bg-[#eab890] rounded-md"
              aria-label="Close notebook"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="overflow-y-auto pixel-scroll p-2.5 space-y-2">
            {hud.chainNotes.length > 0 && (
              <div className="p-2 rounded-lg bg-[#e0f2fe] border-2 border-[#35203b] space-y-1">
                {hud.chainNotes.map((ln, idx) => (
                  <div key={`${ln.from}-${ln.to}-${idx}`} className="flex items-center gap-1.5 text-xs font-bold text-[#311b36]">
                    <span>{ln.from}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#0284c7] shrink-0" />
                    <span>{ln.to}</span>
                  </div>
                ))}
              </div>
            )}

            {hud.clues.length === 0 ? (
              <p className="text-xs text-[#6b4f3a] text-center py-4">
                Catch a student & press <strong>E</strong>!
              </p>
            ) : (
              hud.clues.map((c) => (
                <div
                  key={c.id}
                  className={`p-2 rounded-lg border-2 border-[#35203b] text-xs leading-snug ${
                    c.kind === 'helper'
                      ? 'bg-[#dcfce7]'
                      : c.kind === 'spot'
                        ? 'bg-[#fef3c7]'
                        : c.kind === 'wrong_accuse'
                          ? 'bg-[#ffe4e6]'
                          : 'bg-[#fffdf7]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-0.5 font-bold text-[#311b36]">
                    <span className="truncate">{c.from}</span>
                    <span className="font-mono text-[10px] text-[#8a523e] shrink-0">{c.ts}</span>
                  </div>
                  <p className="text-[#311b36]">{c.text}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Dynamic 4-Step Guide Banner */}
      {!hud.isVictoryReveal && (
        <div
          className={`self-center mt-1.5 mb-auto px-4 py-2 pixel-card max-w-md text-center animate-modal-pop ${
            hud.sourceConfessed ? 'bg-[#dcfce7] border-[#15803d]' : 'bg-[#fef08a]'
          }`}
        >
          <p className="text-xs sm:text-sm font-bold text-[#311b36] leading-snug">
            {hud.sourceConfessed
              ? 'Step 4: Accuse!'
              : hud.questionsUsed === 0
                ? 'Step 1: Catch the glowing runner (E)'
                : hud.questionsUsed === 1
                  ? 'Step 2: Chase the person they named'
                  : "Step 3: Follow until someone says 'I started it'"}
          </p>
          {hud.lastBanner && hud.questionsUsed >= 1 && !confirmAccuseName && (
            <p className="text-[11px] font-bold text-[#5a3a4a] mt-0.5">{hud.lastBanner}</p>
          )}
        </div>
      )}

      {/* Signature Moment #3: Spotlight "Accuse [name]? Yes / No" Confirmation */}
      {confirmAccuseName && (
        <div className="fixed inset-0 z-40 flex items-center justify-center p-4 pointer-events-auto">
          <div className="pixel-card p-5 max-w-xs w-full text-center space-y-4 animate-modal-pop bg-[#fff4e4]">
            <div className="font-display text-xs sm:text-sm text-[#311b36] leading-relaxed">
              Accuse <span className="text-[#ff2244]">{confirmAccuseName}</span>?
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={onConfirmAccuse}
                className="pixel-btn py-2.5 bg-[#ff2244] text-[#fff4e4] font-display text-xs"
              >
                YES
              </button>
              <button
                type="button"
                onClick={onCancelAccuse}
                className="pixel-btn py-2.5 bg-[#fffdf7] text-[#311b36] font-display text-xs"
              >
                NO
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Corner Phone-Style "Rumor Feed" Widget showing live mutating text */}
      <div className="hidden md:flex fixed bottom-3.5 left-3.5 z-20 w-56 rounded-2xl bg-[#35203b] border-[3px] border-[#ffbe3d] shadow-[0_6px_0_rgba(32,14,40,0.65)] p-2 flex-col gap-1.5 pointer-events-none">
        <div className="flex items-center justify-between px-1.5 pt-0.5 text-[#fff4e4]">
          <div className="flex items-center gap-1">
            <Smartphone className="w-3.5 h-3.5 text-[#ffbe3d]" />
            <span className="font-display text-[7px] tracking-wide">RUMOR FEED</span>
          </div>
          <span className="w-2 h-2 rounded-full bg-[#ff2244] animate-pulse" aria-hidden="true" />
        </div>
        <div className="rounded-xl bg-[#fff4e4] p-2 space-y-1.5 max-h-36 overflow-hidden">
          {hud.rumorFeed.slice(0, 3).map((item, idx) => (
            <div
              key={item.id}
              className={`rounded-lg px-2 py-1 text-[11px] leading-tight border ${
                idx === 0
                  ? 'bg-[#ffe4e6] border-[#ff2244] font-bold text-[#7f1d1d]'
                  : 'bg-[#fffdf7] border-[#35203b]/20 text-[#311b36]'
              }`}
            >
              <div className="flex items-center justify-between text-[9px] opacity-75">
                <span>{item.who}</span>
                <span>{item.ts}</span>
              </div>
              <div className="truncate">{item.text}</div>
            </div>
          ))}
          {hud.rumorFeed.length === 0 && (
            <div className="text-[11px] text-[#6b4f3a] truncate">{rumorCase.rumorText}</div>
          )}
        </div>
      </div>

      {/* Small "Boosts" Corner (only after finding proof) */}
      {hasFoundProof && (
        <div className="fixed bottom-4 right-3 sm:right-4 z-20 pointer-events-auto flex flex-col items-end gap-1">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onMegaphone}
              disabled={!megaReady}
              className="pixel-btn relative overflow-hidden px-3 py-2 bg-[#38bdf8] text-[#0f172a] flex items-center gap-1 text-xs font-bold"
              title="Freeze runners"
            >
              {!megaReady && (
                <div
                  className="absolute inset-y-0 left-0 bg-black/25 transition-all"
                  style={{ width: `${100 - megaPct}%` }}
                />
              )}
              <Megaphone className="w-4 h-4 relative z-10" />
              <span className="relative z-10">{megaReady ? 'Calm' : `${Math.ceil(hud.megaphoneCd)}s`}</span>
            </button>

            <button
              type="button"
              onClick={onHelper}
              disabled={hud.helperUsesLeft <= 0 || !canTalkStudent}
              className="pixel-btn px-3 py-2 bg-[#22c55e] text-[#052e16] flex items-center gap-1 text-xs font-bold"
              title="Reveal truth"
            >
              <Sparkles className="w-4 h-4" />
              <span>{hud.helperUsesLeft}</span>
            </button>
          </div>
        </div>
      )}

      {/* Bottom Action Bar */}
      <div className="flex flex-col items-center gap-1.5 mt-auto pb-16 md:pb-0">
        <div className="flex items-end justify-center gap-2.5 pointer-events-auto">
          <button
            type="button"
            onClick={onSlide}
            disabled={!slideReady}
            className="pixel-btn relative overflow-hidden px-3.5 py-2.5 bg-[#38bdf8] text-[#0f172a] flex items-center gap-1.5 text-xs sm:text-sm font-bold"
            title="Slide tackle to stun a runner (Space)"
          >
            {!slideReady && (
              <div
                className="absolute inset-y-0 left-0 bg-black/25 transition-all"
                style={{ width: `${100 - slidePct}%` }}
              />
            )}
            <Wind className="w-4 h-4 relative z-10 shrink-0" />
            <span className="relative z-10">{slideReady ? 'SLIDE' : `${hud.slideCd.toFixed(1)}s`}</span>
            <kbd className="hidden sm:inline relative z-10 font-mono text-[10px] px-1 rounded bg-[#e0f2fe] border border-[#35203b]">SPC</kbd>
          </button>

          <button
            type="button"
            onClick={onTalk}
            disabled={!talkEnabled}
            className="pixel-btn px-4 py-2.5 bg-[#ffbe3d] text-[#311b36] flex items-center gap-1.5 text-xs sm:text-sm font-bold"
          >
            <Hand className="w-4 h-4 shrink-0" />
            <span>{talkLabel}</span>
            <kbd className="hidden sm:inline font-mono text-[10px] px-1 rounded bg-[#fff4e4] border border-[#35203b]">E</kbd>
          </button>

          {hasAskedOnce && hud.nearbyStudent && (
            <button
              type="button"
              onClick={() => onRequestAccuse(hud.nearbyStudent!.name)}
              className="pixel-btn px-4 py-2.5 bg-[#ff2244] text-[#fff4e4] flex items-center gap-1.5 text-xs sm:text-sm font-bold"
            >
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>ACCUSE</span>
              <kbd className="hidden sm:inline font-mono text-[10px] px-1 rounded bg-[#7f1d1d] border border-white/50">F</kbd>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
