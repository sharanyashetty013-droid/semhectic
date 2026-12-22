export type RumorTruth = 'FALSE' | 'TRUE' | 'PARTIAL';

export type ClueSpotId = 'notice_board' | 'cctv' | 'canteen' | 'library';

export type SeasonTheme =
  | 'Orientation'
  | 'Internals'
  | 'Fest'
  | 'Lab Records'
  | 'Study Leave'
  | 'Finals';

export type LightingPreset = 'morning' | 'noon' | 'golden' | 'dusk' | 'night';

export type StudentArchetype =
  | 'normal'
  | 'gossip'
  | 'panic_kid'
  | 'topper'
  | 'sleeper'
  | 'liar'
  | 'skeptic';

export type StudentBeliefState = 'neutral' | 'believer' | 'informed';

export type CaseTwist = 'none' | 'two_sources' | 'framing' | 'partly_true' | 'friendly_source' | 'boss_three';

export type RankId = 'fresher' | 'class_rep' | 'cr_pro' | 'detective' | 'dean';

export type SkinId = 'classic_white' | 'mint_varsity' | 'gold_hoodie' | 'sunset_cardigan' | 'dean_blazer';

export type ShopItemId = 'sprint_shoes' | 'better_megaphone' | 'bigger_notebook' | 'truth_helper';

export type GameScreen = 'LOADING' | 'TITLE' | 'INTRO' | 'PLAYING' | 'PAUSED' | 'ENDED';

export interface NamedStudentDef {
  id: string;
  name: string;
  archetype: StudentArchetype;
  spriteKey: 'pinkGirl' | 'runnerBoy' | 'hoodieGuy';
  hueRotate: number;
  bio: string;
  hangout: string;
}

export interface RumorCase {
  id: string;
  title: string;
  theme: SeasonTheme;
  rumorText: string;
  truth: RumorTruth;
  truthSummary: string;
  motive: string;
  twist: CaseTwist;
  sourceCount: number; // 1 normal, 2 tricky, 3 boss
  mutations: [string, string, string];
  clueSpots: Record<ClueSpotId, string>;
  archetypeQuotes: {
    gossip: string;
    liar: string;
    topper: string;
    sleeper: string;
    panic_kid: string;
    skeptic: string;
  };
  generatedBy?: 'gemini' | 'fallback';
  isDaily?: boolean;
  dailyDate?: string;
}

export interface LevelDef {
  level: number; // 1..100
  semester: number; // 1..4
  weekLabel: string;
  isBoss: boolean;
  isExam: boolean;
  theme: SeasonTheme;
  title: string;
  twist: CaseTwist;
  sourceCount: number;
  studentCount: number;
  spreadSpeed: number;
  questionsLimit: number;
  timeLimit: number;
  lighting: LightingPreset;
  campusArea: string;
}

export interface ClueEntry {
  id: string;
  from: string;
  text: string;
  kind: 'student' | 'spot' | 'helper' | 'wrong_accuse';
  reliable: boolean;
  ts: string;
}

export interface ChainLink {
  fromName: string;
  toName: string;
  fromNx: number;
  fromNy: number;
  toNx: number;
  toNy: number;
  isSource: boolean;
  where: string;
}

export interface RankDef {
  id: RankId;
  title: string;
  minXp: number;
  minStars: number;
  color: string;
  areaUnlock: string;
}

export interface SkinDef {
  id: SkinId;
  name: string;
  cost: number;
  filter: string;
  desc: string;
}

export interface ShopItemDef {
  id: ShopItemId;
  name: string;
  cost: number;
  desc: string;
  maxLevel: number;
}

export type PowerUpType = 'chai' | 'sneakers' | 'megaphone';

export interface RumorFeedItem {
  id: string;
  who: string;
  text: string;
  stage: number;
  ts: string;
}

export interface BuildingDangerState {
  id: 'hostel' | 'library';
  label: string;
  pct: number; // 0..100
  infected: boolean;
}

export interface HudSnapshot {
  panicPct: number;
  believers: number;
  informed: number;
  totalStudents: number;
  questionsLeft: number;
  questionsMax: number;
  questionsUsed: number;
  checkedSpotsCount: number;
  timeLeft: number;
  sourcesFound: number;
  sourcesTotal: number;
  wrongAccusations: number;
  megaphoneCd: number;
  megaphoneMaxCd: number;
  helperUsesLeft: number;
  nearbyStudent: { id: string; name: string; archetype: StudentArchetype; state: StudentBeliefState; talked: boolean; stunned: boolean } | null;
  nearbySpot: { id: ClueSpotId; label: string; checked: boolean } | null;
  clues: ClueEntry[];
  chainNotes: Array<{ from: string; to: string; reliable: boolean }>;
  sourceConfessed: boolean;
  maxNotebookSlots: number;
  stamina: number;
  slideCd: number;
  slideMaxCd: number;
  combo: number;
  comboTimerPct: number;
  speedBoostLeft: number;
  lastBanner: string | null;
  rumorFeed: RumorFeedItem[];
  dangerBuildings: BuildingDangerState[];
  isVictoryReveal: boolean;
}

export interface EndSummary {
  won: boolean;
  reason: 'all_sources_found' | 'panic_full' | 'time_up';
  levelDef: LevelDef;
  rumorCase: RumorCase;
  isDaily: boolean;
  stars: number;
  timeTaken: number;
  questionsUsed: number;
  accusationsTotal: number;
  wrongAccusations: number;
  panicSavedPct: number;
  sourceNames: string[];
  chainLinks: ChainLink[];
  xpEarned: number;
  coinsEarned: number;
  previousRank: RankDef;
  newRank: RankDef;
  leveledUp: boolean;
  seniorRecap: string;
  shareText?: string;
  trustChanges: Array<{ name: string; delta: number }>;
}

export interface DailyRecord {
  date: string;
  title: string;
  won: boolean;
  stars: number;
  timeTaken: number;
  accusations: number;
  shareText: string;
}

export interface StudentTrustRecord {
  trust: number; // 0..100
  met: boolean;
  helpedCount: number;
  wrongAccuseCount: number;
  note: string;
}

export interface PlayerSave {
  xp: number;
  coins: number;
  totalStars: number;
  unlockedLevel: number; // 1..100
  levelResults: Record<number, { stars: number; bestTime: number; won: boolean }>;
  wins: number;
  losses: number;
  streak: number;
  bestStreak: number;
  perfectFirstAccuse: number;
  dailyHistory: Record<string, DailyRecord>;
  dailyStreak: number;
  ownedSkins: SkinId[];
  equippedSkin: SkinId;
  shopLevels: Record<ShopItemId, number>;
  studentTrust: Record<string, StudentTrustRecord>;
  muted: boolean;
  seenCaseIds: string[];
}
