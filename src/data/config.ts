import type {
  CaseTwist,
  ClueSpotId,
  LevelDef,
  LightingPreset,
  NamedStudentDef,
  RankDef,
  SeasonTheme,
  ShopItemDef,
  SkinDef,
} from '../types/rumorRun';

export const CLUE_SPOT_META: Record<ClueSpotId, { label: string; short: string; nx: number; ny: number }> = {
  notice_board: { label: 'Notice Board', short: 'BOARD', nx: 0.625, ny: 0.34 },
  cctv: { label: 'CCTV Room', short: 'CCTV', nx: 0.86, ny: 0.40 },
  canteen: { label: 'Canteen', short: 'CANTEEN', nx: 0.295, ny: 0.75 },
  library: { label: 'Library', short: 'LIBRARY', nx: 0.40, ny: 0.39 },
};

export const NAMED_STUDENTS: NamedStudentDef[] = [
  { id: 'priya', name: 'Priya', archetype: 'gossip', spriteKey: 'pinkGirl', hueRotate: 0, bio: 'Runs 3 gossip groups before breakfast.', hangout: 'Canteen Counter' },
  { id: 'rohan', name: 'Rohan', archetype: 'panic_kid', spriteKey: 'runnerBoy', hueRotate: 0, bio: 'Sprints the second his phone vibrates.', hangout: 'Front Row' },
  { id: 'kabir', name: 'Kabir', archetype: 'sleeper', spriteKey: 'hoodieGuy', hueRotate: 0, bio: 'Naps through every first lecture.', hangout: 'Window Row' },
  { id: 'meera', name: 'Meera', archetype: 'topper', spriteKey: 'pinkGirl', hueRotate: 195, bio: 'Always checks the official circular PDF.', hangout: 'Library Desk' },
  { id: 'vikram', name: 'Vikram', archetype: 'liar', spriteKey: 'hoodieGuy', hueRotate: 255, bio: 'Loves stirring chaos with fake names.', hangout: 'Back Door' },
  { id: 'anya', name: 'Anya', archetype: 'skeptic', spriteKey: 'pinkGirl', hueRotate: 32, bio: 'Never forwards anything without proof.', hangout: 'Notice Board' },
  { id: 'dev', name: 'Dev', archetype: 'normal', spriteKey: 'runnerBoy', hueRotate: 165, bio: 'Fest volunteer who hears hallway whispers.', hangout: 'Main Aisle' },
  { id: 'nina', name: 'Nina', archetype: 'gossip', spriteKey: 'pinkGirl', hueRotate: 300, bio: 'Knows every crush and rumor by noon.', hangout: 'Center Desks' },
  { id: 'arjun', name: 'Arjun', archetype: 'topper', spriteKey: 'hoodieGuy', hueRotate: 185, bio: 'Remembers exact timestamps & seats.', hangout: 'Board Front' },
  { id: 'zoya', name: 'Zoya', archetype: 'skeptic', spriteKey: 'runnerBoy', hueRotate: 45, bio: 'Checks CCTV logs whenever things get weird.', hangout: 'CCTV Corner' },
  { id: 'sam', name: 'Sam', archetype: 'liar', spriteKey: 'runnerBoy', hueRotate: 280, bio: 'Deflects blame with a confident smirk.', hangout: 'Right Aisle' },
  { id: 'tara', name: 'Tara', archetype: 'sleeper', spriteKey: 'pinkGirl', hueRotate: 120, bio: 'Draws doodles unless someone shouts.', hangout: 'Back Row' },
];

export const RANKS: RankDef[] = [
  { id: 'fresher', title: 'Fresher', minXp: 0, minStars: 0, color: '#64748b', areaUnlock: 'Main Classroom' },
  { id: 'class_rep', title: 'Class Rep', minXp: 250, minStars: 4, color: '#16a34a', areaUnlock: 'Canteen & Board' },
  { id: 'cr_pro', title: 'CR Pro', minXp: 650, minStars: 12, color: '#0284c7', areaUnlock: 'CCTV Wing' },
  { id: 'detective', title: 'Detective', minXp: 1300, minStars: 28, color: '#d97706', areaUnlock: 'Library Annex' },
  { id: 'dean', title: 'Dean', minXp: 2200, minStars: 50, color: '#7c3aed', areaUnlock: 'Full Campus' },
];

export const SKINS: SkinDef[] = [
  { id: 'classic_white', name: 'Classic Raglan', cost: 0, filter: 'none', desc: 'Your exact wavy brown hair pixel girl.' },
  { id: 'mint_varsity', name: 'Mint Varsity', cost: 120, filter: 'hue-rotate(115deg) saturate(1.15)', desc: 'Fresh green varsity tint.' },
  { id: 'gold_hoodie', name: 'Fest Gold', cost: 220, filter: 'sepia(0.35) saturate(1.45) brightness(1.04)', desc: 'Golden fest organizer vibe.' },
  { id: 'sunset_cardigan', name: 'Sunset Fit', cost: 340, filter: 'hue-rotate(-25deg) saturate(1.25)', desc: 'Warm evening study mood.' },
  { id: 'dean_blazer', name: 'Dean Edition', cost: 520, filter: 'hue-rotate(220deg) saturate(1.2)', desc: 'Royal campus authority.' },
];

export const SHOP_ITEMS: ShopItemDef[] = [
  { id: 'sprint_shoes', name: 'Sprint Shoes', cost: 90, desc: 'Run faster across aisles & recharge stamina quicker.', maxLevel: 3 },
  { id: 'better_megaphone', name: 'Better Megaphone', cost: 110, desc: 'Calms nearby red panic waves longer when triggered.', maxLevel: 3 },
  { id: 'bigger_notebook', name: 'Bigger Notebook', cost: 80, desc: 'Remember more clues side-by-side during a case.', maxLevel: 3 },
  { id: 'truth_helper', name: 'Truth Helper', cost: 140, desc: 'Forces the nearest student to spill the 100% truth once.', maxLevel: 3 },
];

export const LIGHTING_TINTS: Record<LightingPreset, { overlay: string; label: string; sunset: boolean }> = {
  morning: { overlay: 'rgba(255, 245, 214, 0.06)', label: 'Morning', sunset: false },
  noon: { overlay: 'rgba(255, 255, 255, 0.0)', label: 'Noon', sunset: false },
  golden: { overlay: 'rgba(245, 130, 45, 0.14)', label: 'Golden Hour', sunset: true },
  dusk: { overlay: 'rgba(84, 52, 118, 0.22)', label: 'Dusk', sunset: true },
  night: { overlay: 'rgba(20, 32, 68, 0.34)', label: 'Night', sunset: true },
};

const THEME_CYCLE: SeasonTheme[] = [
  'Orientation',
  'Internals',
  'Fest',
  'Lab Records',
  'Study Leave',
  'Finals',
];

const AREA_BY_SEMESTER = [
  'Classroom Block',
  'Canteen & Courtyard',
  'CCTV & Lab Wing',
  'Full Campus',
];

const LIGHTING_ORDER: LightingPreset[] = ['morning', 'noon', 'golden', 'dusk', 'night'];

/**
 * Generates 100 structured levels across 4 semesters (Years 1–4):
 * Each semester has 25 levels (16 themed weeks + Exam-week & Finale bosses).
 * Every 4th week is a Weekly Boss with 3 Sources spreading at once!
 */
export const ALL_LEVELS: LevelDef[] = Array.from({ length: 100 }, (_, idx) => {
  const level = idx + 1;
  const semester = Math.floor(idx / 25) + 1; // 1..4
  const localIdx = idx % 25; // 0..24
  const isWeeklyBoss = (localIdx + 1) % 4 === 0 && localIdx < 16;
  const isExam = localIdx >= 16;
  const isFinalBoss = localIdx === 24;
  const isBoss = isWeeklyBoss || isFinalBoss;

  const theme: SeasonTheme = isExam
    ? localIdx < 21
      ? 'Study Leave'
      : 'Finals'
    : THEME_CYCLE[Math.floor((localIdx / 16) * THEME_CYCLE.length) % THEME_CYCLE.length];

  let twist: CaseTwist = 'none';
  let sourceCount = 1;
  if (isBoss) {
    twist = 'boss_three';
    sourceCount = 3;
  } else if (semester >= 2 && localIdx % 5 === 2) {
    twist = 'two_sources';
    sourceCount = 2;
  } else if (semester >= 2 && localIdx % 5 === 3) {
    twist = 'framing';
  } else if (semester >= 3 && localIdx % 5 === 1) {
    twist = 'partly_true';
  } else if (semester >= 4 && localIdx % 4 === 1) {
    twist = 'friendly_source';
  }

  const weekLabel = isFinalBoss
    ? `Sem ${semester} Finals Boss`
    : isExam
      ? `Exam Day ${localIdx - 15}`
      : isWeeklyBoss
        ? `Week ${localIdx + 1} Boss`
        : `Week ${localIdx + 1}`;

  const title = isFinalBoss
    ? `Semester ${semester} Megastorm`
    : isWeeklyBoss
      ? `3-Source Chaos`
      : isExam
        ? `${theme} Leak`
        : `${theme} Rumor`;

  return {
    level,
    semester,
    weekLabel,
    isBoss,
    isExam,
    theme,
    title,
    twist,
    sourceCount,
    studentCount: Math.min(34, 16 + Math.floor(level / 5)),
    spreadSpeed: level === 1 ? 0.35 : Number((0.72 + level * 0.0085 + (isBoss ? 0.16 : 0)).toFixed(2)),
    questionsLimit: level === 1 ? 14 : Math.max(8, 12 - Math.floor(semester / 2) + (isBoss ? 3 : 0)),
    timeLimit: level === 1 ? 180 : Math.max(70, 108 - semester * 4 + (isBoss ? 22 : 0)),
    lighting: LIGHTING_ORDER[(semester + Math.floor(localIdx / 4)) % LIGHTING_ORDER.length],
    campusArea: AREA_BY_SEMESTER[semester - 1],
  };
});

export function getLevelDef(levelNum: number): LevelDef {
  return ALL_LEVELS.find((l) => l.level === levelNum) || ALL_LEVELS[0];
}

export function getRankForXpAndStars(xp: number, stars: number): RankDef {
  let current = RANKS[0];
  for (const r of RANKS) {
    if (xp >= r.minXp && stars >= r.minStars) current = r;
  }
  return current;
}

export function getNextRank(xp: number, stars: number): RankDef | null {
  for (const r of RANKS) {
    if (xp < r.minXp || stars < r.minStars) return r;
  }
  return null;
}

export function getTodayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function formatTime(sec: number): string {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
