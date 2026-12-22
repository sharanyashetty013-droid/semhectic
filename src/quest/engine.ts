import { getFreshLevel, WORLD_PALETTES } from './levels';
import {
  drawAtmosphereOverlay,
  drawBossPaper,
  drawBuilding25D,
  drawCampusGround,
  drawCampusLifeDetails,
  drawCampusNpc,
  drawCollectible,
  drawDeadlineRing,
  drawExitGate,
  drawFloatingTexts,
  drawHazard,
  drawObjectivePointer,
  drawParallaxBackdrop,
  drawParticles,
  drawPlayerGirl,
  drawPowerUp,
  drawProjectile,
  drawTrail,
  type FloatingText,
  type Particle,
  type TrailNode,
} from './renderer';
import {
  sfxBossHit,
  sfxBossThrow,
  sfxCollect,
  sfxDamage,
  sfxDash,
  sfxFixMachine,
  sfxFootstep,
  sfxLevelClear,
  sfxLevelFail,
  sfxPeek,
  sfxPowerUp,
  sfxWrongItem,
} from './sound';
import { getSkinDef, getTrailDef } from './storage';
import { ensureGirlSpriteLoaded, getNpcSprite } from './sprite';
import type {
  BossPaper,
  BuildingBlock,
  Direction,
  HudSnapshot,
  LevelClearResult,
  LevelDef,
  LevelFailResult,
  Projectile,
  QuestSave,
  WorldPalette,
} from './types';

export type EngineMode = 'TITLE' | 'INTRO' | 'PLAYING' | 'CLEAR_ANIM' | 'FAIL_ANIM' | 'PAUSED';

export interface EngineCallbacks {
  onHudUpdate: (hud: HudSnapshot) => void;
  onLevelClear: (result: LevelClearResult) => void;
  onLevelFail: (result: LevelFailResult) => void;
}

const INTRO_BUILDINGS: BuildingBlock[] = [
  { x: 180, y: 290, w: 220, h: 90, roofH: 82, label: 'HOSTEL', kind: 'hostel' },
  { x: 520, y: 310, w: 230, h: 86, roofH: 76, label: 'CANTEEN', kind: 'canteen' },
  { x: 880, y: 285, w: 235, h: 94, roofH: 92, label: 'LIBRARY', kind: 'library' },
  { x: 1240, y: 305, w: 240, h: 88, roofH: 84, label: 'GROUND', kind: 'hall' },
  { x: 380, y: 360, w: 50, h: 38, roofH: 52, kind: 'tree' },
  { x: 760, y: 365, w: 50, h: 38, roofH: 54, kind: 'tree' },
  { x: 1120, y: 360, w: 50, h: 38, roofH: 50, kind: 'tree' },
];

export class CampusQuestEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private saveGetter: () => QuestSave;
  private callbacks: EngineCallbacks;

  private rafId: number | null = null;
  private lastTs = 0;
  private elapsed = 0;
  private viewW = 1280;
  private viewH = 720;
  private isMobile = false;
  private isLandscape = true;

  private mode: EngineMode = 'TITLE';
  private level: LevelDef = getFreshLevel(1);
  private palette: WorldPalette = WORLD_PALETTES[1];

  private camX = 0;
  private camY = 0;
  private camZoom = 1;
  private shakeTimer = 0;
  private shakeMag = 0;

  private px = 140;
  private py = 400;
  private vx = 0;
  private vy = 0;
  private dir: Direction = 'right';
  private walkPhase = 0;
  private stepTimer = 0;
  private blinkTimer = 0;
  private nextBlink = 2.6;
  private hearts = 3;
  private maxHearts = 3;
  private heartPopKey = 0;
  private invulnTimer = 0;
  private dashTimer = 0;
  private dashCd = 0;
  private crouching = false;
  private damageFlash = 0;

  private levelTime = 0;
  private wrongGrabs = 0;
  private streak = 0;
  private peeksLeft = 1;
  private peekTimer = 0;
  private speedBoostTimer = 0;
  private quietShieldTimer = 0;
  private hudEmitTimer = 0;
  private toast: { text: string; timer: number } | null = null;
  private slowMoTimer = 0;
  private clearEmitted = false;
  private failEmitted = false;

  private boss: BossPaper = {
    active: false,
    x: 560,
    y: 165,
    baseY: 165,
    hp: 3,
    maxHp: 3,
    fireTimer: 1.5,
    telegraph: 0,
    stunTimer: 0,
    hitFlash: 0,
  };
  private projectiles: Projectile[] = [];
  private particles: Particle[] = [];
  private floatingTexts: FloatingText[] = [];
  private weather: Array<{ x: number; y: number; s: number; spd: number; phase: number }> = [];
  private trail: TrailNode[] = [];
  private trailTimer = 0;

  private introTime = 0;
  private titleWalkers = Array.from({ length: 12 }, (_, i) => ({
    x: i * 135,
    y: 440 + (i % 4) * 28,
    spd: 28 + (i % 3) * 14,
    dir: i % 2 === 0 ? 1 : -1,
    color: ['#ff8b78', '#7ac5ff', '#a88cff', '#66d9a8', '#ffd166'][i % 5],
  }));

  private keys = new Set<string>();
  private joyX = 0;
  private joyY = 0;

  constructor(canvas: HTMLCanvasElement, saveGetter: () => QuestSave, callbacks: EngineCallbacks) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas 2D unavailable');
    this.ctx = context;
    this.saveGetter = saveGetter;
    this.callbacks = callbacks;
    this.initWeather();
    void ensureGirlSpriteLoaded();
  }

  private initWeather() {
    this.weather = Array.from({ length: 34 }, (_, i) => ({
      x: (i * 89) % 1600,
      y: (i * 53) % 900,
      s: 2 + (i % 3),
      spd: 14 + (i % 4) * 10,
      phase: i * 0.9,
    }));
  }

  public start() {
    if (this.rafId !== null) return;
    this.lastTs = performance.now();
    const tick = (now: number) => {
      const rawDt = Math.min(0.04, Math.max(0.001, (now - this.lastTs) / 1000));
      this.lastTs = now;
      this.elapsed += rawDt;

      if (this.mode === 'TITLE') {
        this.updateTitle(rawDt);
        this.renderTitle();
      } else if (this.mode === 'INTRO') {
        this.updateIntro(rawDt);
        this.renderIntro();
      } else if (this.mode === 'PAUSED') {
        this.renderLevel();
      } else {
        const dt = this.slowMoTimer > 0 ? rawDt * 0.35 : rawDt;
        if (this.slowMoTimer > 0) this.slowMoTimer = Math.max(0, this.slowMoTimer - rawDt);
        this.updateLevel(dt, rawDt);
        this.renderLevel();
      }

      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  public stop() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  public resize() {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.viewW = Math.max(320, Math.floor(rect.width));
    this.viewH = Math.max(240, Math.floor(rect.height));
    this.isMobile = this.viewW < 768;
    this.isLandscape = this.viewW > this.viewH;
    this.canvas.width = Math.floor(this.viewW * dpr);
    this.canvas.height = Math.floor(this.viewH * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  public setMode(mode: EngineMode) {
    this.mode = mode;
    if (mode === 'INTRO') {
      this.introTime = 0;
      this.shakeTimer = 0;
    }
  }

  public setIntroTime(t: number) {
    this.introTime = t;
  }

  public triggerShake(duration: number, mag: number) {
    this.shakeTimer = Math.max(this.shakeTimer, duration);
    this.shakeMag = Math.max(this.shakeMag, mag);
  }

  public loadLevel(levelNumber: number) {
    this.level = getFreshLevel(levelNumber);
    this.palette = WORLD_PALETTES[this.level.worldId];
    this.px = this.level.spawnX;
    this.py = this.level.spawnY;
    this.vx = 0;
    this.vy = 0;
    this.dir = this.level.isBoss ? 'up' : 'right';
    this.hearts = this.maxHearts;
    this.invulnTimer = 0.8;
    this.dashTimer = 0;
    this.dashCd = 0;
    this.crouching = false;
    this.damageFlash = 0;
    this.levelTime = 0;
    this.wrongGrabs = 0;
    this.streak = 0;
    this.peeksLeft = 1;
    this.peekTimer = 0;
    this.speedBoostTimer = 0;
    this.quietShieldTimer = 0;
    this.slowMoTimer = 0;
    this.clearEmitted = false;
    this.failEmitted = false;
    this.projectiles = [];
    this.particles = [];
    this.floatingTexts = [];
    this.trail = [];
    this.toast = null;

    this.boss = {
      active: Boolean(this.level.isBoss),
      x: this.level.worldW / 2,
      y: 165,
      baseY: 165,
      hp: 3,
      maxHp: 3,
      fireTimer: 1.6,
      telegraph: 0,
      stunTimer: 0,
      hitFlash: 0,
    };

    this.camX = this.px - this.viewW / 2;
    this.camY = this.py - this.viewH / 2;
    this.camZoom = 1.04;
    this.triggerShake(0.24, 5);
    this.mode = 'PLAYING';
    this.emitHud();
  }

  public setKey(code: string, down: boolean) {
    if (down) this.keys.add(code);
    else this.keys.delete(code);
  }

  public setJoystick(dx: number, dy: number) {
    this.joyX = Math.max(-1, Math.min(1, dx));
    this.joyY = Math.max(-1, Math.min(1, dy));
  }

  public clearInputs() {
    this.keys.clear();
    this.joyX = 0;
    this.joyY = 0;
  }

  public triggerAction() {
    if (this.mode !== 'PLAYING') return;

    // First check nearby Lab terminal (target OR standby decoy!)
    const nearMachine = this.level.items.find(
      (it) => !it.collected && it.requiresInteract && Math.hypot(it.x - this.px, it.y - this.py) < 68,
    );
    if (nearMachine) {
      if (nearMachine.isTarget) {
        nearMachine.collected = true;
        this.streak++;
        sfxFixMachine();
        this.spawnBurst(nearMachine.x, nearMachine.y - 14, this.streak >= 2 ? '#ffd95a' : '#4be8d1', 18);
        this.spawnText(
          nearMachine.x,
          nearMachine.y - 42,
          this.streak >= 2 ? `x${this.streak} Fixed!` : `Fixed ${nearMachine.label}!`,
          this.streak >= 2 ? '#ffd95a' : '#68f2b2',
        );
        this.triggerShake(0.12, 3.5);
        this.emitHud();
      } else {
        this.handleWrongGrab(nearMachine);
      }
      return;
    }

    // Dash burst
    if (this.dashCd <= 0) {
      this.dashTimer = 0.17;
      this.dashCd = 0.82;
      const move = this.getMoveVector();
      const dx = move.x !== 0 || move.y !== 0 ? move.x : this.dir === 'left' ? -1 : this.dir === 'right' ? 1 : 0;
      const dy = move.x !== 0 || move.y !== 0 ? move.y : this.dir === 'up' ? -1 : this.dir === 'down' ? 1 : 0;
      const len = Math.hypot(dx, dy) || 1;
      this.vx = (dx / len) * 510;
      this.vy = (dy / len) * 510;
      sfxDash();
      this.spawnDust(this.px, this.py, 7);
    }
  }

  public triggerPeek() {
    if (this.mode !== 'PLAYING' || this.peeksLeft <= 0 || this.peekTimer > 0) return;
    this.peeksLeft = 0;
    this.peekTimer = 2.2;
    this.levelTime += 3;
    sfxPeek();
    this.showToast('Quick peek! (−3s)', 1.6);
    this.emitHud();
  }

  private handleWrongGrab(it: LevelDef['items'][number]) {
    it.decoyCooldown = 1.6;
    this.wrongGrabs++;
    this.streak = 0;
    this.levelTime += 4;
    this.damageFlash = 0.45;
    sfxWrongItem();
    this.triggerShake(0.16, 4.5);
    this.spawnBurst(it.x, it.y - 12, '#ff8b78', 10);
    this.spawnText(it.x, it.y - 44, `Wrong item! (-4s)`, '#ff9c9c');
    this.showToast(`Not on your list!`, 1.2);
    // Gentle bounce-away nudge
    const ang = Math.atan2(this.py - it.y, this.px - it.x);
    this.vx = Math.cos(ang) * 260;
    this.vy = Math.sin(ang) * 260;
    this.emitHud();
  }

  private showToast(text: string, dur: number) {
    this.toast = { text, timer: dur };
  }

  private spawnText(x: number, y: number, text: string, color: string) {
    this.floatingTexts.push({ x, y, text, color, life: 1.25, maxLife: 1.25 });
  }

  private getMoveVector() {
    let x = this.joyX;
    let y = this.joyY;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) x -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) x += 1;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) y -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) y += 1;
    const mag = Math.hypot(x, y);
    if (mag > 1) return { x: x / mag, y: y / mag };
    return { x, y };
  }

  private updateTitle(dt: number) {
    for (const w of this.titleWalkers) {
      w.x += w.spd * w.dir * dt;
      if (w.x > 1680) w.x = -60;
      if (w.x < -80) w.x = 1660;
    }
  }

  private renderTitle() {
    const ctx = this.ctx;
    const sunset: WorldPalette = {
      ...WORLD_PALETTES[1],
      skyTop: '#6cb4ee',
      skyBottom: '#ffd89e',
      hillFar: '#94b98d',
      hillNear: '#6ea168',
      groundBase: '#8cc072',
      groundAlt: '#82b669',
      pathColor: '#ecd5ad',
      pathEdge: '#c8a978',
      windowGlow: '#fff2a6',
      ambientOverlay: 'rgba(255, 224, 158, 0.08)',
      vignetteColor: 'rgba(89, 59, 41, 0.22)',
    };

    const swayCam = Math.sin(this.elapsed * 0.25) * 40 + 180;
    drawParallaxBackdrop(ctx, this.viewW, this.viewH, swayCam, this.elapsed, sunset);

    ctx.save();
    const scale = Math.max(0.8, this.viewW / 1400);
    ctx.translate(this.viewW / 2 - 780 * scale, this.viewH - 490 * scale);
    ctx.scale(scale, scale);

    ctx.fillStyle = sunset.groundBase;
    ctx.fillRect(-100, 340, 1900, 260);
    ctx.fillStyle = sunset.pathColor;
    ctx.fillRect(-100, 445, 1900, 74);

    for (const b of INTRO_BUILDINGS) drawBuilding25D(ctx, b, sunset, this.elapsed, 1);

    const walkerIds = ['boy_runner', 'girl_pink', 'boy_hoodie'] as const;
    this.titleWalkers.forEach((w, idx) => {
      const bob = Math.abs(Math.sin(this.elapsed * 6 + w.x * 0.05)) * 2.5;
      ctx.fillStyle = 'rgba(60,40,28,0.22)';
      ctx.beginPath();
      ctx.ellipse(w.x + 2, w.y + 4, 11, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      const sp = getNpcSprite(walkerIds[idx % walkerIds.length]);
      if (sp) {
        const th = 38;
        const tw = th * (sp.width / Math.max(1, sp.height));
        ctx.save();
        ctx.translate(w.x, w.y - bob);
        if (w.dir < 0) ctx.scale(-1, 1);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(sp, -tw / 2, -th + 5, tw, th);
        ctx.restore();
      }
    });

    // Show our HEROINE prominently standing on the sunset path left of center!
    drawPlayerGirl(
      ctx,
      {
        x: 490,
        y: 495,
        dir: 'down',
        speed: 0,
        walkPhase: 0,
        crouching: false,
        dashing: false,
        invulnTimer: 0,
        blinkTimer: this.elapsed % 3.5 > 3.35 ? 1 : 0,
        skin: getSkinDef(this.saveGetter().selectedSkin),
        trail: getTrailDef(this.saveGetter().selectedTrail),
      },
      520,
      this.elapsed,
      false,
    );

    ctx.restore();
    drawAtmosphereOverlay(ctx, this.viewW, this.viewH, sunset, 0);
  }

  private updateIntro(dt: number) {
    this.introTime += dt;
    if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);
  }

  private renderIntro() {
    const ctx = this.ctx;
    const t = this.introTime;
    const golden: WorldPalette = {
      ...WORLD_PALETTES[1],
      skyTop: '#2e1d3d',
      skyBottom: '#f7b267',
      hillFar: '#59334d',
      hillNear: '#47574e',
      groundBase: '#506b52',
      groundAlt: '#48614a',
      pathColor: '#c9a67d',
      pathEdge: '#876747',
      windowGlow: '#fff0a8',
      ambientOverlay: 'rgba(255, 178, 96, 0.14)',
      vignetteColor: 'rgba(12, 8, 22, 0.62)',
    };

    if (t < 0.7) {
      ctx.fillStyle = '#07050c';
      ctx.fillRect(0, 0, this.viewW, this.viewH);
      return;
    }

    const panNorm = Math.max(0, Math.min(1, (t - 0.7) / 5.4));
    const panX = panNorm * 620;
    const sx = this.shakeTimer > 0 ? (Math.random() - 0.5) * this.shakeMag * 2 : 0;
    const sy = this.shakeTimer > 0 ? (Math.random() - 0.5) * this.shakeMag * 2 : 0;

    ctx.save();
    ctx.translate(sx, sy);
    drawParallaxBackdrop(ctx, this.viewW, this.viewH, panX, this.elapsed, golden);

    const scale = Math.max(0.82, this.viewW / 1280);
    ctx.save();
    ctx.translate(-panX * scale * 0.85, this.viewH - 485 * scale);
    ctx.scale(scale, scale);

    ctx.fillStyle = golden.groundBase;
    ctx.fillRect(-100, 340, 2000, 280);
    ctx.fillStyle = golden.pathColor;
    ctx.fillRect(-100, 445, 2000, 74);

    INTRO_BUILDINGS.forEach((b, idx) => {
      const lit = Math.max(0.15, Math.min(1, (t - (1.0 + idx * 0.9)) / 0.85));
      drawBuilding25D(ctx, b, golden, this.elapsed, lit);
    });

    if (t >= 3.8) {
      const walkProg = Math.min(1, (t - 3.8) / 2.0);
      const gx = panX * 0.85 + 140 + walkProg * 280;
      const turning = t >= 5.8;
      drawPlayerGirl(
        ctx,
        {
          x: gx,
          y: 472,
          dir: turning ? 'down' : 'right',
          speed: turning ? 0 : 140,
          walkPhase: this.elapsed * 7,
          crouching: false,
          dashing: false,
          invulnTimer: 0,
          blinkTimer: 0,
          skin: getSkinDef(this.saveGetter().selectedSkin),
          trail: getTrailDef(this.saveGetter().selectedTrail),
        },
        620,
        this.elapsed,
        false,
      );
    }

    ctx.restore();
    drawAtmosphereOverlay(ctx, this.viewW, this.viewH, golden, 0);
    ctx.restore();
  }

  private updateLevel(dt: number, rawDt: number) {
    if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - rawDt);
    if (this.damageFlash > 0) this.damageFlash = Math.max(0, this.damageFlash - rawDt * 2.5);
    if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    if (this.dashCd > 0) this.dashCd = Math.max(0, this.dashCd - dt);
    if (this.peekTimer > 0) this.peekTimer = Math.max(0, this.peekTimer - rawDt);
    if (this.speedBoostTimer > 0) this.speedBoostTimer = Math.max(0, this.speedBoostTimer - dt);
    if (this.quietShieldTimer > 0) this.quietShieldTimer = Math.max(0, this.quietShieldTimer - dt);
    if (this.toast) {
      this.toast.timer -= rawDt;
      if (this.toast.timer <= 0) this.toast = null;
    }

    for (const it of this.level.items) {
      if (it.decoyCooldown && it.decoyCooldown > 0) it.decoyCooldown -= dt;
      if (!it.collected && it.driftAmp && it.baseX !== undefined && it.baseY !== undefined) {
        const ph = it.driftPhase || 0;
        it.x = it.baseX + Math.sin(this.elapsed * 1.4 + ph) * it.driftAmp;
        it.y = it.baseY + Math.cos(this.elapsed * 1.05 + ph) * (it.driftAmp * 0.65);
      }
    }

    this.nextBlink -= dt;
    if (this.nextBlink <= 0) {
      this.blinkTimer = 0.14;
      this.nextBlink = 2.8 + Math.random() * 2.5;
    }
    if (this.blinkTimer > 0) this.blinkTimer -= dt;

    this.updateParticles(rawDt);

    if (this.mode === 'CLEAR_ANIM' || this.mode === 'FAIL_ANIM') {
      const targetZoom = this.mode === 'CLEAR_ANIM' ? 1.32 : 1.14;
      this.camZoom += (targetZoom - this.camZoom) * Math.min(1, rawDt * 3.5);
      this.camX += (this.px - this.viewW / 2 - this.camX) * Math.min(1, rawDt * 5);
      this.camY += (this.py - this.viewH / 2 - this.camY) * Math.min(1, rawDt * 5);
      return;
    }

    this.levelTime += dt;
    const remaining = Math.max(0, this.level.timeLimit - this.levelTime);
    if (remaining <= 0 && !this.level.hasDeadlineRing) {
      this.triggerFail('Time ran out!');
      return;
    }

    let speedMult = 1;
    let inSilent = false;
    for (const z of this.level.zones) {
      if (this.px >= z.x && this.px <= z.x + z.w && this.py >= z.y && this.py <= z.y + z.h) {
        if (z.kind === 'messy' || z.kind === 'panic') speedMult = 0.6;
        if (z.kind === 'silent') inSilent = true;
      }
    }

    this.crouching = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') || this.keys.has('KeyC');
    if (this.crouching) speedMult *= 0.68;

    if (this.dashTimer > 0) {
      this.dashTimer -= dt;
      this.spawnTrail();
    } else {
      const move = this.getMoveVector();
      const streakMult = this.streak >= 2 ? Math.min(1.3, 1 + (this.streak - 1) * 0.1) : 1;
      const chaiMult = this.speedBoostTimer > 0 ? 1.36 : 1;
      const maxSpeed = 232 * speedMult * streakMult * chaiMult;
      this.vx += (move.x * maxSpeed - this.vx) * Math.min(1, 15 * dt);
      this.vy += (move.y * maxSpeed - this.vy) * Math.min(1, 15 * dt);
      if (Math.abs(move.x) > 0.1 || Math.abs(move.y) > 0.1) {
        if (Math.abs(move.x) >= Math.abs(move.y)) this.dir = move.x > 0 ? 'right' : 'left';
        else this.dir = move.y > 0 ? 'down' : 'up';
      }
    }

    const nextX = Math.max(36, Math.min(this.level.worldW - 36, this.px + this.vx * dt));
    const nextY = Math.max(138, Math.min(this.level.worldH - 36, this.py + this.vy * dt));
    if (!this.collidesBuildings(nextX, this.py, 15)) this.px = nextX;
    else this.vx = 0;
    if (!this.collidesBuildings(this.px, nextY, 15)) this.py = nextY;
    else this.vy = 0;

    const spd = Math.hypot(this.vx, this.vy);
    if (spd > 36) {
      this.walkPhase += dt * (spd / 40);
      this.stepTimer -= dt;
      if (this.stepTimer <= 0 && !this.crouching) {
        this.stepTimer = 0.28;
        sfxFootstep();
        this.spawnDust(this.px, this.py + 2, 1);
      }
      this.trailTimer -= dt;
      if (this.trailTimer <= 0) {
        this.trailTimer = 0.055;
        this.spawnTrail();
      }
    }

    // Check optional Campus Power-ups (Hot Chai speed burst / Headphones silent shield)
    for (const pu of this.level.powerUps) {
      if (pu.collected) continue;
      if (Math.hypot(pu.x - this.px, pu.y - this.py) < 36) {
        pu.collected = true;
        sfxPowerUp();
        if (pu.kind === 'speed_chai') {
          this.speedBoostTimer = 6.0;
          this.spawnBurst(pu.x, pu.y - 8, '#ffae38', 16);
          this.spawnText(pu.x, pu.y - 40, 'CHAI BOOST!', '#ffd95a');
          this.showToast('Hot Chai! Speed boost for 6s', 1.8);
        } else {
          this.quietShieldTimer = 7.0;
          this.spawnBurst(pu.x, pu.y - 8, '#4be8d1', 16);
          this.spawnText(pu.x, pu.y - 40, 'SILENT SHIELD!', '#7af7e3');
          this.showToast('Headphones on! Silent for 7s', 1.8);
        }
        this.emitHud();
      }
    }

    // Check pickups: ONLY needed targets collect! Wrong decoys bounce back with -4s warning!
    for (const it of this.level.items) {
      if (it.collected || it.requiresInteract) continue;
      if (Math.hypot(it.x - this.px, it.y - this.py) < 34) {
        if (it.isTarget) {
          it.collected = true;
          this.streak++;
          sfxCollect(this.streak);
          this.spawnBurst(it.x, it.y - 8, this.streak >= 2 ? '#ffd95a' : '#fff2a8', this.streak >= 2 ? 22 : 16);
          this.spawnText(
            it.x,
            it.y - 36,
            this.streak >= 2 ? `x${this.streak} ${it.label}!` : `+1 ${it.label}!`,
            this.streak >= 2 ? '#ffd95a' : '#ffe680',
          );
          if (this.boss.active && it.kind === 'focus') {
            this.boss.hp = Math.max(0, this.boss.hp - 1);
            this.boss.hitFlash = 0.45;
            this.triggerShake(0.2, 6);
            sfxBossHit();
            if (this.boss.hp <= 0) {
              this.boss.stunTimer = 4.5;
              this.showToast('Focus Complete! Reach the Exam Desk!', 2.4);
            }
          }
          this.emitHud();
        } else if (!it.decoyCooldown || it.decoyCooldown <= 0) {
          this.handleWrongGrab(it);
        }
      }
    }

    this.updateHazards(dt, inSilent && !this.crouching && this.quietShieldTimer <= 0);
    if (this.boss.active) this.updateBoss(dt);

    const targetItems = this.level.items.filter((i) => i.isTarget);
    const collected = targetItems.filter((i) => i.collected).length;
    const exitUnlocked = collected >= this.level.goalCount;
    if (exitUnlocked && Math.hypot(this.level.exitX - this.px, this.level.exitY - this.py) < 54) {
      this.triggerClear();
      return;
    }

    const exitBias = exitUnlocked ? 0.14 : 0.05;
    const targetX = this.px + (this.level.exitX - this.px) * exitBias - this.viewW / 2;
    const targetY = this.py + (this.level.exitY - this.py) * exitBias - this.viewH / 2;
    this.camX += (targetX - this.camX) * Math.min(1, dt * 6.5);
    this.camY += (targetY - this.camY) * Math.min(1, dt * 6.5);

    if (this.level.worldW > this.viewW) {
      this.camX = Math.max(-40, Math.min(this.level.worldW - this.viewW + 40, this.camX));
    } else {
      this.camX = (this.level.worldW - this.viewW) / 2;
    }
    this.camY = Math.max(-100, Math.min(Math.max(40, this.level.worldH - this.viewH + 30), this.camY));

    const nearestTargetDist = Math.min(
      Math.hypot(this.level.exitX - this.px, this.level.exitY - this.py),
      ...targetItems.filter((i) => !i.collected).map((i) => Math.hypot(i.x - this.px, i.y - this.py)),
      999,
    );
    const baseZoom = this.isMobile ? (this.isLandscape ? 0.8 : 0.88) : 1.0;
    const goalZoom = nearestTargetDist < 120 ? baseZoom + 0.07 : baseZoom;
    this.camZoom += (goalZoom - this.camZoom) * Math.min(1, dt * 3);

    this.hudEmitTimer -= rawDt;
    if (this.hudEmitTimer <= 0) {
      this.hudEmitTimer = 0.1;
      this.emitHud();
    }
  }

  private collidesBuildings(x: number, y: number, r: number): boolean {
    return this.level.buildings.some((b) => {
      if (b.kind === 'tree') return Math.hypot(x - (b.x + b.w / 2), y - (b.y + b.h)) < 18 + r * 0.4;
      return x + r > b.x && x - r < b.x + b.w && y + r > b.y && y - r < b.y + b.h;
    });
  }

  private updateHazards(dt: number, noisyInSilent: boolean) {
    for (const h of this.level.hazards) {
      if (h.kind === 'roommate') {
        h.tossTimer -= dt;
        h.telegraph = h.tossTimer <= 0.65 && h.tossTimer > 0 ? 0.65 : 0;
        if (h.tossTimer <= 0) {
          h.tossTimer = h.tossPeriod;
          if (Math.hypot(h.x - this.px, h.y - this.py) < h.r + 34) this.hurtPlayer('Woke a sleepy roommate!');
        }
        if (Math.hypot(h.x - this.px, h.y - this.py) < h.r + 12) {
          const ang = Math.atan2(this.py - h.y, this.px - h.x);
          this.px += Math.cos(ang) * 4;
          this.py += Math.sin(ang) * 4;
        }
      } else if (h.kind === 'crowd') {
        if (h.pauseTimer > 0) {
          h.pauseTimer -= dt;
          h.telegraph = h.pauseTimer;
          continue;
        }
        h.telegraph = 0;
        h.x += h.vx * dt;
        h.y += h.vy * dt;
        if (h.x < h.minX || h.x > h.maxX) {
          h.vx *= -1;
          h.x = Math.max(h.minX, Math.min(h.maxX, h.x));
          if (h.isTrolley) h.pauseTimer = 0.55;
        }
        if (h.y < h.minY || h.y > h.maxY) {
          h.vy *= -1;
          h.y = Math.max(h.minY, Math.min(h.maxY, h.y));
        }
        if (Math.hypot(h.x - this.px, h.y - this.py) < h.r + 13) {
          this.hurtPlayer(h.isTrolley ? 'Watch the canteen trolley!' : 'Bumped into the rush!');
        }
      } else if (h.kind === 'librarian') {
        h.angle = h.baseAngle + Math.sin(this.elapsed * h.sweepSpeed) * h.sweepRange;
        const dx = this.px - h.x;
        const dy = this.py - (h.y - 8);
        const dist = Math.hypot(dx, dy);
        const angToPlayer = Math.atan2(dy, dx);
        const diff = Math.abs(Math.atan2(Math.sin(angToPlayer - h.angle), Math.cos(angToPlayer - h.angle)));
        const spotted = (dist < h.coneLength && diff < h.coneHalfAngle && !this.crouching) || (noisyInSilent && dist < 240);
        if (spotted) {
          h.alert = Math.min(1, h.alert + dt * 2.4);
          if (h.alert >= 1) {
            h.alert = 0;
            this.hurtPlayer('Shhh! Librarian spotted you.');
          }
        } else {
          h.alert = Math.max(0, h.alert - dt * 1.4);
        }
      } else if (h.kind === 'spark') {
        const cycle = (this.elapsed + h.phase) % h.period;
        h.telegraph = cycle > h.period * 0.52 && cycle <= h.period * 0.72;
        h.active = cycle > h.period * 0.72;
        if (h.active && this.px > h.x - 6 && this.px < h.x + h.w + 6 && this.py > h.y - 6 && this.py < h.y + h.h + 10) {
          this.hurtPlayer('Zapped by a live lab wire!');
        }
      } else if (h.kind === 'robovac') {
        const target = h.waypoints[h.targetIdx];
        const dx = target.x - h.x;
        const dy = target.y - h.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 10) h.targetIdx = (h.targetIdx + 1) % h.waypoints.length;
        else {
          h.x += (dx / dist) * h.speed * dt;
          h.y += (dy / dist) * h.speed * dt;
        }
        if (Math.hypot(h.x - this.px, h.y - this.py) < h.r + 13) this.hurtPlayer('Robot vacuum bumped you!');
      }
    }
  }

  private updateBoss(dt: number) {
    if (this.boss.hitFlash > 0) this.boss.hitFlash -= dt;
    if (this.boss.stunTimer > 0) {
      this.boss.stunTimer -= dt;
      return;
    }
    this.boss.x = this.level.worldW / 2 + Math.sin(this.elapsed * 0.9) * 280;
    this.boss.fireTimer -= dt;
    this.boss.telegraph = this.boss.fireTimer <= 0.55 && this.boss.fireTimer > 0 ? 0.55 : 0;
    if (this.boss.fireTimer <= 0) {
      this.boss.fireTimer = Math.max(1.25, 1.95 - (3 - this.boss.hp) * 0.25);
      sfxBossThrow();
      const baseAng = Math.atan2(this.py - this.boss.y, this.px - this.boss.x);
      const count = 3 + (3 - this.boss.hp);
      for (let i = 0; i < count; i++) {
        const ang = baseAng + (i - (count - 1) / 2) * 0.24;
        this.projectiles.push({
          x: this.boss.x,
          y: this.boss.y + 30,
          vx: Math.cos(ang) * 215,
          vy: Math.sin(ang) * 215,
          r: 18,
          glyph: '?',
          life: 4.5,
          color: i % 2 === 0 ? '#ff7a98' : '#ffd166',
        });
      }
    }
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;
      pr.life -= dt;
      if (pr.life <= 0) {
        this.projectiles.splice(i, 1);
        continue;
      }
      if (Math.hypot(pr.x - this.px, pr.y - this.py) < pr.r + 12) {
        this.projectiles.splice(i, 1);
        this.hurtPlayer('Hit by a tricky question mark!');
      }
    }
  }

  private hurtPlayer(reason: string) {
    if (this.invulnTimer > 0 || this.mode !== 'PLAYING') return;
    this.hearts = Math.max(0, this.hearts - 1);
    this.heartPopKey++;
    this.invulnTimer = 1.35;
    this.damageFlash = 1;
    this.triggerShake(0.28, 9);
    sfxDamage();
    this.spawnBurst(this.px, this.py - 16, '#ff6b6b', 14);
    this.spawnText(this.px, this.py - 56, '-1 ♥', '#ff8080');
    this.showToast(reason, 1.5);
    this.emitHud();
    if (this.hearts <= 0) this.triggerFail(reason);
  }

  private triggerClear() {
    if (this.clearEmitted) return;
    this.clearEmitted = true;
    this.mode = 'CLEAR_ANIM';
    this.slowMoTimer = 1.1;
    this.triggerShake(0.32, 7);
    sfxLevelClear();
    this.spawnConfetti(this.px, this.py - 28, 56);

    const noDamage = this.hearts >= this.maxHearts;
    const underTime = this.levelTime <= this.level.starTime;
    const starsEarned = 1 + (noDamage ? 1 : 0) + (underTime ? 1 : 0);

    const result: LevelClearResult = {
      levelNumber: this.level.number,
      worldId: this.level.worldId,
      worldName: this.palette.name,
      levelTitle: this.level.title,
      timeSec: this.levelTime,
      starTime: this.level.starTime,
      starsEarned,
      noDamage,
      underTime,
      worldCompleted: this.level.localIndex === 10,
      newTotalStars: 0,
    };
    window.setTimeout(() => this.callbacks.onLevelClear(result), 850);
  }

  private triggerFail(reason: string) {
    if (this.failEmitted) return;
    this.failEmitted = true;
    this.mode = 'FAIL_ANIM';
    this.damageFlash = 1;
    this.triggerShake(0.35, 8);
    sfxLevelFail();
    window.setTimeout(() => {
      this.callbacks.onLevelFail({
        levelNumber: this.level.number,
        worldId: this.level.worldId,
        worldName: this.palette.name,
        levelTitle: this.level.title,
        reason,
        failCount: (this.saveGetter().levels[this.level.number]?.fails || 0) + 1,
      });
    }, 520);
  }

  private spawnDust(x: number, y: number, count: number) {
    const n = this.isMobile ? Math.max(1, Math.ceil(count / 2)) : count;
    for (let i = 0; i < n; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 14,
        y: y + (Math.random() - 0.5) * 6,
        vx: (Math.random() - 0.5) * 32,
        vy: -14 - Math.random() * 20,
        size: 3 + Math.random() * 4,
        color: 'rgba(255, 244, 224, 0.72)',
        life: 0.38,
        maxLife: 0.38,
        shape: 'circle',
      });
    }
  }

  private spawnBurst(x: number, y: number, color: string, count: number) {
    const n = this.isMobile ? Math.max(3, Math.ceil(count / 2)) : count;
    for (let i = 0; i < n; i++) {
      const ang = (Math.PI * 2 * i) / n + Math.random() * 0.4;
      const spd = 65 + Math.random() * 140;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 20,
        size: 4 + Math.random() * 4,
        color,
        life: 0.45 + Math.random() * 0.25,
        maxLife: 0.7,
        gravity: 220,
        shape: 'square',
      });
    }
  }

  private spawnConfetti(x: number, y: number, count: number) {
    const n = this.isMobile ? Math.max(8, Math.ceil(count / 2)) : count;
    const colors = ['#ffd166', '#ff6b6b', '#5ce1a6', '#63c5ff', '#c99cff', '#fff6e6'];
    for (let i = 0; i < n; i++) {
      const ang = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
      const spd = 120 + Math.random() * 260;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 8 + Math.random() * 5,
        color: colors[i % colors.length],
        life: 1.6 + Math.random() * 0.8,
        maxLife: 2.4,
        gravity: 340,
        shape: 'confetti',
        rot: Math.random() * 6,
        vrot: (Math.random() - 0.5) * 12,
      });
    }
  }

  private spawnTrail() {
    this.trail.push({ x: this.px, y: this.py, life: 0.36, maxLife: 0.36 });
    if (this.trail.length > 18) this.trail.shift();
  }

  private updateParticles(dt: number) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      if (pt.gravity) pt.vy += pt.gravity * dt;
      if (pt.rot !== undefined && pt.vrot) pt.rot += pt.vrot * dt;
      pt.life -= dt;
      if (pt.life <= 0) this.particles.splice(i, 1);
    }
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y -= 32 * dt;
      ft.life -= dt;
      if (ft.life <= 0) this.floatingTexts.splice(i, 1);
    }
    for (let i = this.trail.length - 1; i >= 0; i--) {
      this.trail[i].life -= dt;
      if (this.trail[i].life <= 0) this.trail.splice(i, 1);
    }
  }

  private renderLevel() {
    const ctx = this.ctx;
    const save = this.saveGetter();
    const skin = getSkinDef(save.selectedSkin);
    const trail = getTrailDef(save.selectedTrail);

    drawParallaxBackdrop(ctx, this.viewW, this.viewH, this.camX, this.elapsed, this.palette);

    const sx = this.shakeTimer > 0 ? (Math.random() - 0.5) * this.shakeMag * 2 : 0;
    const sy = this.shakeTimer > 0 ? (Math.random() - 0.5) * this.shakeMag * 2 : 0;

    ctx.save();
    ctx.translate(this.viewW / 2 + sx, this.viewH / 2 + sy);
    ctx.scale(this.camZoom, this.camZoom);
    ctx.translate(-this.viewW / 2 - this.camX, -this.viewH / 2 - this.camY);

    drawCampusGround(ctx, this.level, this.palette);
    if (this.level.hasDeadlineRing) {
      drawDeadlineRing(ctx, this.level, this.levelTime / Math.max(1, this.level.timeLimit));
    }
    drawTrail(ctx, this.trail, trail);

    const targets = this.level.items.filter((i) => i.isTarget);
    const collected = targets.filter((i) => i.collected).length;
    const exitUnlocked = collected >= this.level.goalCount;
    drawExitGate(ctx, this.level.exitX, this.level.exitY, this.level.exitLabel, exitUnlocked, this.elapsed, this.palette.accent);

    for (const h of this.level.hazards) {
      if (h.kind === 'spark') drawHazard(ctx, h, this.level.worldH, this.elapsed);
    }

    const drawList: Array<{ y: number; draw: () => void }> = [];
    for (const b of this.level.buildings) {
      drawList.push({ y: b.y + b.h, draw: () => drawBuilding25D(ctx, b, this.palette, this.elapsed, 1) });
    }
    for (const it of this.level.items) {
      const near = Math.hypot(it.x - this.px, it.y - this.py) < 76;
      drawList.push({ y: it.y + 8, draw: () => drawCollectible(ctx, it, this.elapsed, this.level.worldH, near) });
    }
    for (const pu of this.level.powerUps) {
      drawList.push({ y: pu.y + 6, draw: () => drawPowerUp(ctx, pu, this.elapsed, this.level.worldH) });
    }
    for (const npc of this.level.npcs) {
      const near = Math.hypot(npc.x - this.px, npc.y - this.py) < 120;
      drawList.push({ y: npc.y, draw: () => drawCampusNpc(ctx, npc, this.elapsed, this.level.worldH, near) });
    }
    for (const h of this.level.hazards) {
      if (h.kind === 'spark') continue;
      drawList.push({ y: h.y, draw: () => drawHazard(ctx, h, this.level.worldH, this.elapsed) });
    }
    if (this.boss.active) {
      drawList.push({ y: this.boss.baseY + 40, draw: () => drawBossPaper(ctx, this.boss, this.elapsed) });
    }
    drawList.push({
      y: this.py,
      draw: () =>
        drawPlayerGirl(
          ctx,
          {
            x: this.px,
            y: this.py,
            dir: this.dir,
            speed: Math.hypot(this.vx, this.vy),
            walkPhase: this.walkPhase,
            crouching: this.crouching,
            dashing: this.dashTimer > 0,
            invulnTimer: this.invulnTimer,
            blinkTimer: this.blinkTimer,
            skin,
            trail,
            hasHeadphones: this.quietShieldTimer > 0,
            speedBoosted: this.speedBoostTimer > 0,
            streak: this.streak,
          },
          this.level.worldH,
          this.elapsed,
        ),
    });

    drawList.sort((a, b) => a.y - b.y);
    for (const entry of drawList) entry.draw();
    drawCampusLifeDetails(ctx, this.level, this.palette, this.elapsed);

    // Show compass arrow ONLY toward the Exit Gate once all items are collected (no help finding items!)
    if (this.mode === 'PLAYING' && exitUnlocked) {
      drawObjectivePointer(ctx, this.px, this.py, this.level.exitX, this.level.exitY, true, this.elapsed);
    }

    for (const pr of this.projectiles) drawProjectile(ctx, pr);
    drawParticles(ctx, this.particles);
    drawFloatingTexts(ctx, this.floatingTexts);

    ctx.restore();
    this.renderWeather(ctx);
    drawAtmosphereOverlay(ctx, this.viewW, this.viewH, this.palette, this.damageFlash);
  }

  private renderWeather(ctx: CanvasRenderingContext2D) {
    const type = this.palette.weather;
    ctx.save();
    for (const w of this.weather) {
      const wx = ((w.x + this.elapsed * (type === 'neon' ? 28 : 14) * (type === 'dust' ? 0.5 : 1)) % (this.viewW + 40)) - 20;
      const wy = ((w.y + this.elapsed * w.spd * (type === 'neon' ? 4.2 : 0.7)) % (this.viewH + 40)) - 20;
      if (type === 'neon') {
        ctx.strokeStyle = 'rgba(110, 232, 255, 0.25)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(wx, wy);
        ctx.lineTo(wx + 3, wy + 12);
        ctx.stroke();
      } else if (type === 'mist') {
        ctx.fillStyle = 'rgba(220, 180, 255, 0.14)';
        ctx.beginPath();
        ctx.arc(wx, wy, w.s * 3.2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = type === 'sun' ? 'rgba(255, 252, 210, 0.42)' : 'rgba(255, 236, 185, 0.36)';
        ctx.beginPath();
        ctx.arc(wx, wy + Math.sin(this.elapsed * 2 + w.phase) * 8, w.s * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  private emitHud() {
    const targets = this.level.items.filter((i) => i.isTarget);
    const collected = targets.filter((i) => i.collected).length;
    const nearMachine = this.level.items.find(
      (it) => !it.collected && it.requiresInteract && Math.hypot(it.x - this.px, it.y - this.py) < 68,
    );
    const inSilentZone = this.level.zones.some(
      (z) => z.kind === 'silent' && this.px >= z.x && this.px <= z.x + z.w && this.py >= z.y && this.py <= z.y + z.h,
    );

    this.callbacks.onHudUpdate({
      levelNumber: this.level.number,
      worldId: this.level.worldId,
      worldName: this.palette.name,
      levelTitle: this.level.title,
      orderHint: this.level.orderHint,
      checklist: targets.map((t) => ({ id: t.id, kind: t.kind, label: t.label, collected: t.collected })),
      hearts: this.hearts,
      maxHearts: this.maxHearts,
      heartPopKey: this.heartPopKey,
      collected,
      totalItems: this.level.goalCount,
      wrongGrabs: this.wrongGrabs,
      timeLeft: Math.max(0, this.level.timeLimit - this.levelTime),
      timeLimit: this.level.timeLimit,
      elapsed: this.levelTime,
      dashReady: Math.max(0, Math.min(1, 1 - this.dashCd / 0.82)),
      crouching: this.crouching,
      inSilentZone,
      exitUnlocked: collected >= this.level.goalCount,
      nearInteractLabel: nearMachine ? `${nearMachine.label} [E]` : null,
      bossHp: this.boss.hp,
      bossMaxHp: this.boss.maxHp,
      isBoss: this.boss.active,
      streak: this.streak,
      peeksLeft: this.peeksLeft,
      peekTimer: this.peekTimer,
      speedBoostTimer: this.speedBoostTimer,
      quietShieldTimer: this.quietShieldTimer,
      toast: this.toast?.text || null,
    });
  }
}
