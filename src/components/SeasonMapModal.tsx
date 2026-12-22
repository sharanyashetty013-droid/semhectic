import React, { useState } from 'react';
import { Lock, Moon, ShieldAlert, Star, Sun, Sunset, X } from 'lucide-react';
import type { LevelDef, PlayerSave } from '../types/rumorRun';
import { ALL_LEVELS } from '../data/config';

interface SeasonMapModalProps {
  save: PlayerSave;
  onSelectLevel: (level: LevelDef) => void;
  onClose: () => void;
}

const SEMESTERS = [
  { id: 1, label: 'Sem 1', subtitle: 'Classroom Block' },
  { id: 2, label: 'Sem 2', subtitle: 'Canteen & Courtyard' },
  { id: 3, label: 'Sem 3', subtitle: 'CCTV & Lab Wing' },
  { id: 4, label: 'Sem 4', subtitle: 'Full Campus' },
];

export const SeasonMapModal: React.FC<SeasonMapModalProps> = ({ save, onSelectLevel, onClose }) => {
  const initialSem = Math.min(4, Math.max(1, Math.ceil(save.unlockedLevel / 25)));
  const [semester, setSemester] = useState(initialSem);

  const levels = ALL_LEVELS.filter((l) => l.semester === semester);
  const currentSemMeta = SEMESTERS[semester - 1];

  const renderLightIcon = (lighting: LevelDef['lighting']) => {
    if (lighting === 'golden' || lighting === 'dusk') return <Sunset className="w-3 h-3 text-[#ea580c]" />;
    if (lighting === 'night') return <Moon className="w-3 h-3 text-[#4338ca]" />;
    return <Sun className="w-3 h-3 text-[#ca8a04]" />;
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-3 bg-black/55 backdrop-blur-[2px]">
      <div className="pixel-card w-full max-w-3xl max-h-[90vh] flex flex-col animate-modal-pop">
        {/* Header */}
        <div className="px-4 py-3 bg-[#f5e1b8] border-b-[3px] border-[#2a1d17] flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xs sm:text-sm text-[#2a1d17]">100-LEVEL CAMPUS MAP</h2>
            <p className="text-xs font-bold text-[#6b4f3a] mt-0.5">
              {save.totalStars} ★ earned · Unlocked through Lv {save.unlockedLevel}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="pixel-btn p-1.5 bg-[#fff5df]"
            aria-label="Close level map"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Semester Tabs */}
        <div className="grid grid-cols-4 border-b-2 border-[#2a1d17] bg-[#eed7a9]">
          {SEMESTERS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSemester(s.id)}
              className={`py-2 px-1 text-center border-r border-[#2a1d17] last:border-r-0 transition-colors ${
                semester === s.id
                  ? 'bg-[#ffbe3d] text-[#2a1d17] font-bold'
                  : 'bg-[#eed7a9] text-[#5b4330] hover:bg-[#f7e5be]'
              }`}
            >
              <div className="font-display text-[9px]">{s.label}</div>
              <div className="text-[10px] hidden sm:block truncate">{s.subtitle}</div>
            </button>
          ))}
        </div>

        {/* Grid of 25 Levels */}
        <div className="p-3 sm:p-4 overflow-y-auto pixel-scroll flex-1">
          <div className="flex items-center justify-between mb-2.5 text-xs font-bold text-[#4a3525]">
            <span>{currentSemMeta.subtitle} — 16 Weeks + Exam Bosses</span>
            <span className="flex items-center gap-1 text-[#b91c1c]">
              <ShieldAlert className="w-3.5 h-3.5" /> Boss = 3 Sources
            </span>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
            {levels.map((lvl) => {
              const unlocked = lvl.level <= save.unlockedLevel;
              const result = save.levelResults[lvl.level];
              const stars = result?.stars || 0;
              const isNext = lvl.level === save.unlockedLevel;

              return (
                <button
                  key={lvl.level}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => onSelectLevel(lvl)}
                  className={`pixel-btn p-2 flex flex-col items-start justify-between text-left min-h-[78px] relative ${
                    !unlocked
                      ? 'bg-[#d6cbb8] text-[#6b5e50]'
                      : lvl.isBoss
                        ? 'bg-[#fee2e2] text-[#2a1d17]'
                        : lvl.isExam
                          ? 'bg-[#e0e7ff] text-[#2a1d17]'
                          : isNext
                            ? 'bg-[#fef08a] text-[#2a1d17]'
                            : 'bg-[#fffdf7] text-[#2a1d17]'
                  }`}
                >
                  <div className="w-full flex items-center justify-between gap-1">
                    <span className="font-display text-[9px]">LV {lvl.level}</span>
                    {unlocked ? renderLightIcon(lvl.lighting) : <Lock className="w-3.5 h-3.5" />}
                  </div>

                  <div className="text-[11px] font-bold leading-tight mt-1">
                    {lvl.isBoss ? 'BOSS' : lvl.isExam ? 'EXAM' : lvl.theme}
                    {lvl.sourceCount > 1 && (
                      <span className="block text-[10px] text-[#b91c1c]">
                        {lvl.sourceCount} Sources
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-0.5 mt-1">
                    {[1, 2, 3].map((n) => (
                      <Star
                        key={n}
                        className={`w-3.5 h-3.5 ${
                          n <= stars
                            ? 'text-[#b45309] fill-[#fbbf24]'
                            : 'text-[#a8a29e]'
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
    </div>
  );
};
