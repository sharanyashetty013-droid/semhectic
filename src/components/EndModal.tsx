import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  Check,
  Copy,
  Home,
  RotateCcw,
  Star,
} from 'lucide-react';
import type { EndSummary } from '../types/rumorRun';

interface EndModalProps {
  summary: EndSummary;
  dailyStreak: number;
  hasNextLevel: boolean;
  onNextLevel: () => void;
  onRetry: () => void;
  onOpenMap: () => void;
  onMenu: () => void;
}

export const EndModal: React.FC<EndModalProps> = ({
  summary,
  dailyStreak,
  hasNextLevel,
  onNextLevel,
  onRetry,
  onMenu,
}) => {
  const [copied, setCopied] = useState(false);

  const sourceLabel = summary.sourceNames.join(' & ');
  const headline = summary.won
    ? `You caught ${sourceLabel}!`
    : `It was ${sourceLabel}!`;

  const verticalChain = useMemo(() => {
    const names: string[] = [];
    for (const src of summary.sourceNames) {
      if (!names.includes(src)) names.push(src);
    }
    for (const lk of summary.chainLinks) {
      if (names.length >= 5) break;
      if (!names.includes(lk.fromName)) names.push(lk.fromName);
      if (names.length >= 5) break;
      if (!names.includes(lk.toName)) names.push(lk.toName);
    }
    return names.slice(0, 5);
  }, [summary.sourceNames, summary.chainLinks]);

  const handleCopyShare = async () => {
    if (!summary.shareText) return;
    try {
      await navigator.clipboard.writeText(summary.shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#1c0f24]/70 backdrop-blur-[2px]">
      <div className="pixel-card w-full max-w-md text-center animate-modal-pop overflow-hidden">
        {/* Big One-Line Headline */}
        <div
          className={`px-5 py-5 border-b-[3px] border-[#35203b] ${
            summary.won ? 'bg-[#dcfce7]' : 'bg-[#ffe4e6]'
          }`}
        >
          <h2 className="font-display text-base sm:text-lg text-[#311b36] leading-snug">
            {headline}
          </h2>

          {/* Big Stars */}
          <div className="flex items-center justify-center gap-2 mt-3.5">
            {[1, 2, 3].map((n) => (
              <Star
                key={n}
                className={`w-10 h-10 transition-transform ${
                  n <= summary.stars
                    ? 'text-[#b45309] fill-[#fbbf24] scale-105'
                    : 'text-[#9ca3af] fill-[#e5e7eb]'
                }`}
              />
            ))}
          </div>
        </div>

        <div className="p-5 space-y-4 bg-[#fff4e4]">
          {/* Signature Moment #5: Funny Senior-Student Reaction Speech Bubble */}
          {summary.seniorRecap && (
            <div className="flex items-end gap-2.5 text-left">
              <div
                className="w-11 h-11 shrink-0 rounded-xl bg-[#fbd6b8] border-[2.5px] border-[#35203b] flex items-center justify-center shadow-[0_3px_0_#35203b]"
                aria-hidden="true"
              >
                <svg viewBox="0 0 16 16" className="w-8 h-8 pixel-art">
                  <rect x="4" y="2" width="8" height="4" fill="#311b36" />
                  <rect x="4" y="6" width="8" height="6" fill="#f6c79c" />
                  <rect x="5" y="7" width="2" height="2" fill="#311b36" />
                  <rect x="9" y="7" width="2" height="2" fill="#311b36" />
                  <rect x="6" y="10" width="4" height="1" fill="#9a3412" />
                  <rect x="3" y="12" width="10" height="4" fill="#4d2856" />
                </svg>
              </div>
              <div className="flex-1 px-3 py-2 rounded-xl rounded-bl-sm bg-[#fffdf7] border-[2.5px] border-[#35203b] shadow-[0_3px_0_rgba(48,24,58,0.2)]">
                <div className="font-display text-[7px] text-[#8a523e] mb-1">SENIOR</div>
                <p className="text-xs font-bold text-[#311b36] leading-snug">
                  &ldquo;{summary.seniorRecap}&rdquo;
                </p>
              </div>
            </div>
          )}

          {/* Simple Vertical Chain (3 to 5 names with arrows) */}
          {verticalChain.length > 0 && (
            <div className="flex flex-col items-center gap-1.5">
              {verticalChain.map((name, idx) => (
                <React.Fragment key={`${name}-${idx}`}>
                  <div
                    className={`w-full max-w-[230px] py-2 px-4 rounded-xl border-[2.5px] border-[#35203b] font-bold text-base shadow-[0_3px_0_rgba(48,24,58,0.25)] ${
                      idx === 0
                        ? 'bg-[#ffe4e6] text-[#991b1b] border-[#ff2244]'
                        : 'bg-[#fffdf7] text-[#311b36]'
                    }`}
                  >
                    {name}
                  </div>
                  {idx < verticalChain.length - 1 && (
                    <ArrowDown className="w-4 h-4 text-[#4d2856]" />
                  )}
                </React.Fragment>
              ))}
            </div>
          )}

          {/* Optional Daily Share */}
          {summary.isDaily && summary.shareText && (
            <button
              type="button"
              onClick={handleCopyShare}
              className="pixel-btn w-full py-2.5 bg-[#fef08a] text-[#311b36] text-xs font-bold flex items-center justify-center gap-1.5"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'COPIED!' : `SHARE (${dailyStreak}d)`}</span>
            </button>
          )}

          {/* Big Clear Action Buttons */}
          <div className="flex items-center justify-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={onMenu}
              className="pixel-btn px-4 py-2.5 bg-[#fffdf7] text-[#311b36] text-xs font-bold flex items-center gap-1.5"
            >
              <Home className="w-4 h-4" /> MENU
            </button>
            <button
              type="button"
              onClick={onRetry}
              className="pixel-btn px-4 py-2.5 bg-[#ffbe3d] text-[#311b36] text-xs font-bold flex items-center gap-1.5"
            >
              <RotateCcw className="w-4 h-4" /> RETRY
            </button>
            {summary.won && !summary.isDaily && hasNextLevel && (
              <button
                type="button"
                onClick={onNextLevel}
                className="pixel-btn px-5 py-2.5 bg-[#22c55e] text-[#052e16] text-xs sm:text-sm font-bold flex items-center gap-1.5"
              >
                NEXT <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
