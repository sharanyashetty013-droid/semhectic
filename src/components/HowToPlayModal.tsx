import React from 'react';
import { X } from 'lucide-react';

interface HowToPlayModalProps {
  onClose: () => void;
}

const STEPS = [
  {
    num: '1',
    title: 'ASK STUDENTS',
    desc: 'Walk up to anyone glowing red and press E (Ask) to hear who told them. Watch out—liars give wrong names!',
    bg: 'bg-[#e0f2fe]',
    icon: (
      <svg viewBox="0 0 16 16" className="w-9 h-9 pixel-art" aria-hidden="true">
        <rect x="2" y="2" width="12" height="9" fill="#fff5df" stroke="#2a1d17" strokeWidth="1.5" />
        <rect x="4" y="11" width="3" height="3" fill="#fff5df" stroke="#2a1d17" strokeWidth="1" />
        <rect x="5" y="5" width="6" height="1.5" fill="#2a1d17" />
        <rect x="5" y="8" width="4" height="1.5" fill="#2563eb" />
      </svg>
    ),
  },
  {
    num: '2',
    title: 'CHECK CLUE SPOTS',
    desc: 'Inspect glowing golden spots—Notice Board, CCTV, Canteen & Library—to verify hints and save them in your Notebook.',
    bg: 'bg-[#fef3c7]',
    icon: (
      <svg viewBox="0 0 16 16" className="w-9 h-9 pixel-art" aria-hidden="true">
        <circle cx="7" cy="7" r="4.5" fill="#bae6fd" stroke="#2a1d17" strokeWidth="1.5" />
        <rect x="10" y="10" width="2" height="5" transform="rotate(-45 10 10)" fill="#8f563b" stroke="#2a1d17" strokeWidth="0.8" />
        <rect x="5" y="5" width="2" height="1.5" fill="#ffffff" />
      </svg>
    ),
  },
  {
    num: '3',
    title: 'ACCUSE THE SOURCE',
    desc: 'Follow the chain back to who started it and press F (Accuse). Catch them all before Panic hits 100%!',
    bg: 'bg-[#fee2e2]',
    icon: (
      <svg viewBox="0 0 16 16" className="w-9 h-9 pixel-art" aria-hidden="true">
        <rect x="7" y="2" width="2" height="8" fill="#dc2626" />
        <rect x="7" y="12" width="2" height="2" fill="#dc2626" />
        <rect x="2" y="2" width="12" height="12" fill="none" stroke="#2a1d17" strokeWidth="1.5" />
      </svg>
    ),
  },
];

export const HowToPlayModal: React.FC<HowToPlayModalProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/55 backdrop-blur-[2px]">
      <div className="pixel-card w-full max-w-lg animate-modal-pop">
        <div className="px-4 py-3 bg-[#f5e1b8] border-b-[3px] border-[#2a1d17] flex items-center justify-between">
          <h2 className="font-display text-xs sm:text-sm text-[#2a1d17]">HOW TO PLAY</h2>
          <button
            type="button"
            onClick={onClose}
            className="pixel-btn p-1.5 bg-[#fff5df]"
            aria-label="Close how to play"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-3">
          {STEPS.map((s) => (
            <div
              key={s.num}
              className={`p-3 border-2 border-[#2a1d17] flex items-center gap-3.5 ${s.bg}`}
            >
              <div className="w-12 h-12 shrink-0 bg-[#fff5df] border-2 border-[#2a1d17] flex items-center justify-center shadow-[2px_2px_0_rgba(42,29,23,0.35)]">
                {s.icon}
              </div>
              <div className="min-w-0">
                <div className="font-display text-[9px] text-[#2a1d17]">
                  {s.num}. {s.title}
                </div>
                <p className="text-xs font-bold text-[#3d2c1e] mt-1 leading-snug">{s.desc}</p>
              </div>
            </div>
          ))}

          <div className="p-2.5 bg-[#fffdf7] border-2 border-[#2a1d17] text-[11px] font-mono text-center text-[#4a3525]">
            Move: WASD / Arrows / Tap · Calm: [1] · Truth Helper: [2]
          </div>

          <button
            type="button"
            onClick={onClose}
            className="pixel-btn w-full py-2.5 bg-[#22c55e] text-[#052e16] font-display text-xs"
          >
            GOT IT!
          </button>
        </div>
      </div>
    </div>
  );
};
