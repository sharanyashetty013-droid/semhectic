import type { QuestSave, SkinDef, SkinId, TrailDef, TrailId, WorldId } from './types';

const SAVE_KEY = 'semhectic_campus_quest_v1';

export const SKIN_DEFS: SkinDef[] = [
  {
    id: 'sweater',
    name: 'White Sweater',
    starsRequired: 0,
    topColor: '#fff8ee',
    topShade: '#dfd0bc',
    accentColor: '#e87a64',
    desc: 'Classic morning hostel knitwear.',
  },
  {
    id: 'hoodie',
    name: 'Sunset Hoodie',
    starsRequired: 12,
    topColor: '#f59e56',
    topShade: '#c46c31',
    accentColor: '#ffe299',
    desc: 'Cozy zip hoodie unlocked at 12 stars.',
  },
  {
    id: 'kurta',
    name: 'Fest Kurta',
    starsRequired: 30,
    topColor: '#50c4a8',
    topShade: '#2d8d78',
    accentColor: '#ffd166',
    desc: 'Crisp teal kurta unlocked at 30 stars.',
  },
];

export const TRAIL_DEFS: TrailDef[] = [
  {
    id: 'pearl',
    name: 'Warm Pearl',
    starsRequired: 0,
    color: 'rgba(255, 245, 224, 0.65)',
    glow: '#ffe2b0',
  },
  {
    id: 'gold',
    name: 'Golden Hour',
    starsRequired: 18,
    color: 'rgba(255, 198, 92, 0.72)',
    glow: '#ffb84d',
  },
  {
    id: 'sky',
    name: 'Electric Sky',
    starsRequired: 40,
    color: 'rgba(99, 205, 255, 0.72)',
    glow: '#63c5ff',
  },
];

export function createDefaultSave(): QuestSave {
  return {
    unlockedLevel: 1,
    levels: {},
    selectedSkin: 'sweater',
    selectedTrail: 'pearl',
    muted: false,
    volume: 0.65,
    introSeen: false,
    worldStories: {},
  };
}

export function loadQuestSave(): QuestSave {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return createDefaultSave();
    const parsed = JSON.parse(raw) as Partial<QuestSave>;
    return {
      ...createDefaultSave(),
      ...parsed,
      levels: parsed.levels && typeof parsed.levels === 'object' ? parsed.levels : {},
      worldStories: parsed.worldStories && typeof parsed.worldStories === 'object' ? parsed.worldStories : {},
    };
  } catch {
    return createDefaultSave();
  }
}

export function writeQuestSave(save: QuestSave): void {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  } catch {
    // Ignore storage quota restrictions
  }
}

export function getTotalStars(save: QuestSave): number {
  return Object.values(save.levels).reduce((sum, rec) => sum + (rec?.stars || 0), 0);
}

export function getWorldStars(save: QuestSave, worldId: WorldId): number {
  const start = (worldId - 1) * 10 + 1;
  let total = 0;
  for (let i = start; i < start + 10; i++) {
    total += save.levels[i]?.stars || 0;
  }
  return total;
}

export function isWorldComplete(save: QuestSave, worldId: WorldId): boolean {
  const last = worldId * 10;
  return (save.levels[last]?.stars || 0) >= 1;
}

export function getSkinDef(id: SkinId): SkinDef {
  return SKIN_DEFS.find((s) => s.id === id) || SKIN_DEFS[0];
}

export function getTrailDef(id: TrailId): TrailDef {
  return TRAIL_DEFS.find((t) => t.id === id) || TRAIL_DEFS[0];
}
