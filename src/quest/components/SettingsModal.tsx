import React from 'react';
import { Volume2, VolumeX, X } from 'lucide-react';
import { sfxButtonClick } from '../sound';

interface SettingsModalProps {
  mode: 'how_to_play' | 'settings';
  muted: boolean;
  volume: number;
  showSafeAreas: boolean;
  onToggleSafeAreas: () => void;
  onToggleMute: () => void;
  onVolumeChange: (v: number) => void;
  onReplayIntro: () => void;
  onResetProgress: () => void;
  onClose: () => void;
}

const CONTROLS = [
  { key: 'WASD / Joystick', desc: 'Move across campus' },
  { key: 'Space / Bolt', desc: 'Dash / Dodge hazards' },
  { key: 'E', desc: 'Fix broken Lab terminals' },
  { key: 'Q / Eye', desc: 'One quick memory peek (−3s)' },
  { key: 'Shift / C', desc: 'Crouch in Library silent zones' },
  { key: 'Esc / P', desc: 'Pause game' },
];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  mode,
  muted,
  volume,
  showSafeAreas,
  onToggleSafeAreas,
  onToggleMute,
  onVolumeChange,
  onReplayIntro,
  onResetProgress,
  onClose,
}) => (
  <div className="cq-safe-top cq-safe-bottom cq-safe-x fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#3c281c]/35 p-4">
    <div className="cq-panel animate-cq-bounce w-full max-w-[90vw] rounded-2xl p-5 md:max-w-md md:p-6">
      <div className="flex items-center justify-between gap-2 border-b-2 border-dashed border-[#c9a882] pb-3">
        <h2
          className="text-xl font-bold tracking-[0.12em] text-[#3c281c]"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {mode === 'how_to_play' ? 'HOW TO PLAY' : 'SETTINGS'}
        </h2>
        <button
          type="button"
          onClick={() => {
            sfxButtonClick();
            onClose();
          }}
          aria-label="Close"
          className="cq-btn-ghost flex h-10 w-10 items-center justify-center rounded-lg"
        >
          <X className="h-5 w-5 text-[#3c281c]" />
        </button>
      </div>

      {mode === 'how_to_play' ? (
        <div className="mt-4 space-y-4">
          <p className="text-[14px] font-medium leading-relaxed text-[#593b29]">
            Guide your student through 50 levels across 5 campus worlds.{' '}
            <strong className="text-[#3c281c]">Memorize</strong> the items shown before each level—there&apos;s no list once you start! Grab only what you remember, skip wrong items (−4s), keep your 3 hearts, and reach the exit gate.
          </p>
          <ul className="divide-y divide-[#e3d2b6]">
            {CONTROLS.map((c) => (
              <li key={c.key} className="flex items-center justify-between gap-3 py-2 text-[14px]">
                <span
                  className="shrink-0 rounded-md border-2 border-[#593b29] bg-[#f7ebd4] px-2 py-0.5 text-[14px] font-bold text-[#3c281c] shadow-[0_2px_0_#c9a882] md:text-[12px]"
                  style={{ fontFamily: 'var(--font-mono)' }}
                >
                  {c.key}
                </span>
                <span className="truncate text-right font-medium text-[#593b29]">{c.desc}</span>
              </li>
            ))}
          </ul>
          <p className="rounded-lg border border-[#dfc083] bg-[#fff2cf] px-3 py-2 text-[14px] font-semibold text-[#7a4b12] md:text-xs">
            3 stars: Finish (1), No Damage (2), Beat Target Time (3).
          </p>
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[15px] font-bold text-[#3c281c]">Sound</span>
            <button
              type="button"
              onClick={onToggleMute}
              className="cq-btn-ghost flex min-h-[44px] items-center gap-2 rounded-lg px-4 py-1.5 text-[14px] font-bold"
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              {muted ? 'Muted' : 'On'}
            </button>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between text-[14px] font-semibold text-[#6b4b36]">
              <span>Volume</span>
              <span style={{ fontFamily: 'var(--font-mono)' }}>{Math.round(volume * 100)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={volume}
              onChange={(e) => onVolumeChange(Number(e.target.value))}
              className="h-3 w-full accent-[#f59a3d]"
            />
          </div>

          {/* Debug toggle required to inspect safe areas on mobile devices */}
          <div className="flex items-center justify-between gap-3 border-t-2 border-dashed border-[#c9a882] pt-4">
            <span className="text-[14px] font-bold text-[#3c281c]">Show safe areas</span>
            <button
              type="button"
              onClick={() => {
                sfxButtonClick();
                onToggleSafeAreas();
              }}
              className={`min-h-[44px] rounded-lg border-2 border-[#593b29] px-4 py-1 text-[14px] font-bold ${
                showSafeAreas ? 'bg-[#38ba86] text-[#fffbf2]' : 'bg-[#fffbf2] text-[#3c281c]'
              }`}
            >
              {showSafeAreas ? 'On' : 'Off'}
            </button>
          </div>

          <div className="flex flex-col gap-3 border-t-2 border-dashed border-[#c9a882] pt-4">
            <button
              type="button"
              onClick={() => {
                sfxButtonClick();
                onReplayIntro();
              }}
              className="cq-btn-ghost min-h-[50px] w-full rounded-xl py-2 text-[14px] font-bold tracking-[0.12em] md:min-h-0 md:text-xs"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              REPLAY CINEMATIC INTRO
            </button>
            <button
              type="button"
              onClick={() => {
                sfxButtonClick();
                onResetProgress();
              }}
              className="min-h-[50px] w-full rounded-xl border-2 border-[#a83838] bg-[#fce3e3] py-2 text-[14px] font-bold tracking-[0.12em] text-[#8f2424] shadow-[0_3px_0_#d6a3a3] transition hover:bg-[#fad0d0] md:min-h-0 md:text-xs"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              RESET SAVED PROGRESS
            </button>
          </div>
        </div>
      )}

      <div className="mt-6 flex justify-end">
        <button
          type="button"
          onClick={() => {
            sfxButtonClick();
            onClose();
          }}
          className="cq-btn-primary min-h-[52px] w-full rounded-xl px-6 py-2 text-base font-bold tracking-[0.16em] md:min-h-0 md:w-auto md:text-xs"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          DONE
        </button>
      </div>
    </div>
  </div>
);
