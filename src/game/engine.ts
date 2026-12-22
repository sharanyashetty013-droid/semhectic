import type {
  BuildingDangerState,
  ChainLink,
  ClueEntry,
  ClueSpotId,
  HudSnapshot,
  LevelDef,
  PowerUpType,
  RumorCase,
  RumorFeedItem,
  SkinDef,
  StudentArchetype,
  StudentBeliefState,
} from '../types/rumorRun';
import { CLUE_SPOT_META, NAMED_STUDENTS } from '../data/config';
import { CAMPUS_BUILDINGS, clampToWalkableCampus, drawFlatCampus } from './flatCampus';
import { loadExactAssets } from './assetSprites';
import {
  drawPlayerSprite,
  drawStudentSprite,
  type Direction,
  type StudentAppearance,
} from './sprites';
import {
  setMusicPanic,
  sfxBuildingDanger,
  sfxCatch,
  sfxConvert,
  sfxFail,
  sfxFootstep,
  sfxGasp,
  sfxHeartbeat,
  sfxMegaphone,
  sfxPhonePing,
  sfxPowerUp,
  sfxProofFound,
  sfxSlide,
  sfxVerifyPulse,
  startMusicLoop,
  stopMusicLoop,
} from './sound';

interface Student {
  id: string;
  name: string;
  isNamed: boolean;
  archetype: StudentArchetype;
  app: StudentAppearance;
  nx: number;
  ny: number;
  tx: number;
  ty: number;
  speed: number;
  state: StudentBeliefState;
  isSource: boolean;
  exposed: boolean;
  toldById: string | null;
  toldByName: string | null;
  toldWhere: string;
  walkPhase: number;
  waitTimer: number;
  spreadCooldown: number;
  resistTimer: number;
  panicAngle: number;
  zigzagTimer: number;
  zigzagSign: number;
  stunTimer: number;
  phonePingTimer: number;
  speech: string;
  speechTimer: number;
  speechTone: 'rumor' | 'truth' | 'neutral';
  mutationStage: number;
  isSitting: boolean;
  facingLeft: boolean;
  talked: boolean;
  trust: number;
  idleAnim: 'none' | 'stretch' | 'phone' | 'laugh';
  bounceTimer: number;
  dustTimer: number;
}

interface PowerUpEntity {
  id: string;
  type: PowerUpType;
  nx: number;
  ny: number;
  active: boolean;
  respawnTimer: number;
  bobPhase: number;
}

interface WaveRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  lineWidth: number;
  life: number;
  maxLife: number;
  isRumor?: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
}

interface FloatingPopup {
  x: number;
  y: number;
  text: string;
  color: string;
  bg: string;
  life: number;
  maxLife: number;
  scale: number;
}

interface SpreadLine {
  fromId: string;
  toId: string;
  life: number;
  maxLife: number;
}

interface AnswerArrow {
  fromId: string;
  toId: string;
  label: string;
  reliable: boolean;
  life: number;
  maxLife: number;
}

export interface EngineCallbacks {
  onHudUpdate: (snapshot: HudSnapshot) => void;
  onStudentMet: (studentId: string) => void;
  onGameEnd: (payload: {
    won: boolean;
    reason: 'all_sources_found' | 'panic_full' | 'time_up';
    timeTaken: number;
    questionsUsed: number;
    accusationsTotal: number;
    wrongAccusations: number;
    panicSavedPct: number;
    sourceNames: string[];
    chainLinks: ChainLink[];
    wronglyAccusedIds: string[];
    helpedStudentIds: string[];
  }) => void;
}

export interface EngineConfig {
  levelDef: LevelDef;
  rumorCase: RumorCase;
  skin: SkinDef;
  sprintLevel: number; // 0..3
  megaphoneLevel: number; // 0..3
  notebookLevel: number; // 0..3
  helperLevel: number; // 0..3
  trustMap: Record<string, number>;
  attractMode?: boolean;
}

const FLOOR_MIN_X = 0.05;
const FLOOR_MAX_X = 0.95;
const FLOOR_MIN_Y = 0.18;
const FLOOR_MAX_Y = 0.90;

const WAYPOINTS: Array<{ nx: number; ny: number; sit?: boolean; zone: string }> = [
  { nx: 0.14, ny: 0.38, zone: 'outside Hostel' },
  { nx: 0.14, ny: 0.49, zone: 'on West Path' },
  { nx: 0.28, ny: 0.48, zone: 'by the Crossroads' },
  { nx: 0.40, ny: 0.40, zone: 'outside Library' },
  { nx: 0.48, ny: 0.48, zone: 'center Path' },
  { nx: 0.62, ny: 0.35, zone: 'by Notice Board' },
  { nx: 0.63, ny: 0.48, zone: 'east Main Path' },
  { nx: 0.86, ny: 0.41, zone: 'outside CCTV Room' },
  { nx: 0.87, ny: 0.49, zone: 'far East Path' },
  { nx: 0.29, ny: 0.74, sit: true, zone: 'outside Canteen' },
  { nx: 0.39, ny: 0.76, zone: 'south Path' },
  { nx: 0.50, ny: 0.68, zone: 'Center Plaza' },
  { nx: 0.50, ny: 0.84, zone: 'South Plaza' },
  { nx: 0.67, ny: 0.66, zone: 'on the Ground' },
  { nx: 0.76, ny: 0.74, zone: 'middle Ground' },
  { nx: 0.85, ny: 0.65, zone: 'east Ground' },
  { nx: 0.83, ny: 0.82, zone: 'south Ground' },
  { nx: 0.34, ny: 0.60, zone: 'west Lawn' },
];

const POWERUP_SPAWNS: Array<{ id: string; type: PowerUpType; nx: number; ny: number }> = [
  { id: 'pu_chai', type: 'chai', nx: 0.30, ny: 0.50 },
  { id: 'pu_sneakers', type: 'sneakers', nx: 0.72, ny: 0.73 },
  { id: 'pu_mega', type: 'megaphone', nx: 0.64, ny: 0.49 },
];

function getNearestZone(nx: number, ny: number): string {
  let best = 'middle plaza';
  let bestD = 999;
  for (const wp of WAYPOINTS) {
    const d = Math.hypot(wp.nx - nx, wp.ny - ny);
    if (d < bestD) {
      bestD = d;
      best = wp.zone;
    }
  }
  return best;
}

export class SourceHuntEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private callbacks: EngineCallbacks;
  private config: EngineConfig;

  private rafId: number | null = null;
  private lastTs = 0;
  private elapsed = 0;
  private paused = false;
  private ended = false;
  private attractMode = false;

  // Player velocity-based movement & action chase feel
  private pnx = 0.5;
  private pny = 0.73;
  private pvx = 0;
  private pvy = 0;
  private pDir: Direction = 'right';
  private pWalkPhase = 0;
  private pMoving = false;
  private pRunning = false;
  private stamina = 100;
  private slideTimer = 0;
  private slideCd = 0;
  private readonly slideMaxCd = 2.4;
  private slideDirX = 1;
  private slideDirY = 0;
  private stepSoundTimer = 0;
  private dustTimer = 0;

  // Combo & power-ups
  private combo = 0;
  private comboTimer = 0;
  private readonly comboMaxTime = 9.0;
  private speedBoostLeft = 0;
  private powerUps: PowerUpEntity[] = [];

  // Investigation state
  private questionsLeft = 10;
  private questionsMax = 10;
  private timeLeft = 95;
  private sourcesTotal = 1;
  private sourcesFound = 0;
  private wrongAccusations = 0;
  private accusationsTotal = 0;
  private panicBoost = 0;
  private panicFreezeTimer = 0;
  private megaphoneCd = 0;
  private megaphoneMaxCd = 15;
  private helperUsesLeft = 1;
  private maxNotebookSlots = 5;
  private clues: ClueEntry[] = [];
  private chainNotes: Array<{ from: string; to: string; reliable: boolean }> = [];
  private rumorFeed: RumorFeedItem[] = [];
  private checkedSpots = new Set<ClueSpotId>();
  private chainLinks: ChainLink[] = [];
  private wronglyAccusedIds: string[] = [];
  private helpedStudentIds = new Set<string>();
  private lastBanner: string | null = null;
  private bannerTimer = 0;
  private startGrace = 0.9;
  private startedSpread = false;

  // Danger buildings (Hostel & Library)
  private buildingDanger: Record<'hostel' | 'library', { pct: number; infected: boolean }> = {
    hostel: { pct: 0, infected: false },
    library: { pct: 0, infected: false },
  };

  // Inputs
  private keys = new Set<string>();
  private joystickVec = { x: 0, y: 0 };
  private touchSprint = false;
  private tapTarget: { nx: number; ny: number } | null = null;

  // World entities & FX
  private students: Student[] = [];
  private waves: WaveRing[] = [];
  private particles: Particle[] = [];
  private popups: FloatingPopup[] = [];
  private spreadLines: SpreadLine[] = [];
  private answerArrows: AnswerArrow[] = [];
  private leaves: Array<{ x: number; y: number; vx: number; vy: number; size: number; color: string; sway: number }> = [];
  private birds: Array<{ x: number; y: number; vx: number; vy: number; wing: number }> = [];
  private attractPulseTimer = 1.6;
  private heartbeatTimer = 1.4;
  private globalSpreadTimer = 4.0;
  private pointerTargetId: string | null = null;
  private sourceConfessed = false;
  private lastPanicMilestone = 0;

  // Signature moments FX
  private hitstopTimer = 0;
  private catchZoomTimer = 0;
  private catchZoomTarget: { nx: number; ny: number } | null = null;
  private spotlightTimer = 0;
  private spotlightMax = 1.25;
  private spotlightStudentId: string | null = null;
  private previewAccuseStudentId: string | null = null;
  private victoryRevealTimer = 0;
  private victoryRevealMax = 1.9;
  private pendingEndPayload: Parameters<EngineCallbacks['onGameEnd']>[0] | null = null;

  private shakeTimer = 0;
  private shakeIntensity = 0;
  private hudTimer = 0;
  private viewW = 1024;
  private viewH = 640;

  constructor(canvas: HTMLCanvasElement, config: EngineConfig, callbacks: EngineCallbacks) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D unavailable');
    this.ctx = ctx;
    this.config = config;
    this.callbacks = callbacks;
    this.attractMode = Boolean(config.attractMode);

    this.questionsMax = config.levelDef.questionsLimit;
    this.questionsLeft = config.levelDef.questionsLimit;
    this.timeLeft = config.levelDef.timeLimit;
    this.sourcesTotal = Math.max(1, config.rumorCase.sourceCount);
    this.megaphoneMaxCd = Math.max(9, 16 - config.megaphoneLevel * 2);
    this.helperUsesLeft = 1 + Math.min(2, config.helperLevel);
    this.maxNotebookSlots = 4 + config.notebookLevel * 2;

    this.powerUps = POWERUP_SPAWNS.map((p, idx) => ({
      ...p,
      active: true,
      respawnTimer: 0,
      bobPhase: idx * 1.4,
    }));

    void loadExactAssets();
    this.spawnStudents(config.levelDef.studentCount);

    // Seed initial rumor feed entry
    this.pushRumorFeed('Unknown', config.rumorCase.rumorText, 0);

    // Ambient drifting golden leaves & gliding birds
    this.leaves = Array.from({ length: 16 }, (_, i) => ({
      x: (i * 0.07 + 0.03) % 1,
      y: (i * 0.13 + 0.08) % 1,
      vx: 0.018 + (i % 4) * 0.006,
      vy: 0.01 + (i % 3) * 0.004,
      size: i % 2 === 0 ? 4 : 3,
      color: i % 3 === 0 ? '#d97706' : i % 3 === 1 ? '#f59e0b' : '#b45309',
      sway: i * 1.15,
    }));
    this.birds = Array.from({ length: 4 }, (_, i) => ({
      x: 0.18 + i * 0.24,
      y: 0.15 + (i % 3) * 0.2,
      vx: 0.044 + i * 0.009,
      vy: i % 2 === 0 ? -0.003 : 0.004,
      wing: i * 1.6,
    }));

    this.resize();
    if (!this.attractMode) {
      startMusicLoop();
    }
  }

  private pushRumorFeed(who: string, text: string, stage: number) {
    const mins = Math.floor(this.timeLeft / 60);
    const secs = Math.floor(this.timeLeft % 60);
    const ts = `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    this.rumorFeed = [
      { id: `rf-${Date.now()}-${Math.random()}`, who, text, stage, ts },
      ...this.rumorFeed.filter((r) => r.text !== text || r.who !== who),
    ].slice(0, 4);
  }

  private spawnPopup(x: number, y: number, text: string, color = '#311b36', bg = '#ffbe3d', scale = 1) {
    this.popups.push({
      x,
      y,
      text,
      color,
      bg,
      life: 0.95,
      maxLife: 0.95,
      scale,
    });
  }

  private toScreen(nx: number, ny: number) {
    return { x: nx * this.viewW, y: ny * this.viewH };
  }

  private depthScale(_ny: number): number {
    return this.viewW < 640 ? 0.62 : 0.78;
  }

  private spawnStudents(count: number) {
    this.students = [];
    const total = Math.max(NAMED_STUDENTS.length, count);

    const lvlNum = this.config.levelDef.level;
    let liarCount = 0;

    for (let i = 0; i < total; i++) {
      const wp = WAYPOINTS[i % WAYPOINTS.length];
      const nextWp = WAYPOINTS[(i * 5 + 3) % WAYPOINTS.length];
      const named = i < NAMED_STUDENTS.length ? NAMED_STUDENTS[i] : null;
      let archetype: StudentArchetype = named
        ? named.archetype
        : (['normal', 'gossip', 'panic_kid', 'sleeper'] as StudentArchetype[])[i % 4];

      // Gradual cast difficulty: Lv 1 = no liars/sleepers, Lv 2 = max 1 liar, Lv 3+ = full cast
      if (lvlNum === 1) {
        if (archetype === 'liar' || archetype === 'sleeper') archetype = 'normal';
      } else if (lvlNum === 2) {
        if (archetype === 'sleeper') archetype = 'normal';
        if (archetype === 'liar') {
          if (liarCount >= 1) archetype = 'normal';
          else liarCount++;
        }
      }

      const spriteKey = named
        ? named.spriteKey
        : (['hoodieGuy', 'runnerBoy', 'pinkGirl'] as const)[i % 3];
      const hueRotate = named ? named.hueRotate : ((i * 53) % 160) - 80;

      const clusterCenters = [
        { nx: 0.14, ny: 0.42 },
        { nx: 0.40, ny: 0.42 },
        { nx: 0.63, ny: 0.40 },
        { nx: 0.85, ny: 0.44 },
        { nx: 0.31, ny: 0.72 },
        { nx: 0.72, ny: 0.68 },
      ];
      const cc = clusterCenters[i % clusterCenters.length];
      const ang = (i * 2.399) % (Math.PI * 2);
      const rad = 0.025 + (i % 3) * 0.022;
      const pos = clampToWalkableCampus(cc.nx + Math.cos(ang) * rad, cc.ny + Math.sin(ang) * rad * 0.75);

      const baseSpd =
        archetype === 'gossip' ? 0.095 :
        archetype === 'panic_kid' ? 0.108 :
        archetype === 'topper' ? 0.02 :
        archetype === 'sleeper' ? 0.014 :
        0.064;
      const spd = baseSpd * (0.9 + ((i * 19) % 24) / 100);
      const idleModes: Array<'none' | 'stretch' | 'phone' | 'laugh'> = ['phone', 'laugh', 'stretch', 'none'];

      this.students.push({
        id: named ? named.id : `bg_${i}`,
        name: named ? named.name : `Student ${i - NAMED_STUDENTS.length + 1}`,
        isNamed: Boolean(named),
        archetype,
        app: {
          spriteKey,
          hueRotate,
          scale: 0.82 + ((i * 17) % 34) / 100,
          facingLeft: i % 2 === 0,
          skin: '#f6d0b1',
          hair: '#4a2c1d',
          shirt: '#3b82f6',
        },
        nx: pos.nx,
        ny: pos.ny,
        tx: nextWp.nx,
        ty: nextWp.ny,
        speed: spd,
        state: 'neutral',
        isSource: false,
        exposed: false,
        toldById: null,
        toldByName: null,
        toldWhere: wp.zone,
        walkPhase: i * 0.7,
        waitTimer: wp.sit ? 1.4 + (i % 3) * 0.6 : 0.4 + Math.random() * 1.2,
        spreadCooldown: 0.6 + Math.random() * 0.8,
        resistTimer: archetype === 'topper' ? 1.3 : archetype === 'skeptic' ? 1.9 : 0.35,
        panicAngle: Math.random() * Math.PI * 2,
        zigzagTimer: 0.35 + Math.random() * 0.5,
        zigzagSign: i % 2 === 0 ? 1 : -1,
        stunTimer: 0,
        phonePingTimer: 0,
        speech: '',
        speechTimer: 0,
        speechTone: 'neutral',
        mutationStage: 0,
        isSitting: Boolean(wp.sit && i % 3 === 0),
        facingLeft: i % 2 === 0,
        talked: false,
        trust: named ? this.config.trustMap[named.id] ?? 45 : 40,
        idleAnim: idleModes[i % idleModes.length],
        bounceTimer: 0,
        dustTimer: 0.2,
      });
    }

    const namedPool = this.students.filter((s) => s.isNamed);
    const ordered = this.config.rumorCase.twist === 'friendly_source'
      ? [...namedPool].sort((a, b) => (a.archetype === 'topper' || a.archetype === 'normal' ? -1 : 1))
      : [...namedPool].sort(() => Math.random() - 0.5);

    const chosenSources = ordered.slice(0, this.sourcesTotal);
    chosenSources.forEach((src) => {
      src.isSource = true;
      src.state = 'believer';
      src.phonePingTimer = 2.6;
      src.toldByName = 'themselves (SOURCE!)';
      src.toldWhere = getNearestZone(src.nx, src.ny);
      src.speech = this.config.rumorCase.mutations[0];
      src.speechTimer = 3.0;
      src.speechTone = 'rumor';
      const p = this.toScreen(src.nx, src.ny);
      this.spawnWave(p.x, p.y, 130, '#ff2244', 4, true);
    });

    // Level 1 Tutorial: crisp short chain Source -> A -> B -> C
    if (this.config.levelDef.level === 1 && !this.attractMode) {
      const picked = namedPool.slice(0, 4);
      if (picked.length === 4) {
        const [src, a, b, c] = picked;
        this.students.forEach((st) => {
          st.isSource = false;
          st.state = 'neutral';
        });
        this.chainLinks = [];

        c.nx = 0.56; c.ny = 0.69; c.tx = 0.56; c.ty = 0.69; c.waitTimer = 14;
        b.nx = 0.63; b.ny = 0.51; b.tx = 0.63; b.ty = 0.51; b.waitTimer = 14;
        a.nx = 0.42; a.ny = 0.47; a.tx = 0.42; a.ty = 0.47; a.waitTimer = 14;
        src.nx = 0.22; src.ny = 0.47; src.tx = 0.22; src.ty = 0.47; src.waitTimer = 14;

        src.isSource = true;
        src.state = 'believer';
        src.phonePingTimer = 2.6;
        src.toldByName = 'themselves (SOURCE!)';
        src.toldWhere = getNearestZone(src.nx, src.ny);
        src.speech = this.config.rumorCase.mutations[0];
        src.speechTimer = 3.0;
        src.speechTone = 'rumor';

        const pairs: Array<[Student, Student]> = [[src, a], [a, b], [b, c]];
        pairs.forEach(([from, to], idx) => {
          to.state = 'believer';
          to.toldById = from.id;
          to.toldByName = from.name;
          to.toldWhere = getNearestZone(to.nx, to.ny);
          to.speech = idx === 2 ? 'Catch me! (E)' : this.config.rumorCase.mutations[0];
          to.speechTimer = idx === 2 ? 7 : 3;
          to.speechTone = 'rumor';
          this.chainLinks.push({
            fromName: from.name,
            toName: to.name,
            fromNx: from.nx,
            fromNy: from.ny,
            toNx: to.nx,
            toNy: to.ny,
            isSource: from.isSource,
            where: to.toldWhere,
          });
        });

        this.pointerTargetId = c.id;
      }
      this.globalSpreadTimer = 12.0;
      return;
    }

    // Start with 2 believers (Lv 2+)
    if (chosenSources.length === 1) {
      const firstSource = chosenSources[0];
      const firstTarget = this.students.find((st) => st.isNamed && !st.isSource);
      if (firstTarget) {
        firstTarget.state = 'believer';
        firstTarget.toldById = firstSource.id;
        firstTarget.toldByName = firstSource.name;
        firstTarget.toldWhere = getNearestZone(firstTarget.nx, firstTarget.ny);
        firstTarget.speech = this.config.rumorCase.mutations[0];
        firstTarget.speechTimer = 3.0;
        firstTarget.speechTone = 'rumor';
        firstTarget.phonePingTimer = 1.4;
        this.chainLinks.push({
          fromName: firstSource.name,
          toName: firstTarget.name,
          fromNx: firstSource.nx,
          fromNy: firstSource.ny,
          toNx: firstTarget.nx,
          toNy: firstTarget.ny,
          isSource: true,
          where: firstTarget.toldWhere,
        });
        this.pointerTargetId = firstTarget.id;
      }
    }

    this.globalSpreadTimer = 4.0;
    if (this.attractMode) this.startedSpread = true;
  }

  public start() {
    if (this.rafId !== null) return;
    this.lastTs = performance.now();
    const loop = (now: number) => {
      const rawDt = Math.min(0.05, Math.max(0.001, (now - this.lastTs) / 1000));
      this.lastTs = now;
      if (!this.paused) this.update(rawDt);
      this.render();
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  public stop() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (!this.attractMode) stopMusicLoop();
  }

  public setPaused(p: boolean) {
    this.paused = p;
    if (p) stopMusicLoop();
    else if (!this.attractMode && !this.ended) startMusicLoop();
  }

  public setSkin(skin: SkinDef) {
    this.config.skin = skin;
  }

  public setAccusePreview(studentId: string | null) {
    this.previewAccuseStudentId = studentId;
  }

  public resize() {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.viewW = Math.max(320, Math.floor(rect.width));
    this.viewH = Math.max(240, Math.floor(rect.height));
    this.canvas.width = Math.floor(this.viewW * dpr);
    this.canvas.height = Math.floor(this.viewH * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.ctx.imageSmoothingEnabled = false;
  }

  public setKey(code: string, down: boolean) {
    if (down) this.keys.add(code);
    else this.keys.delete(code);
  }

  public setJoystick(x: number, y: number) {
    this.joystickVec.x = x;
    this.joystickVec.y = y;
    if (Math.hypot(x, y) > 0.1) this.tapTarget = null;
  }

  public setTouchSprint(active: boolean) {
    this.touchSprint = active;
  }

  public setTapToMove(screenX: number, screenY: number) {
    if (this.attractMode || this.paused || this.ended || this.victoryRevealTimer > 0) return;
    this.tapTarget = {
      nx: Math.max(FLOOR_MIN_X, Math.min(FLOOR_MAX_X, screenX / this.viewW)),
      ny: Math.max(FLOOR_MIN_Y, Math.min(FLOOR_MAX_Y, screenY / this.viewH)),
    };
  }

  public triggerSlide(): boolean {
    if (this.attractMode || this.paused || this.ended || this.victoryRevealTimer > 0) return false;
    if (this.slideCd > 0 || this.slideTimer > 0) return false;

    let dx = this.joystickVec.x;
    let dy = this.joystickVec.y;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) dy -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) dy += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) dx -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) dx += 1;

    if (Math.hypot(dx, dy) < 0.1) {
      dx = this.pDir === 'left' ? -1 : 1;
      dy = 0;
    }
    const d = Math.hypot(dx, dy) || 1;
    this.slideDirX = dx / d;
    this.slideDirY = dy / d;
    this.slideTimer = 0.24;
    this.slideCd = this.slideMaxCd;
    this.pDir = this.slideDirX < 0 ? 'left' : 'right';
    sfxSlide();
    this.addShake(0.1, 3);
    const pp = this.toScreen(this.pnx, this.pny);
    this.spawnSparkles(pp.x, pp.y, '#fbd6b8', 7);
    return true;
  }

  private getNearestStudent(maxDistNorm = 0.125): Student | null {
    let best: Student | null = null;
    let bestD = maxDistNorm;
    for (const s of this.students) {
      if (s.exposed) continue;
      const d = Math.hypot(s.nx - this.pnx, s.ny - this.pny);
      if (d < bestD) {
        bestD = d;
        best = s;
      }
    }
    return best;
  }

  private getNearestClueSpot(maxDistNorm = 0.095): ClueSpotId | null {
    let best: ClueSpotId | null = null;
    let bestD = maxDistNorm;
    (Object.keys(CLUE_SPOT_META) as ClueSpotId[]).forEach((id) => {
      const m = CLUE_SPOT_META[id];
      const d = Math.hypot(m.nx - this.pnx, m.ny - this.pny);
      if (d < bestD) {
        bestD = d;
        best = id;
      }
    });
    return best;
  }

  private pushClue(entry: Omit<ClueEntry, 'id' | 'ts'>) {
    const timeStr = `${Math.floor(this.timeLeft)}s`;
    this.clues = [
      { ...entry, id: `c-${Date.now()}-${Math.random()}`, ts: timeStr },
      ...this.clues.filter((c) => c.text !== entry.text),
    ].slice(0, this.maxNotebookSlots);
  }

  private setBanner(text: string, duration = 2.6) {
    this.lastBanner = text;
    this.bannerTimer = duration;
  }

  public talkOrInspect(): boolean {
    if (this.attractMode || this.paused || this.ended || this.victoryRevealTimer > 0) return false;

    const spotId = this.getNearestClueSpot(0.095);
    if (spotId && !this.checkedSpots.has(spotId)) {
      this.checkedSpots.add(spotId);
      const spot = CLUE_SPOT_META[spotId];
      const rawHint = this.config.rumorCase.clueSpots[spotId];
      const liveSource = this.students.find((s) => s.isSource && !s.exposed);
      const extraHint =
        spotId === 'cctv' && liveSource
          ? ` First red ping started ${liveSource.toldWhere}!`
          : '';
      sfxProofFound();
      const sp = this.toScreen(spot.nx, spot.ny);
      this.spawnWave(sp.x, sp.y, 130, '#ffbe3d', 4);
      this.spawnPopup(sp.x, sp.y - 36, 'CLUE!', '#311b36', '#ffbe3d', 1.15);
      this.pushClue({
        from: spot.label,
        text: `${rawHint}${extraHint}`,
        kind: 'spot',
        reliable: true,
      });
      this.setBanner(`${spot.label}: clue saved!`, 2.6);
      return true;
    }

    const s = this.getNearestStudent(0.13);
    if (!s) return false;

    if (this.questionsLeft <= 0) {
      sfxFail();
      this.setBanner('No questions left! Accuse your suspect!', 2.2);
      return false;
    }

    this.questionsLeft--;
    const wasRunner = s.state === 'believer' && !s.talked;
    s.talked = true;
    s.stunTimer = Math.max(s.stunTimer, 1.4); // pause caught student briefly so player can read
    if (s.isNamed) {
      this.callbacks.onStudentMet(s.id);
      this.helpedStudentIds.add(s.id);
    }

    const p = this.toScreen(s.nx, s.ny);
    let reply = '';
    let reliable = true;
    let pointedTo: Student | null = null;

    if (s.isSource) {
      reply = `Okay, it was me!`;
      reliable = true;
      s.speechTone = 'rumor';
      s.phonePingTimer = 1.2;
      this.sourceConfessed = true;
      this.pointerTargetId = s.id;
    } else if (s.state === 'neutral') {
      const liveSource = this.students.find((o) => o.isSource && !o.exposed);
      reply = liveSource
        ? `Check ${liveSource.toldWhere}`
        : `Haven't heard it yet`;
      s.speechTone = 'neutral';
    } else {
      const highTrust = s.trust >= 68;
      if (s.archetype === 'liar' && !highTrust) {
        const wrongPool = this.students.filter((o) => o.isNamed && o.id !== s.id && o.id !== s.toldById && !o.isSource);
        const wrong = wrongPool[Math.floor(Math.random() * wrongPool.length)];
        pointedTo = wrong || null;
        reply = wrong ? `${wrong.name} told me` : this.config.rumorCase.archetypeQuotes.liar;
        reliable = false;
        s.speechTone = 'rumor';
      } else if (s.archetype === 'sleeper' && !highTrust) {
        reply = `Someone ${s.toldWhere}?`;
        s.speechTone = 'neutral';
      } else {
        const teller = this.students.find((o) => o.id === s.toldById) || null;
        pointedTo = teller;
        reply = teller ? `${teller.name} told me` : `${s.toldByName || 'Someone'} told me`;
        s.speechTone = 'truth';
      }
    }

    s.speech = reply;
    s.speechTimer = 6.5;

    // Signature Moment #2: Satisfying "CAUGHT!" freeze-frame, zoom, shake, combo, bonus time!
    if (wasRunner) {
      this.combo = this.comboTimer > 0 ? this.combo + 1 : 1;
      this.comboTimer = this.comboMaxTime;
      const bonusTime = this.combo >= 4 ? 4 : this.combo >= 2 ? 3 : 0;
      if (bonusTime > 0) this.timeLeft += bonusTime;

      this.hitstopTimer = 0.095;
      this.catchZoomTimer = 0.42;
      this.catchZoomTarget = { nx: s.nx, ny: s.ny };
      this.addShake(0.24, 6.5);
      sfxCatch();
      this.spawnWave(p.x, p.y, 96, '#ffbe3d', 4.5);
      this.spawnSparkles(p.x, p.y - 28, '#fde047', 14);
      this.spawnPopup(p.x, p.y - 62, 'CAUGHT!', '#fff4e4', '#ff2244', 1.35);
      if (bonusTime > 0) {
        this.spawnPopup(p.x + 26, p.y - 90, `+${bonusTime}s x${this.combo}`, '#311b36', '#4ade80', 1.0);
      }
    } else {
      this.spawnWave(p.x, p.y, 70, '#38bdf8', 2.5);
      sfxConvert();
    }

    if (pointedTo) {
      this.pointerTargetId = pointedTo.id;
      this.answerArrows = [
        ...this.answerArrows.filter((a) => a.fromId !== s.id),
        {
          fromId: s.id,
          toId: pointedTo.id,
          label: `${pointedTo.name} told ${s.name}`,
          reliable,
          life: 999,
          maxLife: 999,
        },
      ];
      this.chainNotes = [
        { from: s.name, to: pointedTo.name, reliable },
        ...this.chainNotes.filter((n) => !(n.from === s.name && n.to === pointedTo!.name)),
      ].slice(0, 12);
    }

    this.pushClue({
      from: `${s.name} (${s.archetype === 'panic_kid' ? 'Panic' : s.archetype})`,
      text: reply,
      kind: 'student',
      reliable,
    });
    this.setBanner(`${s.name}: "${reply}"`, 3.4);
    return true;
  }

  public useTruthHelper(): boolean {
    if (this.attractMode || this.paused || this.ended || this.victoryRevealTimer > 0) return false;
    if (this.helperUsesLeft <= 0) {
      this.setBanner('Truth Helper used!', 1.8);
      return false;
    }
    const s = this.getNearestStudent(0.16);
    if (!s) {
      this.setBanner('Get closer to a student!', 2.0);
      return false;
    }

    this.helperUsesLeft--;
    sfxVerifyPulse();
    const p = this.toScreen(s.nx, s.ny);
    this.spawnWave(p.x, p.y, 120, '#22c55e', 4);
    this.spawnSparkles(p.x, p.y - 30, '#4ade80', 10);

    const truthText = s.isSource
      ? `CONFIRMED! ${s.name} IS THE SOURCE!`
      : s.toldByName
        ? `TRUTH: ${s.toldByName} told ${s.name}.`
        : `TRUTH: ${s.name} hasn't spread it.`;

    s.speech = s.isSource ? `Okay fine… it was me!` : `${s.toldByName || 'Nobody'} told me!`;
    s.speechTimer = 4.5;
    s.speechTone = s.isSource ? 'rumor' : 'truth';
    s.talked = true;

    this.pushClue({
      from: 'Truth Helper',
      text: truthText,
      kind: 'helper',
      reliable: true,
    });
    this.setBanner(truthText, 3.6);
    return true;
  }

  public useMegaphone(): boolean {
    if (this.attractMode || this.paused || this.ended || this.victoryRevealTimer > 0) return false;
    if (this.megaphoneCd > 0) return false;
    this.megaphoneCd = this.megaphoneMaxCd;
    this.panicFreezeTimer = 4.5 + this.config.megaphoneLevel * 1.5;
    sfxMegaphone();
    const pp = this.toScreen(this.pnx, this.pny);
    const radius = 230 + this.config.megaphoneLevel * 45;
    this.spawnWave(pp.x, pp.y, radius, '#ffbe3d', 5);
    this.spawnWave(pp.x, pp.y, radius * 0.72, '#22c55e', 3);
    this.spawnPopup(pp.x, pp.y - 60, 'FREEZE!', '#311b36', '#38bdf8', 1.15);
    for (const s of this.students) {
      const sp = this.toScreen(s.nx, s.ny);
      if (Math.hypot(sp.x - pp.x, sp.y - pp.y) <= radius) {
        s.spreadCooldown = Math.max(s.spreadCooldown, 5.5);
        if (s.state === 'believer') s.stunTimer = Math.max(s.stunTimer, 3.0);
      }
    }
    this.setBanner('Megaphone! Nearby runners stopped for 3s!', 2.4);
    this.addShake(0.18, 4.5);
    return true;
  }

  public accuseNearby(): boolean {
    if (this.attractMode || this.paused || this.ended || this.victoryRevealTimer > 0) return false;
    const s = this.getNearestStudent(0.13);
    if (!s) {
      this.setBanner('Get closer to a suspect!', 1.8);
      return false;
    }

    this.previewAccuseStudentId = null;
    this.accusationsTotal++;
    this.spotlightStudentId = s.id;
    this.spotlightTimer = this.spotlightMax;
    const sp = this.toScreen(s.nx, s.ny);

    if (s.isSource) {
      s.exposed = true;
      s.state = 'informed';
      this.sourcesFound++;
      sfxProofFound();
      this.spawnWave(sp.x, sp.y, 290, '#22c55e', 6);
      this.spawnSparkles(sp.x, sp.y - 32, '#4ade80', 20);
      this.spawnSparkles(sp.x, sp.y - 28, '#fde047', 14);
      this.addShake(0.32, 7);

      if (this.sourcesFound >= this.sourcesTotal) {
        this.students.forEach((st) => {
          if (st.state === 'believer') {
            st.state = 'informed';
            const pt = this.toScreen(st.nx, st.ny);
            this.spawnSparkles(pt.x, pt.y - 26, '#4ade80', 6);
          }
        });
        this.beginVictoryReveal();
      } else {
        this.setBanner(`SOURCE CAUGHT (${this.sourcesFound}/${this.sourcesTotal}): ${s.name}!`, 3.2);
      }
      return true;
    }

    // Wrong accusation — forgiving hint
    this.wrongAccusations++;
    if (s.isNamed && !this.wronglyAccusedIds.includes(s.id)) {
      this.wronglyAccusedIds.push(s.id);
    }
    if (this.config.levelDef.level > 1) {
      this.panicBoost = Math.min(24, this.panicBoost + 6);
      this.timeLeft = Math.max(10, this.timeLeft - 5);
    }
    sfxFail();
    this.addShake(0.28, 5);
    s.speech = `Not me! Ask more students first`;
    s.speechTimer = 3.8;
    s.speechTone = 'neutral';
    this.pushClue({
      from: 'Hint',
      text: `${s.name} is innocent. Ask more students first!`,
      kind: 'wrong_accuse',
      reliable: true,
    });
    this.setBanner(`${s.name} is innocent! Ask more students first.`, 3.4);
    return false;
  }

  private beginVictoryReveal() {
    if (this.ended || this.victoryRevealTimer > 0) return;
    stopMusicLoop();
    const { believers } = this.countStates();
    this.pendingEndPayload = {
      won: true,
      reason: 'all_sources_found',
      timeTaken: Math.max(1, Math.round(this.config.levelDef.timeLimit - this.timeLeft)),
      questionsUsed: this.questionsMax - this.questionsLeft,
      accusationsTotal: Math.max(1, this.accusationsTotal),
      wrongAccusations: this.wrongAccusations,
      panicSavedPct: 100,
      sourceNames: this.students.filter((s) => s.isSource).map((s) => s.name),
      chainLinks: this.chainLinks.slice(0, 14),
      wronglyAccusedIds: this.wronglyAccusedIds,
      helpedStudentIds: Array.from(this.helpedStudentIds),
    };
    void believers;
    this.victoryRevealTimer = this.victoryRevealMax;
    this.setBanner('RUMOR CHAIN REVEALED!', 2.0);
  }

  private spawnWave(x: number, y: number, maxRadius: number, color: string, lineWidth = 3, isRumor = false) {
    this.waves.push({ x, y, radius: 10, maxRadius, color, lineWidth, life: isRumor ? 1.15 : 0.55, maxLife: isRumor ? 1.15 : 0.55, isRumor });
  }

  private spawnSparkles(x: number, y: number, color: string, count: number) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 28 + Math.random() * 78;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 26,
        size: 4 + (i % 2) * 2,
        color,
        life: 0.45 + Math.random() * 0.25,
        maxLife: 0.7,
      });
    }
  }

  private addShake(dur: number, int: number) {
    this.shakeTimer = Math.max(this.shakeTimer, dur);
    this.shakeIntensity = Math.max(this.shakeIntensity, int);
  }

  private countStates() {
    let believers = 0;
    let informed = 0;
    for (const s of this.students) {
      if (s.state === 'believer') believers++;
      else if (s.state === 'informed') informed++;
    }
    const basePct = this.students.length > 0 ? (believers / this.students.length) * 100 : 0;
    const panicPct = Math.min(100, basePct + this.panicBoost);
    return { believers, informed, panicPct };
  }

  private finishGame(won: boolean, reason: 'all_sources_found' | 'panic_full' | 'time_up') {
    if (this.ended) return;
    this.ended = true;
    stopMusicLoop();
    const { believers } = this.countStates();
    const panicSavedPct = won
      ? 100
      : Math.max(0, Math.round(((this.students.length - believers) / Math.max(1, this.students.length)) * 100));

    this.callbacks.onGameEnd({
      won,
      reason,
      timeTaken: Math.max(1, Math.round(this.config.levelDef.timeLimit - this.timeLeft)),
      questionsUsed: this.questionsMax - this.questionsLeft,
      accusationsTotal: Math.max(1, this.accusationsTotal),
      wrongAccusations: this.wrongAccusations,
      panicSavedPct,
      sourceNames: this.students.filter((s) => s.isSource).map((s) => s.name),
      chainLinks: this.chainLinks.slice(0, 14),
      wronglyAccusedIds: this.wronglyAccusedIds,
      helpedStudentIds: Array.from(this.helpedStudentIds),
    });
  }

  private update(rawDt: number) {
    // Signature Moment #4: Slow-motion Victory Chain Reveal
    if (this.victoryRevealTimer > 0) {
      this.victoryRevealTimer -= rawDt;
      this.elapsed += rawDt * 0.28;
      this.updateAmbient(rawDt * 0.28);
      if (this.victoryRevealTimer <= 0 && this.pendingEndPayload) {
        this.ended = true;
        const p = this.pendingEndPayload;
        this.pendingEndPayload = null;
        this.callbacks.onGameEnd(p);
      }
      return;
    }

    // Signature Moment #2: Brief hitstop freeze-frame on "CAUGHT!"
    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= rawDt;
      if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - rawDt * 0.6);
      return;
    }

    const dt = rawDt;
    this.elapsed += dt;
    if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    if (this.catchZoomTimer > 0) this.catchZoomTimer = Math.max(0, this.catchZoomTimer - dt);
    if (this.megaphoneCd > 0) this.megaphoneCd = Math.max(0, this.megaphoneCd - dt);
    if (this.slideCd > 0) this.slideCd = Math.max(0, this.slideCd - dt);
    if (this.speedBoostLeft > 0) this.speedBoostLeft = Math.max(0, this.speedBoostLeft - dt);
    if (this.panicFreezeTimer > 0) this.panicFreezeTimer = Math.max(0, this.panicFreezeTimer - dt);
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.combo = 0;
    }
    if (this.bannerTimer > 0) {
      this.bannerTimer -= dt;
      if (this.bannerTimer <= 0) this.lastBanner = null;
    }

    if (!this.attractMode && !this.startedSpread) {
      this.startGrace -= dt;
      if (this.startGrace <= 0) {
        this.startedSpread = true;
        sfxPhonePing();
        this.addShake(0.22, 4);
      }
    }

    if (this.attractMode) this.updateAttractPlayer(dt);
    else if (!this.ended) this.updatePlayer(dt);

    this.updateStudents(dt);
    if (!this.attractMode && !this.ended) {
      this.updatePowerUps(dt);
      this.updateBuildingDanger(dt);
    }

    this.waves.forEach((w) => {
      w.life -= dt;
      w.radius = 10 + (w.maxRadius - 10) * (1 - Math.max(0, w.life / w.maxLife));
    });
    this.waves = this.waves.filter((w) => w.life > 0);

    this.particles.forEach((p) => {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 45 * dt;
    });
    this.particles = this.particles.filter((p) => p.life > 0);

    this.popups.forEach((pop) => {
      pop.life -= dt;
      pop.y -= 26 * dt;
    });
    this.popups = this.popups.filter((p) => p.life > 0);

    this.spreadLines.forEach((l) => {
      l.life -= dt;
    });
    this.spreadLines = this.spreadLines.filter((l) => l.life > 0);

    if (this.spotlightTimer > 0) this.spotlightTimer = Math.max(0, this.spotlightTimer - dt);
    this.updateAmbient(dt);

    // Rippling red shockwave pulse synced with heartbeat sound
    if (this.attractMode) {
      this.attractPulseTimer -= dt;
      if (this.attractPulseTimer <= 0) {
        this.attractPulseTimer = 3.0;
        const target = this.students.find((st) => st.isSource) || this.students[0];
        if (target) {
          const tp = this.toScreen(target.nx, target.ny);
          this.spawnWave(tp.x, tp.y, Math.max(this.viewW, this.viewH) * 0.44, '#ff2244', 5, true);
          this.spawnWave(tp.x, tp.y, Math.max(this.viewW, this.viewH) * 0.28, '#fb7185', 3, true);
        }
      }
      return;
    }

    if (!this.ended) {
      this.timeLeft = Math.max(0, this.timeLeft - dt);
      const { believers, informed, panicPct } = this.countStates();
      setMusicPanic(panicPct);

      // Synced rumor heartbeat pulse & ground shockwave
      const hbRate = Math.max(1.05, 2.7 - (panicPct / 100) * 1.45);
      this.heartbeatTimer -= dt;
      if (this.heartbeatTimer <= 0 && this.startedSpread) {
        this.heartbeatTimer = hbRate;
        const src = this.students.find((st) => st.isSource && !st.exposed) || this.students.find((st) => st.state === 'believer');
        if (src) {
          const sp = this.toScreen(src.nx, src.ny);
          this.spawnWave(sp.x, sp.y, 175 + panicPct * 1.6, '#ff2244', 3.5, true);
          sfxHeartbeat(0.25 + (panicPct / 100) * 0.75);
        }
      }

      const milestone = panicPct >= 88 ? 3 : panicPct >= 70 ? 2 : panicPct >= 45 ? 1 : 0;
      if (milestone > this.lastPanicMilestone) {
        this.lastPanicMilestone = milestone;
        this.addShake(0.32, 4 + milestone * 1.5);
      }

      if (panicPct >= 100) this.finishGame(false, 'panic_full');
      else if (this.timeLeft <= 0) this.finishGame(false, 'time_up');

      this.hudTimer -= dt;
      if (this.hudTimer <= 0) {
        this.hudTimer = 0.08;
        const nearS = this.getNearestStudent(0.13);
        const nearSpot = this.getNearestClueSpot(0.095);
        const dangerList: BuildingDangerState[] = [
          { id: 'hostel', label: 'HOSTEL', pct: this.buildingDanger.hostel.pct, infected: this.buildingDanger.hostel.infected },
          { id: 'library', label: 'LIBRARY', pct: this.buildingDanger.library.pct, infected: this.buildingDanger.library.infected },
        ];
        this.callbacks.onHudUpdate({
          panicPct,
          believers,
          informed,
          totalStudents: this.students.length,
          questionsLeft: this.questionsLeft,
          questionsMax: this.questionsMax,
          questionsUsed: this.questionsMax - this.questionsLeft,
          checkedSpotsCount: this.checkedSpots.size,
          timeLeft: this.timeLeft,
          sourcesFound: this.sourcesFound,
          sourcesTotal: this.sourcesTotal,
          wrongAccusations: this.wrongAccusations,
          megaphoneCd: this.megaphoneCd,
          megaphoneMaxCd: this.megaphoneMaxCd,
          helperUsesLeft: this.helperUsesLeft,
          nearbyStudent: nearS
            ? {
                id: nearS.id,
                name: nearS.name,
                archetype: nearS.archetype,
                state: nearS.state,
                talked: nearS.talked,
                stunned: nearS.stunTimer > 0,
              }
            : null,
          nearbySpot: nearSpot
            ? { id: nearSpot, label: CLUE_SPOT_META[nearSpot].label, checked: this.checkedSpots.has(nearSpot) }
            : null,
          clues: this.clues,
          chainNotes: this.chainNotes,
          sourceConfessed: this.sourceConfessed,
          maxNotebookSlots: this.maxNotebookSlots,
          stamina: this.stamina,
          slideCd: this.slideCd,
          slideMaxCd: this.slideMaxCd,
          combo: this.combo,
          comboTimerPct: this.combo > 0 ? Math.max(0, (this.comboTimer / this.comboMaxTime) * 100) : 0,
          speedBoostLeft: this.speedBoostLeft,
          lastBanner: this.lastBanner,
          rumorFeed: this.rumorFeed,
          dangerBuildings: dangerList,
          isVictoryReveal: this.victoryRevealTimer > 0,
        });
      }
    }
  }

  private updateAmbient(dt: number) {
    for (const lf of this.leaves) {
      lf.x += (lf.vx + Math.sin(this.elapsed * 1.4 + lf.sway) * 0.008) * dt;
      lf.y += lf.vy * dt;
      if (lf.x > 1.04) lf.x = -0.04;
      if (lf.y > 1.04) lf.y = -0.04;
    }
    for (const bd of this.birds) {
      bd.x += bd.vx * dt;
      bd.y += bd.vy * dt;
      bd.wing += dt * 7;
      if (bd.x > 1.12) {
        bd.x = -0.12;
        bd.y = 0.16 + Math.random() * 0.6;
      }
    }
  }

  private updatePowerUps(dt: number) {
    for (const pu of this.powerUps) {
      pu.bobPhase += dt * 4;
      if (!pu.active) {
        pu.respawnTimer -= dt;
        if (pu.respawnTimer <= 0) {
          pu.active = true;
          const sp = this.toScreen(pu.nx, pu.ny);
          this.spawnSparkles(sp.x, sp.y - 8, '#ffbe3d', 8);
        }
        continue;
      }
      const d = Math.hypot(pu.nx - this.pnx, pu.ny - this.pny);
      if (d < 0.052) {
        pu.active = false;
        pu.respawnTimer = 14;
        const sp = this.toScreen(pu.nx, pu.ny);
        sfxPowerUp();
        this.spawnSparkles(sp.x, sp.y - 10, '#fde047', 12);

        if (pu.type === 'chai') {
          this.stamina = 100;
          this.spawnPopup(sp.x, sp.y - 38, 'CHAI! +100', '#311b36', '#fde68a', 1.05);
          this.setBanner('Chai refilled your stamina!', 2.0);
        } else if (pu.type === 'sneakers') {
          this.speedBoostLeft = 5.5;
          this.spawnPopup(sp.x, sp.y - 38, 'SPEED UP!', '#311b36', '#38bdf8', 1.05);
          this.setBanner('Sneakers boost! Zoom faster for 5.5s!', 2.0);
        } else {
          this.panicFreezeTimer = Math.max(this.panicFreezeTimer, 3.0);
          const radius = 260;
          this.spawnWave(sp.x, sp.y, radius, '#ffbe3d', 4.5);
          for (const st of this.students) {
            const stp = this.toScreen(st.nx, st.ny);
            if (st.state === 'believer' && Math.hypot(stp.x - sp.x, stp.y - sp.y) <= radius) {
              st.stunTimer = Math.max(st.stunTimer, 3.0);
            }
          }
          this.spawnPopup(sp.x, sp.y - 38, 'STUN 3s!', '#fff4e4', '#ef4444', 1.05);
          this.setBanner('Megaphone pickup! Runners frozen for 3s!', 2.2);
        }
      }
    }
  }

  private updateBuildingDanger(dt: number) {
    if (!this.startedSpread) return;
    const isTutorial = this.config.levelDef.level === 1;
    const ids: Array<'hostel' | 'library'> = ['hostel', 'library'];

    for (const bid of ids) {
      const b = CAMPUS_BUILDINGS.find((cb) => cb.id === bid);
      if (!b) continue;
      const state = this.buildingDanger[bid];
      const cx = b.nx + b.nw / 2;
      const cy = b.ny + b.nh + 0.04;

      const nearbyBelievers = this.students.filter(
        (s) => s.state === 'believer' && Math.hypot(s.nx - cx, s.ny - cy) < 0.21,
      ).length;

      if (!state.infected) {
        const rate = isTutorial ? 0.55 : 2.1 + nearbyBelievers * 2.2;
        if (nearbyBelievers > 0) {
          state.pct = Math.min(100, state.pct + dt * rate);
          if (state.pct >= 100) {
            state.infected = true;
            sfxBuildingDanger();
            this.addShake(0.35, 6);
            const bp = this.toScreen(b.nx + b.nw / 2, b.ny + b.nh / 2);
            this.spawnWave(bp.x, bp.y, 180, '#ff2244', 5, true);
            this.spawnPopup(bp.x, bp.y - 20, `${b.label} HIT!`, '#fff4e4', '#ff2244', 1.15);
            this.setBanner(`${b.label} turned red! Panic rising faster!`, 3.2);
          }
        }
      } else {
        // Infected building steadily pushes panic higher
        this.panicBoost = Math.min(99, this.panicBoost + dt * (isTutorial ? 0.18 : 0.65));
      }
    }
  }

  private updateAttractPlayer(dt: number) {
    const wp = WAYPOINTS[Math.floor(this.elapsed / 3.4) % WAYPOINTS.length];
    const dx = wp.nx - this.pnx;
    const dy = wp.ny - this.pny;
    const d = Math.hypot(dx, dy);
    if (d > 0.015) {
      this.pnx += (dx / d) * 0.09 * dt;
      this.pny += (dy / d) * 0.065 * dt;
      this.pMoving = true;
      this.pRunning = true;
      this.pWalkPhase += dt * 11;
      this.pDir = dx < 0 ? 'left' : 'right';
    } else {
      this.pMoving = false;
    }
  }

  private updatePlayer(dt: number) {
    // Active Slide-Tackle lunge!
    if (this.slideTimer > 0) {
      this.slideTimer -= dt;
      const slideSpd = 0.44;
      const clamped = clampToWalkableCampus(
        this.pnx + this.slideDirX * slideSpd * dt,
        this.pny + this.slideDirY * slideSpd * 0.85 * dt,
      );
      this.pnx = clamped.nx;
      this.pny = clamped.ny;
      this.pMoving = true;
      this.pRunning = true;
      this.dustTimer -= dt;
      if (this.dustTimer <= 0) {
        this.dustTimer = 0.04;
        const p = this.toScreen(this.pnx, this.pny);
        this.particles.push({
          x: p.x + (Math.random() - 0.5) * 10,
          y: p.y + 2,
          vx: -this.slideDirX * 45,
          vy: -14,
          size: 6,
          color: '#fce4c8',
          life: 0.25,
          maxLife: 0.25,
        });
      }

      // Check slide-tackle hit on runners!
      for (const s of this.students) {
        if (s.exposed || s.stunTimer > 0.4) continue;
        if (s.state === 'believer' && Math.hypot(s.nx - this.pnx, s.ny - this.pny) < 0.072) {
          s.stunTimer = 2.0;
          s.bounceTimer = 0.5;
          const sp = this.toScreen(s.nx, s.ny);
          sfxCatch();
          this.addShake(0.18, 5);
          this.spawnSparkles(sp.x, sp.y - 24, '#fde047', 10);
          this.spawnPopup(sp.x, sp.y - 58, 'STUNNED!', '#311b36', '#38bdf8', 1.05);
        }
      }
      return;
    }

    let ix = this.joystickVec.x;
    let iy = this.joystickVec.y;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) iy -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) iy += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) ix -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) ix += 1;

    if (Math.hypot(ix, iy) > 0.08) this.tapTarget = null;
    else if (this.tapTarget) {
      const dx = this.tapTarget.nx - this.pnx;
      const dy = this.tapTarget.ny - this.pny;
      const d = Math.hypot(dx, dy);
      if (d > 0.012) {
        ix = dx / d;
        iy = dy / d;
      } else this.tapTarget = null;
    }

    const mag = Math.hypot(ix, iy);
    if (mag > 0.08) {
      ix /= Math.max(1, mag);
      iy /= Math.max(1, mag);
    } else {
      ix = 0;
      iy = 0;
    }

    const wantsRun = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') || this.touchSprint;
    if (wantsRun && mag > 0.08 && this.stamina > 6) {
      this.pRunning = true;
      this.stamina = Math.max(0, this.stamina - dt * 25);
    } else {
      this.pRunning = false;
      this.stamina = Math.min(100, this.stamina + dt * (18 + this.config.sprintLevel * 6));
    }

    const comboBonus = 1 + Math.min(0.3, this.combo * 0.06);
    const boostMult = this.speedBoostLeft > 0 ? 1.35 : 1.0;
    const base = (0.175 + this.config.sprintLevel * 0.022) * comboBonus * boostMult;
    const targetSpd = this.pRunning ? base * 1.42 : base;

    // Quick, crisp acceleration & snappy friction
    const tvx = ix * targetSpd;
    const tvy = iy * targetSpd * 0.85;
    const accel = mag > 0.08 ? 16 : 19;
    this.pvx += (tvx - this.pvx) * Math.min(1, accel * dt);
    this.pvy += (tvy - this.pvy) * Math.min(1, accel * dt);

    const actualSpd = Math.hypot(this.pvx, this.pvy);
    this.pMoving = actualSpd > 0.012;

    if (this.pMoving) {
      const clamped = clampToWalkableCampus(this.pnx + this.pvx * dt, this.pny + this.pvy * dt);
      this.pnx = clamped.nx;
      this.pny = clamped.ny;
      this.pWalkPhase += dt * (this.pRunning || this.speedBoostLeft > 0 ? 15 : 10);
      if (Math.abs(this.pvx) > 0.01) this.pDir = this.pvx < 0 ? 'left' : 'right';

      this.stepSoundTimer -= dt;
      if (this.stepSoundTimer <= 0) {
        this.stepSoundTimer = this.pRunning ? 0.18 : 0.28;
        sfxFootstep(this.pRunning);
      }
      this.dustTimer -= dt;
      if ((this.pRunning || this.speedBoostLeft > 0) && this.dustTimer <= 0) {
        this.dustTimer = 0.075;
        const p = this.toScreen(this.pnx, this.pny);
        this.particles.push({
          x: p.x + (Math.random() - 0.5) * 6,
          y: p.y + 2,
          vx: (Math.random() - 0.5) * 20,
          vy: -11,
          size: this.speedBoostLeft > 0 ? 6 : 5,
          color: this.speedBoostLeft > 0 ? '#fde047' : '#f7dec2',
          life: 0.28,
          maxLife: 0.28,
        });
      }
    }
  }

  private updateStudents(dt: number) {
    const isLv1 = this.config.levelDef.level === 1 && !this.attractMode;

    for (const s of this.students) {
      s.phonePingTimer = Math.max(0, s.phonePingTimer - dt);
      s.speechTimer = Math.max(0, s.speechTimer - dt);
      s.spreadCooldown = Math.max(0, s.spreadCooldown - dt);
      s.bounceTimer = Math.max(0, s.bounceTimer - dt);
      s.dustTimer -= dt;

      // Stunned runners freeze completely with stars overhead!
      if (s.stunTimer > 0) {
        s.stunTimer = Math.max(0, s.stunTimer - dt);
        s.isSitting = false;
        continue;
      }

      // Calm students (Topper & Sleeper) stand still!
      if (s.archetype === 'topper' || s.archetype === 'sleeper') {
        continue;
      }

      // Believers RUN around with zigzag dodging away from the player!
      if (s.state === 'believer' && !this.attractMode) {
        const distToPlayer = Math.hypot(s.nx - this.pnx, s.ny - this.pny);
        const dodgeRange = isLv1 ? 0.14 : 0.21;
        const runnerMult =
          s.archetype === 'panic_kid' ? 1.38 :
          s.archetype === 'gossip' ? 1.28 :
          1.1;
        const lv1Ease = isLv1 ? 0.52 : 1.0;

        let vx = 0;
        let vy = 0;

        if (distToPlayer < dodgeRange && !s.talked) {
          // Evade player with playful zigzag!
          s.zigzagTimer -= dt;
          if (s.zigzagTimer <= 0) {
            s.zigzagTimer = 0.35 + Math.random() * 0.4;
            s.zigzagSign *= -1;
          }
          const awayX = (s.nx - this.pnx) / Math.max(0.001, distToPlayer);
          const awayY = (s.ny - this.pny) / Math.max(0.001, distToPlayer);
          const perpX = -awayY * s.zigzagSign * 0.65;
          const perpY = awayX * s.zigzagSign * 0.65;
          vx = (awayX + perpX) * s.speed * runnerMult * lv1Ease;
          vy = (awayY + perpY) * s.speed * runnerMult * 0.78 * lv1Ease;
        } else {
          s.panicAngle += Math.sin(this.elapsed * 3 + s.walkPhase) * dt * 2.4;
          vx = Math.cos(s.panicAngle) * s.speed * 0.85 * lv1Ease;
          vy = Math.sin(s.panicAngle) * s.speed * 0.62 * lv1Ease;
        }

        const clamped = clampToWalkableCampus(s.nx + vx * dt, s.ny + vy * dt);
        // Bounce away from wall edges
        if (Math.abs(clamped.nx - s.nx) < 0.0001 && Math.abs(vx) > 0.01) s.panicAngle = Math.PI - s.panicAngle;
        if (Math.abs(clamped.ny - s.ny) < 0.0001 && Math.abs(vy) > 0.01) s.panicAngle = -s.panicAngle;
        s.nx = clamped.nx;
        s.ny = clamped.ny;
        if (Math.abs(vx) > 0.002) s.facingLeft = vx < 0;
        s.walkPhase += dt * (11 * runnerMult);
        s.isSitting = false;

        if (s.dustTimer <= 0) {
          s.dustTimer = 0.16;
          const dp = this.toScreen(s.nx, s.ny);
          this.particles.push({
            x: dp.x,
            y: dp.y + 2,
            vx: -vx * 200,
            vy: -9,
            size: 4,
            color: '#f5d9b8',
            life: 0.24,
            maxLife: 0.24,
          });
        }
        continue;
      }

      // Neutral / Informed / Attract mode strolling
      if (s.waitTimer > 0) {
        s.waitTimer -= dt;
      } else {
        const dx = s.tx - s.nx;
        const dy = s.ty - s.ny;
        const dist = Math.hypot(dx, dy);
        if (dist > 0.015) {
          const stepX = (dx / dist) * s.speed * dt;
          const stepY = (dy / dist) * s.speed * 0.72 * dt;
          const clamped = clampToWalkableCampus(s.nx + stepX, s.ny + stepY);
          s.nx = clamped.nx;
          s.ny = clamped.ny;
          if (Math.abs(stepX) > 0.0002) s.facingLeft = stepX < 0;
          s.walkPhase += dt * 8.5;
          s.isSitting = false;
        } else {
          const wp = WAYPOINTS[Math.floor(Math.random() * WAYPOINTS.length)];
          s.tx = Math.max(FLOOR_MIN_X, Math.min(FLOOR_MAX_X, wp.nx + (Math.random() - 0.5) * 0.09));
          s.ty = Math.max(FLOOR_MIN_Y, Math.min(FLOOR_MAX_Y, wp.ny + (Math.random() - 0.5) * 0.06));
          s.waitTimer = 0.9 + Math.random() * 1.4;
          s.isSitting = Boolean(wp.sit && s.state === 'neutral');
          const idleModes: Array<'none' | 'stretch' | 'phone' | 'laugh'> = ['phone', 'laugh', 'stretch', 'none'];
          s.idleAnim = idleModes[Math.floor(Math.random() * idleModes.length)];
        }
      }
    }

    // Spread rumor steadily & push live mutations into Rumor Feed
    if (this.startedSpread && this.panicFreezeTimer <= 0) {
      this.globalSpreadTimer -= dt;
      if (this.globalSpreadTimer <= 0) {
        this.globalSpreadTimer = this.config.levelDef.level === 1 ? 12.0 : 4.0;
        const believers = this.students.filter((st) => st.state === 'believer' && st.stunTimer <= 0);
        const neutrals = this.students.filter((st) => st.state === 'neutral');
        if (believers.length > 0 && neutrals.length > 0) {
          let bestPair: { from: Student; to: Student; dist: number } | null = null;
          for (const b of believers) {
            for (const n of neutrals) {
              const d = Math.hypot(n.nx - b.nx, n.ny - b.ny);
              if (!bestPair || d < bestPair.dist) bestPair = { from: b, to: n, dist: d };
            }
          }
          if (bestPair) {
            const s = bestPair.from;
            const other = bestPair.to;
            other.state = 'believer';
            other.bounceTimer = 0.45;
            other.isSitting = false;
            other.toldById = s.id;
            other.toldByName = s.name;
            other.toldWhere = getNearestZone(other.nx, other.ny);
            other.mutationStage = Math.min(2, s.mutationStage + (s.archetype === 'liar' ? 1 : Math.random() < 0.36 ? 1 : 0));
            other.phonePingTimer = 1.0;
            const mutatedText = this.config.rumorCase.mutations[other.mutationStage];
            other.speech = mutatedText;
            other.speechTimer = 2.8;
            other.speechTone = 'rumor';

            this.chainLinks.push({
              fromName: s.name,
              toName: other.name,
              fromNx: s.nx,
              fromNy: s.ny,
              toNx: other.nx,
              toNy: other.ny,
              isSource: s.isSource,
              where: other.toldWhere,
            });
            this.spreadLines.push({ fromId: s.id, toId: other.id, life: 7.5, maxLife: 7.5 });
            this.pushRumorFeed(other.name, mutatedText, other.mutationStage);

            const op = this.toScreen(other.nx, other.ny);
            this.spawnWave(op.x, op.y, 110, '#ff2244', 3.2, true);
            if (!this.attractMode && this.chainLinks.length % 3 === 0) sfxGasp();
          }
        }
      }
    }
  }

  private render() {
    const ctx = this.ctx;
    ctx.save();
    const sx = this.shakeTimer > 0 ? (Math.random() - 0.5) * 2 * this.shakeIntensity : 0;
    const sy = this.shakeTimer > 0 ? (Math.random() - 0.5) * 2 * this.shakeIntensity : 0;

    // Camera zoom priorities: Accuse Spotlight > Catch Zoom > Victory Reveal zoom
    const activeSpotId = this.previewAccuseStudentId || (this.spotlightTimer > 0 ? this.spotlightStudentId : null);
    const spotTarget = activeSpotId ? this.students.find((st) => st.id === activeSpotId) || null : null;

    if (spotTarget) {
      const zAmt = this.previewAccuseStudentId
        ? 0.22
        : Math.sin((this.spotlightTimer / this.spotlightMax) * Math.PI) * 0.24;
      const sp = this.toScreen(spotTarget.nx, spotTarget.ny);
      ctx.translate(sp.x + sx, sp.y - 24 + sy);
      ctx.scale(1 + zAmt, 1 + zAmt);
      ctx.translate(-sp.x, -(sp.y - 24));
    } else if (this.catchZoomTimer > 0 && this.catchZoomTarget) {
      const zAmt = Math.sin((this.catchZoomTimer / 0.42) * Math.PI) * 0.14;
      const cp = this.toScreen(this.catchZoomTarget.nx, this.catchZoomTarget.ny);
      ctx.translate(cp.x + sx, cp.y - 20 + sy);
      ctx.scale(1 + zAmt, 1 + zAmt);
      ctx.translate(-cp.x, -(cp.y - 20));
    } else {
      ctx.translate(Math.round(sx), Math.round(sy));
    }

    // Smooth day → dusk → twilight shift across the case
    const caseFrac = this.attractMode
      ? 0.22 + (Math.sin(this.elapsed * 0.08) + 1) * 0.22
      : Math.max(0, Math.min(1, 1 - this.timeLeft / Math.max(1, this.config.levelDef.timeLimit)));
    const nightFactor = 0.12 + caseFrac * 0.72;

    const shockwaves = this.waves
      .filter((w) => w.isRumor)
      .map((w) => ({ x: w.x, y: w.y, radius: w.radius, alpha: Math.max(0, w.life / w.maxLife) }));

    drawFlatCampus(ctx, this.viewW, this.viewH, {
      timeSec: this.elapsed,
      nightFactor,
      shockwaves,
      buildingDanger: this.attractMode ? undefined : this.buildingDanger,
    });

    // Fading HOT RED lines connecting each believer to who they just told
    for (const ln of this.spreadLines) {
      const a = this.students.find((st) => st.id === ln.fromId);
      const b = this.students.find((st) => st.id === ln.toId);
      if (!a || !b) continue;
      const p1 = this.toScreen(a.nx, a.ny);
      const p2 = this.toScreen(b.nx, b.ny);
      const alpha = Math.max(0, ln.life / ln.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha * 0.85;
      ctx.strokeStyle = '#ff2244';
      ctx.lineWidth = 3.2;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y - 16);
      ctx.lineTo(p2.x, p2.y - 16);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // Bold persistent Answer Arrows drawn after player asks a student
    for (const ar of this.answerArrows) {
      const a = this.students.find((st) => st.id === ar.fromId);
      const b = this.students.find((st) => st.id === ar.toId);
      if (!a || !b) continue;
      const p1 = this.toScreen(a.nx, a.ny);
      const p2 = this.toScreen(b.nx, b.ny);
      const ang = Math.atan2(p2.y - p1.y, p2.x - p1.x);
      ctx.save();
      ctx.strokeStyle = '#311b36';
      ctx.lineWidth = 7.5;
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y - 20);
      ctx.lineTo(p2.x, p2.y - 20);
      ctx.stroke();

      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y - 20);
      ctx.lineTo(p2.x, p2.y - 20);
      ctx.stroke();

      ctx.fillStyle = '#38bdf8';
      ctx.strokeStyle = '#311b36';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(p2.x, p2.y - 20);
      ctx.lineTo(p2.x - 16 * Math.cos(ang - 0.45), p2.y - 20 - 16 * Math.sin(ang - 0.45));
      ctx.lineTo(p2.x - 16 * Math.cos(ang + 0.45), p2.y - 20 - 16 * Math.sin(ang + 0.45));
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // 4 Clue Spot markers
    this.drawClueSpots(ctx);

    // Respawning Power-Ups (Chai, Sneakers, Megaphone)
    if (!this.attractMode) this.drawPowerUps(ctx);

    // Expanding wave rings
    for (const w of this.waves) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, w.life / w.maxLife) * (w.isRumor ? 0.72 : 0.9);
      ctx.strokeStyle = w.color;
      ctx.lineWidth = w.lineWidth;
      ctx.beginPath();
      ctx.ellipse(w.x, w.y, w.radius, w.radius * 0.56, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Tap-to-move ring
    if (this.tapTarget && !this.attractMode) {
      const tp = this.toScreen(this.tapTarget.nx, this.tapTarget.ny);
      ctx.strokeStyle = '#ffbe3d';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(tp.x, tp.y, 12, 5.5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    const nearStudent = !this.attractMode ? this.getNearestStudent(0.13) : null;

    // Y-sorted sprites
    const drawList: Array<{ y: number; draw: () => void }> = [];
    for (const s of this.students) {
      const sp = this.toScreen(s.nx, s.ny);
      const ds = this.depthScale(s.ny);
      drawList.push({
        y: sp.y,
        draw: () => {
          if (nearStudent && nearStudent.id === s.id) {
            ctx.strokeStyle = '#ffbe3d';
            ctx.lineWidth = 3.5;
            ctx.beginPath();
            ctx.ellipse(sp.x, sp.y + 2, 27 * ds, 11.5 * ds, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
          drawStudentSprite(
            ctx,
            sp.x,
            sp.y,
            s.app,
            s.archetype,
            s.state,
            s.walkPhase,
            s.stunTimer <= 0 && s.waitTimer <= 0 && !s.isSitting && s.archetype !== 'topper' && s.archetype !== 'sleeper',
            s.phonePingTimer,
            s.isSitting,
            this.elapsed,
            ds,
            s.facingLeft,
            s.idleAnim,
            s.bounceTimer,
            s.stunTimer > 0,
          );
          if (s.isNamed && !this.attractMode) {
            ctx.font = 'bold 10px "Pixelify Sans", sans-serif';
            const nw = ctx.measureText(s.name).width + 10;
            ctx.fillStyle = nearStudent?.id === s.id ? '#ffbe3d' : 'rgba(255,244,228,0.92)';
            ctx.strokeStyle = '#35203b';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.roundRect(Math.round(sp.x - nw / 2), Math.round(sp.y + 5), Math.round(nw), 15, 5);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#311b36';
            ctx.textAlign = 'center';
            ctx.fillText(s.name, sp.x, Math.round(sp.y + 16));
          }
        },
      });
    }

    const pp = this.toScreen(this.pnx, this.pny);
    drawList.push({
      y: pp.y,
      draw: () =>
        drawPlayerSprite(
          ctx,
          pp.x,
          pp.y,
          this.pDir,
          this.pWalkPhase,
          this.pMoving,
          this.pRunning,
          this.config.skin,
          this.checkedSpots.size > 0,
          this.depthScale(this.pny),
          this.slideTimer > 0,
          this.speedBoostLeft > 0,
        ),
    });

    drawList.sort((a, b) => a.y - b.y);
    drawList.forEach((d) => d.draw());

    // Signature Moment #4: Glowing rumor chain line lighting up across campus on victory!
    if (this.victoryRevealTimer > 0 && this.chainLinks.length > 0) {
      const progress = 1 - this.victoryRevealTimer / this.victoryRevealMax;
      const visibleCount = Math.max(1, Math.ceil(progress * this.chainLinks.length));
      ctx.save();
      for (let i = 0; i < Math.min(visibleCount, this.chainLinks.length); i++) {
        const lk = this.chainLinks[i];
        const a = this.toScreen(lk.fromNx, lk.fromNy);
        const b = this.toScreen(lk.toNx, lk.toNy);
        ctx.strokeStyle = 'rgba(255, 190, 61, 0.5)';
        ctx.lineWidth = 14;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(a.x, a.y - 20);
        ctx.lineTo(b.x, b.y - 20);
        ctx.stroke();

        ctx.strokeStyle = lk.isSource ? '#ff2244' : '#fde047';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y - 20);
        ctx.lineTo(b.x, b.y - 20);
        ctx.stroke();

        ctx.fillStyle = lk.isSource ? '#ff2244' : '#fff4e4';
        ctx.beginPath();
        ctx.arc(a.x, a.y - 20, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(b.x, b.y - 20, 7, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Particles
    for (const pt of this.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
      ctx.restore();
    }

    // Speech bubbles
    let drawn = 0;
    for (const s of this.students) {
      if (s.speechTimer > 0 && s.speech && drawn < 5) {
        const sp = this.toScreen(s.nx, s.ny);
        this.drawSpeechBubble(ctx, sp.x, sp.y - 78 * s.app.scale * this.depthScale(s.ny), s.speech, s.speechTone);
        drawn++;
      }
    }

    // Big bouncing pointer arrow over current clue target
    if (!this.attractMode && this.victoryRevealTimer <= 0) {
      const target =
        (this.pointerTargetId
          ? this.students.find((st) => st.id === this.pointerTargetId && !st.exposed)
          : null) ||
        (this.questionsMax - this.questionsLeft === 0
          ? this.students
              .filter((st) => !st.talked && !st.exposed)
              .sort(
                (a, b) =>
                  Math.hypot(a.nx - this.pnx, a.ny - this.pny) -
                  Math.hypot(b.nx - this.pnx, b.ny - this.pny),
              )[0]
          : null);

      if (target) {
        const up = this.toScreen(target.nx, target.ny);
        const bob = Math.sin(this.elapsed * 9) * 6;
        const ay = up.y - 84 * this.depthScale(target.ny) + bob;
        ctx.save();
        ctx.fillStyle = this.sourceConfessed && target.isSource ? '#ff2244' : '#ffbe3d';
        ctx.strokeStyle = '#311b36';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(up.x, ay + 18);
        ctx.lineTo(up.x - 14, ay - 6);
        ctx.lineTo(up.x + 14, ay - 6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        const pp2 = this.toScreen(this.pnx, this.pny);
        ctx.strokeStyle = this.sourceConfessed && target.isSource ? '#ff2244' : '#ffbe3d';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(pp2.x, pp2.y - 12);
        ctx.lineTo(up.x, up.y - 12);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }
    }

    // Floating pop-ups ("CAUGHT!", "+3s x2", "CHAI!", "STUNNED!")
    for (const pop of this.popups) {
      const t = pop.life / pop.maxLife;
      const bounce = t > 0.78 ? 1 + Math.sin((1 - t) * Math.PI * 5) * 0.25 : 1;
      ctx.save();
      ctx.globalAlpha = Math.min(1, t * 2.2);
      ctx.translate(pop.x, pop.y);
      ctx.scale(pop.scale * bounce, pop.scale * bounce);
      ctx.font = 'bold 11px "Press Start 2P", monospace';
      const w = ctx.measureText(pop.text).width + 18;
      ctx.fillStyle = pop.bg;
      ctx.strokeStyle = '#311b36';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(-w / 2, -14, w, 26, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = pop.color;
      ctx.textAlign = 'center';
      ctx.fillText(pop.text, 0, 3);
      ctx.restore();
    }

    // Drifting golden leaves
    for (const lf of this.leaves) {
      ctx.save();
      ctx.fillStyle = lf.color;
      ctx.globalAlpha = 0.75;
      ctx.fillRect(Math.round(lf.x * this.viewW), Math.round(lf.y * this.viewH), lf.size, lf.size);
      ctx.restore();
    }

    // Gliding pixel birds with soft purple shadow
    for (const bd of this.birds) {
      const bx = bd.x * this.viewW;
      const by = bd.y * this.viewH;
      const flap = Math.sin(bd.wing) * 4;
      ctx.save();
      ctx.fillStyle = 'rgba(48, 24, 58, 0.16)';
      ctx.beginPath();
      ctx.ellipse(bx + 12, by + 26, 6, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#311b36';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(bx - 7, by + flap);
      ctx.lineTo(bx, by);
      ctx.lineTo(bx + 7, by + flap);
      ctx.stroke();
      ctx.restore();
    }

    // Signature Moment #3: Spotlight vignette on accused / previewed suspect!
    if (spotTarget) {
      const sp = this.toScreen(spotTarget.nx, spotTarget.ny);
      const fade = this.previewAccuseStudentId ? 1 : Math.min(1, this.spotlightTimer * 2.4);
      const vg = ctx.createRadialGradient(sp.x, sp.y - 24, 38, sp.x, sp.y - 24, Math.max(this.viewW, this.viewH) * 0.52);
      vg.addColorStop(0, 'rgba(0,0,0,0)');
      vg.addColorStop(0.24, `rgba(26,12,34,${0.66 * fade})`);
      vg.addColorStop(1, `rgba(18,8,26,${0.86 * fade})`);
      ctx.fillStyle = vg;
      ctx.fillRect(-120, -120, this.viewW + 240, this.viewH + 240);
    }

    if (!this.attractMode && this.victoryRevealTimer <= 0) this.drawMinimap(ctx);
    ctx.restore();
  }

  private drawPowerUps(ctx: CanvasRenderingContext2D) {
    for (const pu of this.powerUps) {
      const pos = this.toScreen(pu.nx, pu.ny);
      if (!pu.active) {
        // Subtle respawning ring
        const frac = 1 - Math.max(0, pu.respawnTimer / 14);
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 190, 61, 0.45)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, 12, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac);
        ctx.stroke();
        ctx.restore();
        continue;
      }
      const bob = Math.sin(pu.bobPhase) * 4;
      ctx.save();
      ctx.fillStyle = 'rgba(48, 24, 58, 0.25)';
      ctx.beginPath();
      ctx.ellipse(pos.x, pos.y + 4, 14, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      const bg = pu.type === 'chai' ? '#fef3c7' : pu.type === 'sneakers' ? '#e0f2fe' : '#fde68a';
      ctx.fillStyle = bg;
      ctx.strokeStyle = '#311b36';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(pos.x - 14, pos.y - 24 + bob, 28, 24, 8);
      ctx.fill();
      ctx.stroke();

      // Tiny crisp pixel icon inside
      if (pu.type === 'chai') {
        ctx.fillStyle = '#b45309';
        ctx.fillRect(pos.x - 6, pos.y - 16 + bob, 12, 10);
        ctx.fillStyle = '#fff5df';
        ctx.fillRect(pos.x - 4, pos.y - 20 + bob, 2, 3);
        ctx.fillRect(pos.x + 1, pos.y - 21 + bob, 2, 4);
      } else if (pu.type === 'sneakers') {
        ctx.fillStyle = '#0284c7';
        ctx.fillRect(pos.x - 8, pos.y - 12 + bob, 16, 6);
        ctx.fillRect(pos.x - 6, pos.y - 18 + bob, 7, 7);
        ctx.fillStyle = '#fff';
        ctx.fillRect(pos.x - 8, pos.y - 8 + bob, 16, 2);
      } else {
        ctx.fillStyle = '#d97706';
        ctx.beginPath();
        ctx.moveTo(pos.x - 7, pos.y - 12 + bob);
        ctx.lineTo(pos.x + 7, pos.y - 18 + bob);
        ctx.lineTo(pos.x + 7, pos.y - 6 + bob);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
  }

  private drawClueSpots(ctx: CanvasRenderingContext2D) {
    (Object.keys(CLUE_SPOT_META) as ClueSpotId[]).forEach((id) => {
      const m = CLUE_SPOT_META[id];
      const pos = this.toScreen(m.nx, m.ny);
      const checked = this.checkedSpots.has(id);
      const pulse = 1 + Math.sin(this.elapsed * 5) * 0.08;

      if (!checked) {
        ctx.fillStyle = 'rgba(255, 190, 61, 0.28)';
        ctx.beginPath();
        ctx.ellipse(pos.x, pos.y, 34 * pulse, 15 * pulse, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffbe3d';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(pos.x, pos.y, 34 * pulse, 15 * pulse, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      const w = 74;
      ctx.fillStyle = checked ? '#dcfce7' : '#ffbe3d';
      ctx.strokeStyle = '#311b36';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(pos.x - w / 2, pos.y - 14, w, 19, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#311b36';
      ctx.font = 'bold 8px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(checked ? `✓${m.short}` : m.short, pos.x, pos.y - 2);
    });
  }

  private drawSpeechBubble(ctx: CanvasRenderingContext2D, x: number, y: number, text: string, tone: 'rumor' | 'truth' | 'neutral') {
    ctx.font = 'bold 11px "Pixelify Sans", sans-serif';
    const label = text.length > 34 ? `${text.slice(0, 33)}…` : text;
    const w = Math.min(200, ctx.measureText(label).width + 18);
    const h = 24;
    const bx = Math.round(Math.max(8, Math.min(this.viewW - w - 8, x - w / 2)));
    const by = Math.round(Math.max(60, y - h));
    ctx.fillStyle = tone === 'rumor' ? '#fff1f2' : tone === 'truth' ? '#f0fdf4' : '#fff4e4';
    ctx.strokeStyle = tone === 'rumor' ? '#ff2244' : tone === 'truth' ? '#16a34a' : '#35203b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(bx, by, w, h, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#311b36';
    ctx.textAlign = 'center';
    ctx.fillText(label, bx + w / 2, by + 15);
  }

  private drawMinimap(ctx: CanvasRenderingContext2D) {
    const mw = this.viewW < 640 ? 104 : 140;
    const mh = Math.round(mw * 0.6);
    const mx = this.viewW - mw - 12;
    const my = this.viewW < 640 ? 74 : 12;

    ctx.save();
    ctx.fillStyle = 'rgba(255,244,228,0.92)';
    ctx.strokeStyle = '#35203b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(mx - 4, my - 4, mw + 8, mh + 8, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#b6c47f';
    ctx.beginPath();
    ctx.roundRect(mx, my, mw, mh, 6);
    ctx.fill();

    for (const b of CAMPUS_BUILDINGS) {
      const danger = b.id === 'hostel' ? this.buildingDanger.hostel : b.id === 'library' ? this.buildingDanger.library : null;
      ctx.fillStyle = danger?.infected ? '#ff2244' : b.roofColor;
      ctx.fillRect(mx + b.nx * mw, my + b.ny * mh, b.nw * mw, b.nh * mh);
    }

    (Object.keys(CLUE_SPOT_META) as ClueSpotId[]).forEach((id) => {
      if (this.checkedSpots.has(id)) return;
      const m = CLUE_SPOT_META[id];
      ctx.fillStyle = '#ffbe3d';
      ctx.fillRect(mx + m.nx * mw - 2.5, my + m.ny * mh - 2.5, 5, 5);
    });

    for (const s of this.students) {
      ctx.fillStyle = s.state === 'believer' ? '#ff2244' : s.state === 'informed' ? '#16a34a' : '#fff4e4';
      ctx.fillRect(mx + s.nx * mw - 2, my + s.ny * mh - 2, 4, 4);
    }

    ctx.fillStyle = '#2563eb';
    ctx.fillRect(mx + this.pnx * mw - 3, my + this.pny * mh - 3, 6, 6);
    ctx.restore();
  }
}
