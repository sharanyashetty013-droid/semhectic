import type { PlayerSave, StudentTrustRecord } from '../types/rumorRun';
import { NAMED_STUDENTS, getTodayKey } from '../data/config';

const STORAGE_KEY = 'semhectic_source_hunt_v1';

function buildInitialTrust(): Record<string, StudentTrustRecord> {
  const map: Record<string, StudentTrustRecord> = {};
  NAMED_STUDENTS.forEach((s) => {
    map[s.id] = {
      trust: s.archetype === 'topper' ? 60 : s.archetype === 'liar' ? 30 : 45,
      met: false,
      helpedCount: 0,
      wrongAccuseCount: 0,
      note: s.bio,
    };
  });
  return map;
}

export function createDefaultSave(): PlayerSave {
  return {
    xp: 0,
    coins: 50,
    totalStars: 0,
    unlockedLevel: 1,
    levelResults: {},
    wins: 0,
    losses: 0,
    streak: 0,
    bestStreak: 0,
    perfectFirstAccuse: 0,
    dailyHistory: {},
    dailyStreak: 0,
    ownedSkins: ['classic_white'],
    equippedSkin: 'classic_white',
    shopLevels: {
      sprint_shoes: 0,
      better_megaphone: 0,
      bigger_notebook: 0,
      truth_helper: 0,
    },
    studentTrust: buildInitialTrust(),
    muted: false,
    seenCaseIds: [],
  };
}

export function loadSave(): PlayerSave {
  const fallback = createDefaultSave();
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const p = JSON.parse(raw) as Partial<PlayerSave>;
    return {
      ...fallback,
      ...p,
      ownedSkins: Array.isArray(p.ownedSkins) && p.ownedSkins.length > 0 ? p.ownedSkins : ['classic_white'],
      shopLevels: { ...fallback.shopLevels, ...(p.shopLevels || {}) },
      studentTrust: { ...fallback.studentTrust, ...(p.studentTrust || {}) },
      levelResults: p.levelResults || {},
      dailyHistory: p.dailyHistory || {},
      seenCaseIds: Array.isArray(p.seenCaseIds) ? p.seenCaseIds.slice(-30) : [],
    };
  } catch {
    return fallback;
  }
}

export function writeSave(save: PlayerSave): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
  } catch {
    // Ignore storage quota issues
  }
}

export function computeTotalStars(results: PlayerSave['levelResults']): number {
  return Object.values(results).reduce((sum, r) => sum + (r.stars || 0), 0);
}

export function computeDailyStreak(history: PlayerSave['dailyHistory'], today = getTodayKey()): number {
  let streak = 0;
  const cursor = new Date(`${today}T12:00:00`);
  for (let i = 0; i < 365; i++) {
    const key = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, '0')}-${String(cursor.getDate()).padStart(2, '0')}`;
    if (history[key]) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else if (i === 0) {
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

export function resetSave(): PlayerSave {
  const fresh = createDefaultSave();
  writeSave(fresh);
  return fresh;
}
