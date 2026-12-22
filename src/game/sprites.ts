import type { SkinDef, StudentArchetype, StudentBeliefState } from '../types/rumorRun';
import { getExactAssets, type ExactSpriteKey } from './assetSprites';

export type Direction = 'down' | 'up' | 'left' | 'right';

export interface StudentAppearance {
  spriteKey: ExactSpriteKey;
  hueRotate: number; // 0 for exact original colors, gentle shifts for variety in 30–60 crowds
  scale: number;
  facingLeft: boolean;
  skin: string;
  hair: string;
  shirt: string;
}

const SKIN_FILTERS: Record<string, string> = {
  classic_white: 'none',
  mint_varsity: 'hue-rotate(115deg) saturate(1.15)',
  gold_hoodie: 'sepia(0.35) saturate(1.4) brightness(1.05)',
  sunset_cardigan: 'hue-rotate(-25deg) saturate(1.25)',
  dean_blazer: 'hue-rotate(220deg) saturate(1.15)',
};

export function createStudentAppearance(seed: number, archetype: StudentArchetype): StudentAppearance {
  // Use the exact attached pixel characters mapped cleanly to personalities!
  let spriteKey: ExactSpriteKey = 'hoodieGuy';
  let hueRotate = 0;

  if (archetype === 'gossip') {
    spriteKey = 'pinkGirl';
    hueRotate = seed % 2 === 0 ? 0 : 18;
  } else if (archetype === 'panic_kid') {
    spriteKey = 'runnerBoy';
    hueRotate = 0;
  } else if (archetype === 'sleeper') {
    spriteKey = 'hoodieGuy';
    hueRotate = 0;
  } else if (archetype === 'topper') {
    spriteKey = seed % 2 === 0 ? 'hoodieGuy' : 'runnerBoy';
    hueRotate = 195;
  } else if (archetype === 'liar') {
    spriteKey = 'pinkGirl';
    hueRotate = 265;
  } else if (archetype === 'skeptic') {
    spriteKey = 'hoodieGuy';
    hueRotate = 140;
  } else {
    const cycle: ExactSpriteKey[] = ['hoodieGuy', 'runnerBoy', 'pinkGirl'];
    spriteKey = cycle[seed % cycle.length];
    // Keep roughly half in exact unmodified colors, rest gently tinted so the crowd looks lively
    hueRotate = seed % 3 === 0 ? 0 : ((seed * 47) % 160) - 80;
  }

  return {
    spriteKey,
    hueRotate,
    scale: 0.92 + ((seed * 11) % 17) / 100,
    facingLeft: seed % 2 === 0,
    skin: '#f6d0b1',
    hair: '#4a2c1d',
    shirt: '#3b82f6',
  };
}

/**
 * Draws the user's EXACT attached pixel girl character (image_e71e0195.png:
 * long wavy brown hair, raglan sweater, baggy jeans) as the playable Class Rep!
 */
export function drawPlayerSprite(
  ctx: CanvasRenderingContext2D,
  worldX: number,
  worldY: number,
  dir: Direction,
  walkPhase: number,
  moving: boolean,
  running: boolean,
  skin: SkinDef,
  hasProof: boolean,
  depthScale = 1,
  sliding = false,
  speedBoost = false,
) {
  const assets = getExactAssets();
  const sprite = assets.sprites.playerGirl;

  const hop = sliding
    ? -2 * depthScale
    : moving
      ? Math.abs(Math.sin(walkPhase)) * (running ? 9 : 5) * depthScale
      : Math.sin(walkPhase * 0.4) * 1.5 * depthScale;
  const tilt = sliding
    ? (dir === 'left' ? 0.58 : -0.58)
    : moving
      ? Math.sin(walkPhase) * (running ? 0.12 : 0.055)
      : 0;
  const squash = sliding ? -0.14 : moving ? Math.sin(walkPhase * 2) * 0.04 : 0;

  ctx.save();
  ctx.translate(Math.round(worldX), Math.round(worldY));

  // Crisp purple-tinted oval shadow under feet
  ctx.fillStyle = 'rgba(42, 18, 52, 0.36)';
  ctx.beginPath();
  ctx.ellipse(sliding ? (dir === 'left' ? 4 : -4) : 0, 2, (sliding ? 30 : 22) * depthScale, 8 * depthScale, 0, 0, Math.PI * 2);
  ctx.fill();

  // Golden speed-boost aura when Sneakers active or holding proof
  if (hasProof || speedBoost) {
    ctx.strokeStyle = speedBoost ? 'rgba(255, 190, 61, 0.98)' : 'rgba(255, 214, 70, 0.9)';
    ctx.lineWidth = speedBoost ? 3.5 : 3;
    ctx.beginPath();
    ctx.ellipse(
      0,
      2,
      (28 + Math.sin(walkPhase * 1.3) * 4) * depthScale,
      (12 + Math.sin(walkPhase * 1.3) * 1.5) * depthScale,
      0,
      0,
      Math.PI * 2,
    );
    ctx.stroke();
  }

  // Crisp player marker overhead
  const bobPin = Math.sin(walkPhase * 0.5) * 2;
  ctx.fillStyle = '#2563eb';
  ctx.beginPath();
  ctx.moveTo(0, -84 * depthScale - hop + bobPin);
  ctx.lineTo(-7 * depthScale, -95 * depthScale - hop + bobPin);
  ctx.lineTo(7 * depthScale, -95 * depthScale - hop + bobPin);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#fff4e4';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.translate(0, -hop);
  ctx.rotate(tilt);

  if (dir === 'left') {
    ctx.scale(-1, 1);
  }
  ctx.scale(1 - squash * 0.5, 1 + squash);

  const filterStr = SKIN_FILTERS[skin.id] || 'none';
  if (filterStr !== 'none') {
    ctx.filter = filterStr;
  }

  if (sprite) {
    const targetH = 82 * depthScale;
    const aspect = sprite.width / Math.max(1, sprite.height);
    const targetW = targetH * aspect;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(sprite, Math.round(-targetW / 2), Math.round(-targetH + 4), Math.round(targetW), Math.round(targetH));
  } else {
    // Quick fallback while PNG finishes decoding
    ctx.fillStyle = '#faf7f0';
    ctx.fillRect(-14, -52, 28, 36);
    ctx.fillStyle = '#f7d2b4';
    ctx.fillRect(-12, -72, 24, 22);
    ctx.fillStyle = '#5c341d';
    ctx.fillRect(-14, -76, 28, 12);
  }

  ctx.filter = 'none';

  // Floating proof clipboard beside player when carrying proof
  if (hasProof) {
    ctx.fillStyle = '#78350f';
    ctx.fillRect(18 * depthScale, -48 * depthScale, 14 * depthScale, 18 * depthScale);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(20 * depthScale, -45 * depthScale, 10 * depthScale, 13 * depthScale);
    ctx.fillStyle = '#16a34a';
    ctx.fillRect(22 * depthScale, -41 * depthScale, 6 * depthScale, 3 * depthScale);
  }

  ctx.restore();
}

/**
 * Draws a student using the user's EXACT attached pixel-art PNG characters
 * (pink-hair girl, running glasses boy, green-hoodie guy), with red/green
 * rumor belief glow rings, archetype markers, and bouncy walk animations!
 */
export function drawStudentSprite(
  ctx: CanvasRenderingContext2D,
  worldX: number,
  worldY: number,
  app: StudentAppearance,
  archetype: StudentArchetype,
  state: StudentBeliefState,
  walkPhase: number,
  moving: boolean,
  phonePingTimer: number,
  isSitting: boolean,
  timeSec: number,
  depthScale = 1,
  facingLeft = false,
  idleAnim: 'none' | 'stretch' | 'phone' | 'laugh' = 'none',
  bounceTimer = 0,
  stunned = false,
) {
  const assets = getExactAssets();
  const sprite = assets.sprites[app.spriteKey] || assets.sprites.hoodieGuy || assets.sprites.pinkGirl;

  const s = app.scale * depthScale;
  const bouncePop = bounceTimer > 0 ? Math.sin(bounceTimer * Math.PI * 3) * 0.24 : 0;
  const laughHop = !moving && idleAnim === 'laugh' ? Math.abs(Math.sin(timeSec * 12 + walkPhase)) * 3.5 * s : 0;
  const hop = moving
    ? Math.abs(Math.sin(walkPhase)) * 5.5 * s
    : isSitting
      ? 0
      : Math.sin(timeSec * 2.5 + walkPhase) * 1.2 * s + laughHop;
  const tilt = moving
    ? Math.sin(walkPhase) * (state === 'believer' ? 0.1 : 0.05)
    : idleAnim === 'stretch'
      ? Math.sin(timeSec * 3.2 + walkPhase) * 0.07
      : 0;
  const stretchY = !moving && idleAnim === 'stretch' ? 1 + Math.max(0, Math.sin(timeSec * 2.6 + walkPhase)) * 0.09 : 1;

  ctx.save();
  ctx.translate(Math.round(worldX), Math.round(worldY));

  // Belief state glow halo & pulsing ring under feet
  if (state === 'believer') {
    const pulse = 1 + Math.sin(timeSec * 8 + walkPhase) * 0.14;
    // Bright red body aura so believers pop instantly against calm green/beige campus
    const glow = ctx.createRadialGradient(0, -28 * s, 4 * s, 0, -28 * s, 38 * s * pulse);
    glow.addColorStop(0, 'rgba(239, 68, 68, 0.52)');
    glow.addColorStop(0.6, 'rgba(239, 68, 68, 0.22)');
    glow.addColorStop(1, 'rgba(239, 68, 68, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, -28 * s, 38 * s * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Strong pulsing red ring under feet
    ctx.fillStyle = 'rgba(239, 68, 68, 0.44)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 24 * s * pulse, 9.5 * s * pulse, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 2, 23 * s * pulse, 9 * s * pulse, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (state === 'informed') {
    const pulse = 1 + Math.sin(timeSec * 4.5 + walkPhase) * 0.08;
    ctx.fillStyle = 'rgba(34, 197, 94, 0.38)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 23 * s * pulse, 8.5 * s * pulse, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#15803d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 2, 22 * s * pulse, 8 * s * pulse, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    ctx.fillStyle = 'rgba(18, 12, 10, 0.24)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 16 * s, 6 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.save();
  ctx.translate(0, -hop + (isSitting ? 4 * s : 0));
  ctx.rotate(tilt);
  ctx.scale(1 - bouncePop * 0.45, stretchY + bouncePop);

  if (facingLeft) {
    ctx.scale(-1, 1);
  }

  // Slight tint for variety in crowd — exact unmodified colors when hueRotate === 0
  if (app.hueRotate !== 0) {
    ctx.filter = `hue-rotate(${app.hueRotate}deg)`;
  }

  if (sprite) {
    const baseH = app.spriteKey === 'runnerBoy' ? 62 : 68;
    const targetH = baseH * s;
    const aspect = sprite.width / Math.max(1, sprite.height);
    const targetW = targetH * aspect;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(sprite, Math.round(-targetW / 2), Math.round(-targetH + 3), Math.round(targetW), Math.round(targetH));
  } else {
    ctx.fillStyle = app.shirt;
    ctx.fillRect(-10 * s, -42 * s, 20 * s, 26 * s);
    ctx.fillStyle = app.skin;
    ctx.fillRect(-9 * s, -56 * s, 18 * s, 16 * s);
  }

  ctx.filter = 'none';
  ctx.restore();

  // Tiny idle props: checking phone / laughing dot
  if (!moving && phonePingTimer <= 0) {
    if (idleAnim === 'phone') {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(10 * s, -36 * s - hop, 6 * s, 9 * s);
      ctx.fillStyle = '#7dd3fc';
      ctx.fillRect(11 * s, -35 * s - hop, 4 * s, 6 * s);
    } else if (idleAnim === 'laugh' && Math.sin(timeSec * 8 + walkPhase) > 0.2) {
      ctx.fillStyle = '#2a1d17';
      ctx.font = `bold ${Math.max(8, Math.round(9 * s))}px monospace`;
      ctx.textAlign = 'left';
      ctx.fillText('ha', 11 * s, -54 * s - hop);
    }
  }

  // Overhead state marker (stunned stars / phone ping / ! / ✓ / z / ?)
  const headY = -72 * s - hop;
  if (stunned) {
    for (let k = 0; k < 3; k++) {
      const a = timeSec * 8 + (k * Math.PI * 2) / 3;
      const sx = Math.cos(a) * 14 * s;
      const sy = Math.sin(a) * 5 * s;
      ctx.fillStyle = '#fde047';
      ctx.strokeStyle = '#311b36';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(sx, headY - 6 + sy, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (phonePingTimer > 0) {
    const bounce = Math.sin(timeSec * 14) * 3;
    ctx.fillStyle = '#fff5df';
    ctx.fillRect(-10, headY - 12 - bounce, 20, 18);
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2;
    ctx.strokeRect(-10, headY - 12 - bounce, 20, 18);
    ctx.fillStyle = '#111827';
    ctx.fillRect(-4, headY - 9 - bounce, 8, 12);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-2, headY - 6 - bounce, 4, 6);
  } else if (state === 'believer') {
    ctx.fillStyle = '#ef4444';
    ctx.strokeStyle = '#fff5df';
    ctx.lineWidth = 3;
    ctx.font = `bold ${Math.round(13 * Math.max(0.85, s))}px "Press Start 2P", monospace`;
    ctx.textAlign = 'center';
    ctx.strokeText('!', 0, headY + 4);
    ctx.fillText('!', 0, headY + 4);
  } else if (state === 'informed') {
    ctx.fillStyle = '#16a34a';
    ctx.fillRect(-7, headY - 8, 14, 14);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-7, headY - 8, 14, 14);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('✓', 0, headY + 2);
  } else if (archetype === 'sleeper') {
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#2a1d17';
    ctx.lineWidth = 2;
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.strokeText('z', 10 * s, headY + 6 + Math.sin(timeSec * 2) * 2);
    ctx.fillText('z', 10 * s, headY + 6 + Math.sin(timeSec * 2) * 2);
  } else if (archetype === 'skeptic') {
    ctx.fillStyle = '#38bdf8';
    ctx.strokeStyle = '#2a1d17';
    ctx.lineWidth = 2;
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.strokeText('?', 0, headY + 4);
    ctx.fillText('?', 0, headY + 4);
  }

  ctx.restore();
}
