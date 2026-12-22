export type WorldId = 1 | 2 | 3 | 4 | 5;

export type ScreenMode =
  | 'LOADING'
  | 'INTRO'
  | 'TITLE'
  | 'MAP'
  | 'LEVEL_INTRO'
  | 'PLAYING'
  | 'PAUSED'
  | 'LEVEL_CLEAR'
  | 'LEVEL_FAIL';

export type SkinId = 'sweater' | 'hoodie' | 'kurta';
export type TrailId = 'pearl' | 'gold' | 'sky';

export type Direction = 'down' | 'up' | 'left' | 'right';

export type CollectibleKind =
  | 'books'
  | 'keys'
  | 'chai'
  | 'charger'
  | 'lanyard'
  | 'samosa'
  | 'dosa'
  | 'puff'
  | 'maggi'
  | 'juice'
  | 'page'
  | 'machine'
  | 'focus'
  // Place-themed decoy / wrong items to avoid
  | 'slipper'
  | 'sock'
  | 'gossip_mag'
  | 'meme_note'
  | 'burnt_toast'
  | 'empty_plate'
  | 'phone_distract'
  | 'standby_mac';

export interface WorldPalette {
  id: WorldId;
  name: string;
  tagline: string;
  skyTop: string;
  skyBottom: string;
  hillFar: string;
  hillNear: string;
  cloud: string;
  groundBase: string;
  groundAlt: string;
  pathColor: string;
  pathEdge: string;
  wallTop: string;
  wallFront: string;
  wallSide: string;
  windowGlow: string;
  accent: string;
  ambientOverlay: string;
  vignetteColor: string;
  weather: 'motes' | 'sun' | 'dust' | 'neon' | 'mist';
  goalLabel: string;
}

export interface BuildingBlock {
  x: number;
  y: number;
  w: number;
  h: number;
  roofH: number; // height of tall front face in 2.5D
  label?: string;
  kind: 'hostel' | 'canteen' | 'library' | 'lab' | 'hall' | 'shelf' | 'desk' | 'bench' | 'pillar' | 'tree' | 'bed';
  colorTop?: string;
  colorFront?: string;
}

export interface CollectibleItem {
  id: string;
  kind: CollectibleKind;
  label: string;
  x: number;
  y: number;
  baseX?: number;
  baseY?: number;
  driftAmp?: number;
  driftPhase?: number;
  collected: boolean;
  isTarget: boolean; // ONLY target items belong on this place's checklist
  decoyCooldown?: number;
  requiresInteract?: boolean; // Lab machines need E/Space nearby
  fixProgress?: number; // 0..1 visual pulse
}

export interface CampusNpc {
  id: string;
  name: string;
  x: number;
  y: number;
  shirt: string;
  hair: string;
  skin: string;
  quote: string;
}

export type PowerUpKind = 'speed_chai' | 'headphones';

export interface PowerUpItem {
  id: string;
  kind: PowerUpKind;
  label: string;
  x: number;
  y: number;
  collected: boolean;
}

export interface FloorZone {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'messy' | 'silent' | 'panic' | 'carpet';
}

export interface RoommateHazard {
  kind: 'roommate';
  x: number;
  y: number;
  r: number;
  tossTimer: number;
  tossPeriod: number;
  telegraph: number;
}

export interface CrowdHazard {
  kind: 'crowd';
  x: number;
  y: number;
  vx: number;
  vy: number;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  r: number;
  color: string;
  hair: string;
  isTrolley?: boolean;
  telegraph: number;
  pauseTimer: number;
}

export interface LibrarianHazard {
  kind: 'librarian';
  x: number;
  y: number;
  baseAngle: number;
  sweepRange: number;
  sweepSpeed: number;
  coneLength: number;
  coneHalfAngle: number;
  angle: number;
  alert: number; // 0..1
}

export interface SparkWireHazard {
  kind: 'spark';
  x: number;
  y: number;
  w: number;
  h: number;
  period: number;
  phase: number;
  active: boolean;
  telegraph: boolean;
}

export interface RobotVacHazard {
  kind: 'robovac';
  x: number;
  y: number;
  waypoints: Array<{ x: number; y: number }>;
  targetIdx: number;
  speed: number;
  r: number;
}

export interface BossPaper {
  active: boolean;
  x: number;
  y: number;
  baseY: number;
  hp: number; // lowered by focus orbs
  maxHp: number;
  fireTimer: number;
  telegraph: number;
  stunTimer: number;
  hitFlash: number;
}

export interface Projectile {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  glyph: string;
  life: number;
  color: string;
}

export type AnyHazard =
  | RoommateHazard
  | CrowdHazard
  | LibrarianHazard
  | SparkWireHazard
  | RobotVacHazard;

export interface ChecklistEntry {
  id: string;
  kind: CollectibleKind;
  label: string;
  collected: boolean;
}

export interface LevelDef {
  number: number; // 1..50
  worldId: WorldId;
  localIndex: number; // 1..10
  title: string;
  orderHint: string; // e.g., "HOSTEL KIT" or "FRIENDS' ORDER"
  worldW: number;
  worldH: number;
  spawnX: number;
  spawnY: number;
  exitX: number;
  exitY: number;
  exitLabel: string;
  timeLimit: number; // seconds (generous 60..90s)
  starTime: number; // target seconds for 3rd star
  goalCount: number;
  interactRequired: boolean;
  hasDeadlineRing?: boolean;
  isBoss?: boolean;
  buildings: BuildingBlock[];
  zones: FloorZone[];
  items: CollectibleItem[];
  npcs: CampusNpc[];
  powerUps: PowerUpItem[];
  hazards: AnyHazard[];
}

export interface LevelRecord {
  stars: number; // 0..3
  bestTime: number | null;
  fails: number;
}

export interface QuestSave {
  unlockedLevel: number; // 1..50
  levels: Record<number, LevelRecord>;
  selectedSkin: SkinId;
  selectedTrail: TrailId;
  muted: boolean;
  volume: number; // 0..1
  introSeen: boolean;
  worldStories: Partial<Record<WorldId, string>>;
}

export interface SkinDef {
  id: SkinId;
  name: string;
  starsRequired: number;
  topColor: string;
  topShade: string;
  accentColor: string;
  desc: string;
}

export interface TrailDef {
  id: TrailId;
  name: string;
  starsRequired: number;
  color: string;
  glow: string;
}

export interface HudSnapshot {
  levelNumber: number;
  worldId: WorldId;
  worldName: string;
  levelTitle: string;
  orderHint: string;
  checklist: ChecklistEntry[];
  hearts: number;
  maxHearts: number;
  heartPopKey: number;
  collected: number;
  totalItems: number;
  wrongGrabs: number;
  timeLeft: number;
  timeLimit: number;
  elapsed: number;
  dashReady: number; // 0..1
  crouching: boolean;
  inSilentZone: boolean;
  exitUnlocked: boolean;
  nearInteractLabel: string | null;
  bossHp: number;
  bossMaxHp: number;
  isBoss: boolean;
  streak: number;
  peeksLeft: number;
  peekTimer: number;
  speedBoostTimer: number;
  quietShieldTimer: number;
  toast: string | null;
}

export interface LevelClearResult {
  levelNumber: number;
  worldId: WorldId;
  worldName: string;
  levelTitle: string;
  timeSec: number;
  starTime: number;
  starsEarned: number; // 1..3
  noDamage: boolean;
  underTime: boolean;
  worldCompleted: boolean;
  newTotalStars: number;
}

export interface LevelFailResult {
  levelNumber: number;
  worldId: WorldId;
  worldName: string;
  levelTitle: string;
  reason: string;
  failCount: number;
}
