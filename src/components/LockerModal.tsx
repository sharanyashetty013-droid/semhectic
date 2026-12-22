import React, { useState } from 'react';
import {
  Award,
  Check,
  Coins,
  RotateCcw,
  ShoppingBag,
  Star,
  Users,
  X,
} from 'lucide-react';
import type { PlayerSave, ShopItemId, SkinId } from '../types/rumorRun';
import {
  NAMED_STUDENTS,
  RANKS,
  SHOP_ITEMS,
  SKINS,
  getNextRank,
  getRankForXpAndStars,
} from '../data/config';
import { EXACT_ASSETS } from '../game/assetSprites';

interface LockerModalProps {
  save: PlayerSave;
  initialTab?: 'shop' | 'gossip' | 'ranks';
  onBuySkin: (skinId: SkinId) => void;
  onEquipSkin: (skinId: SkinId) => void;
  onBuyShopItem: (itemId: ShopItemId) => void;
  onResetSave: () => void;
  onClose: () => void;
}

const ARCHETYPE_BADGE: Record<string, { label: string; bg: string }> = {
  gossip: { label: 'Gossip', bg: 'bg-[#fce7f3] text-[#9d174d]' },
  panic_kid: { label: 'Panic Kid', bg: 'bg-[#fee2e2] text-[#b91c1c]' },
  topper: { label: 'Topper', bg: 'bg-[#dcfce7] text-[#166534]' },
  sleeper: { label: 'Sleeper', bg: 'bg-[#e0e7ff] text-[#3730a3]' },
  liar: { label: 'Liar', bg: 'bg-[#fef3c7] text-[#92400e]' },
  skeptic: { label: 'Skeptic', bg: 'bg-[#e0f2fe] text-[#075985]' },
  normal: { label: 'Student', bg: 'bg-[#f5f5f4] text-[#44403c]' },
};

export const LockerModal: React.FC<LockerModalProps> = ({
  save,
  initialTab = 'shop',
  onBuySkin,
  onEquipSkin,
  onBuyShopItem,
  onResetSave,
  onClose,
}) => {
  const [tab, setTab] = useState<'shop' | 'gossip' | 'ranks'>(initialTab);
  const [confirmReset, setConfirmReset] = useState(false);

  const currentRank = getRankForXpAndStars(save.xp, save.totalStars);
  const nextRank = getNextRank(save.xp, save.totalStars);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-3 bg-black/55 backdrop-blur-[2px]">
      <div className="pixel-card w-full max-w-3xl max-h-[90vh] flex flex-col animate-modal-pop">
        {/* Header */}
        <div className="px-4 py-3 bg-[#f5e1b8] border-b-[3px] border-[#2a1d17] flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xs sm:text-sm text-[#2a1d17]">CAMPUS LOCKER</h2>
            <div className="flex items-center gap-3 mt-1 text-xs font-bold text-[#4a3525]">
              <span className="flex items-center gap-1 text-[#b45309]">
                <Coins className="w-3.5 h-3.5" /> {save.coins} coins
              </span>
              <span className="flex items-center gap-1 text-[#0369a1]">
                <Star className="w-3.5 h-3.5 fill-[#fbbf24] text-[#b45309]" /> {save.totalStars} stars
              </span>
              <span>{currentRank.title}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="pixel-btn p-1.5 bg-[#fff5df]"
            aria-label="Close locker"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-3 border-b-2 border-[#2a1d17] bg-[#eed7a9]">
          <button
            type="button"
            onClick={() => setTab('shop')}
            className={`py-2.5 flex items-center justify-center gap-1.5 text-xs font-bold border-r border-[#2a1d17] ${
              tab === 'shop' ? 'bg-[#ffbe3d] text-[#2a1d17]' : 'text-[#5b4330] hover:bg-[#f7e5be]'
            }`}
          >
            <ShoppingBag className="w-4 h-4" /> Shop & Skins
          </button>
          <button
            type="button"
            onClick={() => setTab('gossip')}
            className={`py-2.5 flex items-center justify-center gap-1.5 text-xs font-bold border-r border-[#2a1d17] ${
              tab === 'gossip' ? 'bg-[#ffbe3d] text-[#2a1d17]' : 'text-[#5b4330] hover:bg-[#f7e5be]'
            }`}
          >
            <Users className="w-4 h-4" /> Gossip Wall
          </button>
          <button
            type="button"
            onClick={() => setTab('ranks')}
            className={`py-2.5 flex items-center justify-center gap-1.5 text-xs font-bold ${
              tab === 'ranks' ? 'bg-[#ffbe3d] text-[#2a1d17]' : 'text-[#5b4330] hover:bg-[#f7e5be]'
            }`}
          >
            <Award className="w-4 h-4" /> Ranks & Stats
          </button>
        </div>

        {/* Content */}
        <div className="p-3 sm:p-4 overflow-y-auto pixel-scroll flex-1 space-y-4">
          {tab === 'shop' && (
            <>
              <div>
                <h3 className="font-display text-[9px] text-[#7c2d12] mb-2">GEAR UPGRADES</h3>
                <div className="grid sm:grid-cols-2 gap-2.5">
                  {SHOP_ITEMS.map((item) => {
                    const lvl = save.shopLevels[item.id] || 0;
                    const maxed = lvl >= item.maxLevel;
                    const price = item.cost * (lvl + 1);
                    const canAfford = save.coins >= price;

                    return (
                      <div key={item.id} className="p-3 bg-[#fffdf7] border-2 border-[#2a1d17] flex flex-col justify-between gap-2">
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-sm text-[#2a1d17]">{item.name}</span>
                            <span className="font-mono text-[11px] font-bold px-1.5 py-0.5 bg-[#fef3c7] border border-[#2a1d17]">
                              LV {lvl}/{item.maxLevel}
                            </span>
                          </div>
                          <p className="text-xs text-[#5b4330] mt-1 leading-snug">{item.desc}</p>
                        </div>
                        <button
                          type="button"
                          disabled={maxed || !canAfford}
                          onClick={() => onBuyShopItem(item.id)}
                          className={`pixel-btn py-1.5 px-3 text-xs font-bold flex items-center justify-center gap-1 ${
                            maxed ? 'bg-[#dcfce7] text-[#166534]' : 'bg-[#ffbe3d] text-[#2a1d17]'
                          }`}
                        >
                          {maxed ? (
                            <>
                              <Check className="w-3.5 h-3.5" /> MAXED
                            </>
                          ) : (
                            <>
                              <Coins className="w-3.5 h-3.5" /> BUY ({price})
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="font-display text-[9px] text-[#7c2d12] mb-2">CLASS REP SKINS</h3>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                  {SKINS.map((skin) => {
                    const owned = save.ownedSkins.includes(skin.id);
                    const equipped = save.equippedSkin === skin.id;
                    const canAfford = save.coins >= skin.cost;

                    return (
                      <div
                        key={skin.id}
                        className={`p-2 border-2 border-[#2a1d17] flex flex-col items-center text-center gap-1.5 ${
                          equipped ? 'bg-[#fef08a]' : 'bg-[#fffdf7]'
                        }`}
                      >
                        <div className="w-16 h-20 flex items-end justify-center bg-[#f5e1b8]/60 border border-[#2a1d17]/40 p-1 overflow-hidden">
                          <img
                            src={EXACT_ASSETS.playerGirl}
                            alt={skin.name}
                            className="h-full w-auto object-contain pixel-art mix-blend-multiply"
                            style={{ filter: skin.filter }}
                          />
                        </div>
                        <div className="text-[11px] font-bold leading-tight text-[#2a1d17]">{skin.name}</div>
                        <button
                          type="button"
                          disabled={equipped || (!owned && !canAfford)}
                          onClick={() => (owned ? onEquipSkin(skin.id) : onBuySkin(skin.id))}
                          className={`pixel-btn w-full py-1 px-1.5 text-[10px] font-bold ${
                            equipped
                              ? 'bg-[#22c55e] text-[#052e16]'
                              : owned
                                ? 'bg-[#38bdf8] text-[#0f172a]'
                                : 'bg-[#ffbe3d] text-[#2a1d17]'
                          }`}
                        >
                          {equipped ? 'EQUIPPED' : owned ? 'EQUIP' : `${skin.cost}c`}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {tab === 'gossip' && (
            <div className="grid sm:grid-cols-2 gap-2.5">
              {NAMED_STUDENTS.map((st) => {
                const rec = save.studentTrust[st.id] || {
                  trust: 45,
                  met: false,
                  helpedCount: 0,
                  wrongAccuseCount: 0,
                  note: st.bio,
                };
                const badge = ARCHETYPE_BADGE[st.archetype] || ARCHETYPE_BADGE.normal;
                const trustColor = rec.trust >= 68 ? '#16a34a' : rec.trust >= 40 ? '#d97706' : '#dc2626';

                return (
                  <div
                    key={st.id}
                    className="p-2.5 bg-[#fffdf7] border-2 border-[#2a1d17] flex items-start gap-3"
                  >
                    <div className="w-14 h-16 shrink-0 flex items-end justify-center bg-[#f5e1b8]/70 border border-[#2a1d17] p-1 overflow-hidden">
                      <img
                        src={EXACT_ASSETS[st.spriteKey]}
                        alt={st.name}
                        className="h-full w-auto object-contain pixel-art mix-blend-multiply"
                        style={{ filter: st.hueRotate ? `hue-rotate(${st.hueRotate}deg)` : 'none' }}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-bold text-sm text-[#2a1d17] truncate">{st.name}</span>
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 border border-[#2a1d17] shrink-0 ${badge.bg}`}>
                          {badge.label}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#5b4330] leading-snug mt-0.5">{st.bio}</p>
                      <div className="text-[10px] font-bold text-[#7c2d12] mt-1">
                        Hangout: {st.hangout}
                      </div>
                      <div className="flex items-center gap-2 mt-1.5">
                        <span className="text-[10px] font-bold w-10">Trust</span>
                        <div className="flex-1 h-2.5 bg-[#f0dfbe] border border-[#2a1d17] overflow-hidden">
                          <div
                            className="h-full"
                            style={{ width: `${Math.min(100, Math.max(0, rec.trust))}%`, backgroundColor: trustColor }}
                          />
                        </div>
                        <span className="font-mono text-[10px] font-bold w-7 text-right">{rec.trust}</span>
                      </div>
                      <div className="text-[10px] text-[#6b4f3a] mt-1 flex items-center gap-2">
                        <span>{rec.met ? 'Met' : 'New'}</span>
                        <span>· Helped: {rec.helpedCount}</span>
                        <span>· Blamed: {rec.wrongAccuseCount}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'ranks' && (
            <div className="space-y-4">
              {/* Career Stats Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="p-2.5 bg-[#fffdf7] border-2 border-[#2a1d17] text-center">
                  <div className="text-[10px] font-bold text-[#6b4f3a]">XP / WINS</div>
                  <div className="font-mono text-sm font-bold">{save.xp} / {save.wins}</div>
                </div>
                <div className="p-2.5 bg-[#fffdf7] border-2 border-[#2a1d17] text-center">
                  <div className="text-[10px] font-bold text-[#6b4f3a]">BEST STREAK</div>
                  <div className="font-mono text-sm font-bold">{save.bestStreak}</div>
                </div>
                <div className="p-2.5 bg-[#fffdf7] border-2 border-[#2a1d17] text-center">
                  <div className="text-[10px] font-bold text-[#6b4f3a]">1ST ACCUSE</div>
                  <div className="font-mono text-sm font-bold">{save.perfectFirstAccuse}</div>
                </div>
                <div className="p-2.5 bg-[#fffdf7] border-2 border-[#2a1d17] text-center">
                  <div className="text-[10px] font-bold text-[#6b4f3a]">DAILY STREAK</div>
                  <div className="font-mono text-sm font-bold">{save.dailyStreak}d</div>
                </div>
              </div>

              {/* Next rank progress */}
              {nextRank && (
                <div className="p-3 bg-[#fef3c7] border-2 border-[#2a1d17] text-xs font-bold">
                  Next Rank: <span className="uppercase">{nextRank.title}</span> — need{' '}
                  {Math.max(0, nextRank.minXp - save.xp)} more XP &amp;{' '}
                  {Math.max(0, nextRank.minStars - save.totalStars)} more stars
                </div>
              )}

              {/* Rank Ladder */}
              <div className="space-y-2">
                {RANKS.map((r) => {
                  const unlocked = save.xp >= r.minXp && save.totalStars >= r.minStars;
                  const isCurrent = currentRank.id === r.id;
                  return (
                    <div
                      key={r.id}
                      className={`p-2.5 border-2 border-[#2a1d17] flex items-center justify-between gap-2 ${
                        isCurrent ? 'bg-[#fef08a]' : unlocked ? 'bg-[#dcfce7]' : 'bg-[#fffdf7] opacity-75'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className="w-3.5 h-3.5 border-2 border-[#2a1d17] shrink-0"
                          style={{ backgroundColor: r.color }}
                        />
                        <div>
                          <div className="font-bold text-sm text-[#2a1d17]">
                            {r.title} {isCurrent ? '(Current)' : ''}
                          </div>
                          <div className="text-[11px] text-[#5b4330]">Area: {r.areaUnlock}</div>
                        </div>
                      </div>
                      <div className="text-right font-mono text-[11px] font-bold text-[#4a3525]">
                        {r.minXp} XP · {r.minStars}★
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Reset Save with inline confirmation */}
              <div className="pt-2 border-t-2 border-[#2a1d17]/25 flex items-center justify-between gap-2">
                <span className="text-xs text-[#6b4f3a]">All progress saves locally on this device.</span>
                {confirmReset ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        onResetSave();
                        setConfirmReset(false);
                      }}
                      className="pixel-btn px-2.5 py-1 bg-[#ef4444] text-white text-xs font-bold"
                    >
                      YES, RESET
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="pixel-btn px-2.5 py-1 bg-[#fffdf7] text-[#2a1d17] text-xs font-bold"
                    >
                      CANCEL
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="pixel-btn px-2.5 py-1 bg-[#fffdf7] text-[#b91c1c] text-xs font-bold flex items-center gap-1"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> RESET
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
