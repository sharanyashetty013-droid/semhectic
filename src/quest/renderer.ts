import type {
  AnyHazard,
  BossPaper,
  BuildingBlock,
  CampusNpc,
  CollectibleItem,
  Direction,
  FloorZone,
  LevelDef,
  PowerUpItem,
  Projectile,
  SkinDef,
  TrailDef,
  WorldPalette,
} from './types';
import { getGirlSprite, getNpcSprite } from './sprite';

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  gravity?: number;
  shape?: 'circle' | 'square' | 'confetti';
  rot?: number;
  vrot?: number;
}

export interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface TrailNode {
  x: number;
  y: number;
  life: number;
  maxLife: number;
}

export interface PlayerRenderState {
  x: number;
  y: number;
  dir: Direction;
  speed: number;
  walkPhase: number;
  crouching: boolean;
  dashing: boolean;
  invulnTimer: number;
  blinkTimer: number;
  skin: SkinDef;
  trail: TrailDef;
  hasHeadphones?: boolean;
  speedBoosted?: boolean;
  streak?: number;
}

/**
 * Fake 2.5D perspective scale: entities lower on screen appear larger.
 */
export function getDepthScale(worldY: number, worldH: number): number {
  const norm = Math.max(0, Math.min(1, worldY / Math.max(1, worldH)));
  return 0.9 + norm * 0.28;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const cr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + cr, y);
  ctx.lineTo(x + w - cr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + cr);
  ctx.lineTo(x + w, y + h - cr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - cr, y + h);
  ctx.lineTo(x + cr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - cr);
  ctx.lineTo(x, y + cr);
  ctx.quadraticCurveTo(x, y, x + cr, y);
  ctx.closePath();
}

export function drawParallaxBackdrop(
  ctx: CanvasRenderingContext2D,
  viewW: number,
  viewH: number,
  camX: number,
  elapsed: number,
  palette: WorldPalette,
) {
  const sky = ctx.createLinearGradient(0, 0, 0, viewH * 0.55);
  sky.addColorStop(0, palette.skyTop);
  sky.addColorStop(1, palette.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, viewW, viewH);

  // Sun / Moon orb
  const orbX = viewW * 0.78 - camX * 0.04;
  const orbY = viewH * 0.14;
  const orbGlow = ctx.createRadialGradient(orbX, orbY, 6, orbX, orbY, 128);
  orbGlow.addColorStop(0, palette.windowGlow);
  orbGlow.addColorStop(0.35, palette.id === 4 ? 'rgba(99, 245, 208, 0.25)' : 'rgba(255, 224, 150, 0.35)');
  orbGlow.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = orbGlow;
  ctx.beginPath();
  ctx.arc(orbX, orbY, 128, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = palette.id === 4 ? '#c9fff3' : '#fff5d6';
  ctx.beginPath();
  ctx.arc(orbX, orbY, palette.id === 4 ? 22 : 30, 0, Math.PI * 2);
  ctx.fill();

  if (palette.id >= 3) {
    ctx.fillStyle = palette.id === 4 ? '#aef8ff' : '#fff6d6';
    for (let i = 0; i < 36; i++) {
      const sx = ((i * 197 + 40) % (viewW + 160)) - (camX * 0.03) % 160;
      const sy = (i * 71) % Math.floor(viewH * 0.32);
      const twinkle = 0.4 + 0.6 * Math.sin(elapsed * 1.8 + i * 1.7);
      ctx.globalAlpha = twinkle * (palette.id === 3 ? 0.55 : 0.85);
      ctx.fillRect(sx, sy, 2 + (i % 2), 2 + (i % 2));
    }
    ctx.globalAlpha = 1;
  }

  // Drifting clouds
  ctx.fillStyle = palette.cloud;
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 290 + elapsed * (8 + (i % 3) * 4) - camX * 0.08) % (viewW + 260)) - 130;
    const cy = 42 + (i % 3) * 34;
    drawRoundedRect(ctx, cx, cy, 110 + (i % 2) * 38, 22, 11);
    ctx.fill();
    drawRoundedRect(ctx, cx + 22, cy - 12, 62, 22, 11);
    ctx.fill();
  }

  // Far rolling hills
  ctx.fillStyle = palette.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, viewH * 0.38);
  for (let x = 0; x <= viewW + 40; x += 40) {
    const h = Math.sin((x + camX * 0.14) * 0.005) * 28 + Math.cos((x + camX * 0.14) * 0.011) * 14;
    ctx.lineTo(x, viewH * 0.28 + h);
  }
  ctx.lineTo(viewW, viewH);
  ctx.lineTo(0, viewH);
  ctx.closePath();
  ctx.fill();

  // Near rolling hills
  ctx.fillStyle = palette.hillNear;
  ctx.beginPath();
  ctx.moveTo(0, viewH * 0.44);
  for (let x = 0; x <= viewW + 40; x += 40) {
    const h = Math.sin((x + camX * 0.26) * 0.007 + 2) * 20 + Math.cos((x + camX * 0.26) * 0.015) * 10;
    ctx.lineTo(x, viewH * 0.34 + h);
  }
  ctx.lineTo(viewW, viewH);
  ctx.lineTo(0, viewH);
  ctx.closePath();
  ctx.fill();
}

export function drawCampusGround(
  ctx: CanvasRenderingContext2D,
  level: LevelDef,
  palette: WorldPalette,
) {
  const tileSize = 64;
  ctx.fillStyle = palette.groundBase;
  ctx.fillRect(0, 120, level.worldW, level.worldH - 120);

  ctx.fillStyle = palette.groundAlt;
  for (let y = 120; y < level.worldH; y += tileSize) {
    for (let x = 0; x < level.worldW; x += tileSize) {
      if ((x / tileSize + y / tileSize) % 2 === 0) {
        ctx.fillRect(x, y, tileSize, tileSize);
      }
    }
  }

  // Main campus walkway ribbon
  ctx.fillStyle = palette.pathEdge;
  drawRoundedRect(ctx, 28, level.worldH / 2 - 64, level.worldW - 56, 128, 28);
  ctx.fill();
  ctx.fillStyle = palette.pathColor;
  drawRoundedRect(ctx, 34, level.worldH / 2 - 54, level.worldW - 68, 108, 22);
  ctx.fill();

  for (let x = 220; x < level.worldW - 200; x += 320) {
    ctx.fillStyle = palette.pathEdge;
    ctx.fillRect(x - 42, 130, 84, level.worldH - 160);
    ctx.fillStyle = palette.pathColor;
    ctx.fillRect(x - 34, 130, 68, level.worldH - 160);
  }

  // Subtle decorative flower tufts along grass edges
  for (let i = 0; i < 18; i++) {
    const fx = 90 + (i * 173) % (level.worldW - 140);
    const fy = i % 2 === 0 ? 154 + (i % 3) * 18 : level.worldH - 58 - (i % 3) * 14;
    ctx.fillStyle = palette.id === 4 ? '#4be8d1' : palette.id === 3 ? '#d5a87a' : '#fff0b3';
    ctx.fillRect(fx, fy, 4, 4);
    ctx.fillStyle = palette.id === 4 ? '#63c5ff' : '#ff91a4';
    ctx.fillRect(fx + 5, fy + 2, 3, 3);
  }

  ctx.fillStyle = palette.wallSide;
  ctx.fillRect(0, level.worldH - 22, level.worldW, 26);

  for (const z of level.zones) drawFloorZone(ctx, z);

  ctx.fillStyle = palette.pathEdge;
  ctx.fillRect(0, 110, level.worldW, 14);
}

function drawFloorZone(ctx: CanvasRenderingContext2D, z: FloorZone) {
  if (z.kind === 'messy') {
    ctx.fillStyle = 'rgba(130, 92, 62, 0.38)';
    drawRoundedRect(ctx, z.x, z.y, z.w, z.h, 16);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 228, 196, 0.42)';
    ctx.fillRect(z.x + 14, z.y + 12, 18, 10);
    ctx.fillRect(z.x + z.w - 36, z.y + z.h - 20, 22, 10);
    ctx.fillStyle = 'rgba(240, 120, 90, 0.45)';
    ctx.fillRect(z.x + z.w * 0.45, z.y + 24, 14, 14);
  } else if (z.kind === 'silent') {
    ctx.fillStyle = 'rgba(244, 192, 109, 0.16)';
    drawRoundedRect(ctx, z.x, z.y, z.w, z.h, 12);
    ctx.fill();
    ctx.strokeStyle = 'rgba(244, 192, 109, 0.65)';
    ctx.lineWidth = 2;
    ctx.setLineDash([7, 6]);
    ctx.strokeRect(z.x + 2, z.y + 2, z.w - 4, z.h - 4);
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255, 232, 185, 0.9)';
    ctx.font = '600 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SILENT · SHIFT', z.x + z.w / 2, z.y + z.h / 2 + 4);
  } else if (z.kind === 'panic') {
    ctx.fillStyle = 'rgba(196, 92, 168, 0.32)';
    drawRoundedRect(ctx, z.x, z.y, z.w, z.h, 30);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 130, 196, 0.52)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 210, 235, 0.85)';
    ctx.font = '700 11px "Pixelify Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PANIC', z.x + z.w / 2, z.y + z.h / 2 + 4);
  }
}

export function drawBuilding25D(
  ctx: CanvasRenderingContext2D,
  b: BuildingBlock,
  palette: WorldPalette,
  elapsed: number,
  lightFactor = 1,
) {
  const shadowOffX = Math.max(8, b.roofH * 0.22);
  const shadowOffY = Math.max(8, b.roofH * 0.2);

  ctx.fillStyle = 'rgba(14, 10, 22, 0.28)';
  if (b.kind === 'tree') {
    ctx.beginPath();
    ctx.ellipse(b.x + b.w / 2 + 12, b.y + b.h + 4, b.w * 0.72, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6c4932';
    ctx.fillRect(b.x + b.w / 2 - 7, b.y + b.h - b.roofH * 0.55, 14, b.roofH * 0.55 + 6);
    const sway = Math.sin(elapsed * 1.4 + b.x * 0.03) * 2.5;
    ctx.fillStyle = palette.id === 3 ? '#3b5748' : palette.id >= 4 ? '#224752' : '#4a8546';
    ctx.beginPath();
    ctx.arc(b.x + b.w / 2 + sway, b.y + b.h - b.roofH * 0.72, b.w * 0.65, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = palette.id === 3 ? '#58785d' : palette.id >= 4 ? '#346972' : '#69aa57';
    ctx.beginPath();
    ctx.arc(b.x + b.w / 2 - 6 + sway, b.y + b.h - b.roofH * 0.85, b.w * 0.45, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  drawRoundedRect(ctx, b.x + shadowOffX, b.y + shadowOffY, b.w, b.h, 6);
  ctx.fill();

  const topY = b.y - b.roofH;
  const topColor =
    b.colorTop ||
    (b.kind === 'bed' ? '#ffdfb0' : b.kind === 'bench' ? '#cf9b68' : b.kind === 'shelf' ? '#875c40' : b.kind === 'desk' ? '#706a8a' : palette.wallTop);
  const frontColor =
    b.colorFront ||
    (b.kind === 'bed' ? '#c98863' : b.kind === 'bench' ? '#8c5d37' : b.kind === 'shelf' ? '#523422' : b.kind === 'desk' ? '#47405d' : palette.wallFront);

  ctx.fillStyle = frontColor;
  ctx.fillRect(b.x, b.y + b.h - b.roofH, b.w, b.roofH);

  ctx.fillStyle = palette.wallSide;
  ctx.beginPath();
  ctx.moveTo(b.x + b.w, topY + b.h);
  ctx.lineTo(b.x + b.w + 8, topY + b.h - 6);
  ctx.lineTo(b.x + b.w + 8, b.y + b.h - 6);
  ctx.lineTo(b.x + b.w, b.y + b.h);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = topColor;
  ctx.fillRect(b.x, topY, b.w, b.h);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.fillRect(b.x, topY, b.w, 6);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
  ctx.fillRect(b.x, topY + b.h - 5, b.w, 5);

  if (b.kind === 'hostel' || b.kind === 'canteen' || b.kind === 'library' || b.kind === 'lab' || b.kind === 'hall') {
    const cols = Math.max(2, Math.floor((b.w - 36) / 48));
    for (let i = 0; i < cols; i++) {
      const wx = b.x + 22 + i * ((b.w - 44) / cols);
      const wy = b.y + b.h - b.roofH + 14;
      ctx.fillStyle = lightFactor > 0.2 ? palette.windowGlow : 'rgba(25, 22, 36, 0.72)';
      ctx.globalAlpha = Math.max(0.25, Math.min(1, lightFactor));
      ctx.fillRect(wx, wy, 20, 20);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = 'rgba(40, 24, 24, 0.45)';
      ctx.lineWidth = 2;
      ctx.strokeRect(wx, wy, 20, 20);
    }
    ctx.fillStyle = '#3b2421';
    drawRoundedRect(ctx, b.x + b.w / 2 - 14, b.y + b.h - 26, 28, 26, 4);
    ctx.fill();
  } else if (b.kind === 'shelf') {
    const spineColors = ['#e06a5f', '#60a8d8', '#f0b857', '#67bd8b', '#b57bd4'];
    for (let row = 0; row < 2; row++) {
      const sy = b.y + b.h - b.roofH + 8 + row * 18;
      ctx.fillStyle = '#2d1a12';
      ctx.fillRect(b.x + 8, sy, b.w - 16, 12);
      for (let i = 0; i < 8; i++) {
        ctx.fillStyle = spineColors[(i + row * 2) % spineColors.length];
        ctx.fillRect(b.x + 11 + i * 11, sy + 2, 8, 9);
      }
    }
  } else if (b.kind === 'bed') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(b.x + 10, topY + 10, 28, 32);
    ctx.fillStyle = '#6da4d8';
    ctx.fillRect(b.x + 42, topY + 6, b.w - 50, 40);
  }

  if (b.label) {
    const labelW = Math.min(b.w - 12, b.label.length * 8 + 20);
    const lx = b.x + b.w / 2 - labelW / 2;
    const ly = topY + b.h / 2 - 10;
    ctx.fillStyle = '#fffbf2';
    drawRoundedRect(ctx, lx, ly, labelW, 20, 5);
    ctx.fill();
    ctx.strokeStyle = '#593b29';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#3c281c';
    ctx.font = '700 10px "Pixelify Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(b.label, b.x + b.w / 2, topY + b.h / 2 + 4);
  }
}

export function drawExitGate(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  label: string,
  unlocked: boolean,
  elapsed: number,
  accent: string,
) {
  const pulse = 0.8 + Math.sin(elapsed * 4) * 0.2;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.26)';
  ctx.beginPath();
  ctx.ellipse(x + 6, y + 18, 42, 16, 0, 0, Math.PI * 2);
  ctx.fill();

  const grad = ctx.createRadialGradient(x, y, 6, x, y, 56 * pulse);
  if (unlocked) {
    grad.addColorStop(0, 'rgba(116, 255, 190, 0.75)');
    grad.addColorStop(0.55, 'rgba(92, 225, 166, 0.28)');
    grad.addColorStop(1, 'rgba(92, 225, 166, 0)');
  } else {
    grad.addColorStop(0, 'rgba(255, 196, 120, 0.24)');
    grad.addColorStop(1, 'rgba(255, 196, 120, 0)');
  }
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, 56 * pulse, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = unlocked ? '#68f2b2' : 'rgba(255, 224, 178, 0.52)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(x, y + 8, 32, 14, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = unlocked ? '#68f2b2' : accent;
  ctx.fillRect(x - 32, y - 36, 8, 44);
  ctx.fillRect(x + 24, y - 36, 8, 44);
  ctx.fillRect(x - 36, y - 42, 72, 9);

  ctx.fillStyle = unlocked ? '#d8ffec' : 'rgba(255, 240, 215, 0.75)';
  ctx.font = '700 10px "Pixelify Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(unlocked ? `${label} · GO!` : label, x, y - 48 - (unlocked ? Math.sin(elapsed * 5) * 3 : 0));
}

export function drawCollectible(
  ctx: CanvasRenderingContext2D,
  it: CollectibleItem,
  elapsed: number,
  worldH: number,
  nearPlayer: boolean,
) {
  if (it.collected) return;
  const s = getDepthScale(it.y, worldH) * 1.15;
  // Equal subtle bob so targets aren't given away by motion
  const bob = Math.sin(elapsed * 2.8 + it.x * 0.05) * 3;

  // Grounded drop shadow right underneath the floating item
  ctx.fillStyle = 'rgba(60, 40, 28, 0.22)';
  ctx.beginPath();
  ctx.ellipse(it.x + 2, it.y + 4, 13 * s, 5 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(it.x, it.y - 6 + bob);
  ctx.scale(s, s);

  // Target & decoy crisp pixel illustrations
  if (it.kind === 'machine' || it.kind === 'standby_mac') {
    const isFaulty = it.kind === 'machine';
    ctx.fillStyle = '#334c6b';
    ctx.fillRect(-16, -24, 32, 30);
    ctx.fillStyle = '#5c7ea6';
    ctx.fillRect(-16, -32, 32, 10);
    ctx.fillStyle = isFaulty ? (Math.sin(elapsed * 10) > 0 ? '#ff5d6c' : '#ffb84d') : '#49c98f';
    ctx.fillRect(-11, -20, 22, 14);
    ctx.fillStyle = '#1b2638';
    ctx.fillRect(-6, -2, 12, 6);
  } else if (it.kind === 'focus') {
    ctx.fillStyle = '#ffe588';
    ctx.beginPath();
    ctx.arc(0, -6, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ff9f43';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(0, -6, 17, 6, elapsed * 1.4, 0, Math.PI * 2);
    ctx.stroke();
  } else if (it.kind === 'page') {
    ctx.fillStyle = '#fff5dc';
    ctx.fillRect(-9, -15, 18, 22);
    ctx.fillStyle = '#9e7c58';
    ctx.fillRect(-6, -10, 12, 2);
    ctx.fillRect(-6, -5, 10, 2);
    ctx.fillRect(-6, 0, 11, 2);
  } else if (it.kind === 'chai') {
    ctx.fillStyle = '#fff4e0';
    ctx.fillRect(-7, -11, 14, 15);
    ctx.fillStyle = '#b86c36';
    ctx.fillRect(-6, -10, 12, 4);
    ctx.strokeStyle = '#fff4e0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(8, -4, 4, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
  } else if (it.kind === 'keys') {
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-4, -8, 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(2, -9, 10, 3);
    ctx.fillRect(9, -6, 3, 4);
  } else if (it.kind === 'books') {
    ctx.fillStyle = '#5c9ee6';
    ctx.fillRect(-10, -10, 20, 8);
    ctx.fillStyle = '#e06c64';
    ctx.fillRect(-8, -17, 16, 7);
    ctx.fillStyle = '#fff5e0';
    ctx.fillRect(-8, -9, 16, 2);
  } else if (it.kind === 'charger') {
    ctx.fillStyle = '#e6eef5';
    ctx.fillRect(-8, -12, 16, 12);
    ctx.fillStyle = '#60d394';
    ctx.fillRect(-4, -8, 8, 4);
    ctx.fillStyle = '#9aa8b8';
    ctx.fillRect(-5, -16, 3, 4);
    ctx.fillRect(2, -16, 3, 4);
  } else if (it.kind === 'lanyard') {
    ctx.strokeStyle = '#4f9ef8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-6, -18);
    ctx.lineTo(0, -6);
    ctx.lineTo(6, -18);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-6, -6, 12, 13);
    ctx.fillStyle = '#ff6b6b';
    ctx.fillRect(-4, -3, 8, 3);
  } else if (it.kind === 'slipper') {
    ctx.fillStyle = '#73859c';
    drawRoundedRect(ctx, -10, -8, 20, 9, 4);
    ctx.fill();
    ctx.fillStyle = '#48596e';
    ctx.fillRect(-4, -10, 8, 5);
  } else if (it.kind === 'sock') {
    ctx.fillStyle = '#a495b5';
    ctx.fillRect(-5, -14, 7, 13);
    ctx.fillRect(-5, -5, 13, 6);
  } else if (it.kind === 'gossip_mag') {
    ctx.fillStyle = '#df6fa2';
    ctx.fillRect(-9, -14, 18, 20);
    ctx.fillStyle = '#fff0b3';
    ctx.fillRect(-6, -11, 12, 5);
    ctx.fillStyle = '#4d2240';
    ctx.fillRect(-6, -3, 12, 6);
  } else if (it.kind === 'meme_note') {
    ctx.fillStyle = '#d6d0e0';
    ctx.fillRect(-8, -12, 16, 16);
    ctx.fillStyle = '#6c5f7d';
    ctx.fillRect(-5, -7, 10, 2);
    ctx.fillRect(-5, -2, 8, 2);
  } else if (it.kind === 'burnt_toast') {
    ctx.fillStyle = '#4f3a30';
    drawRoundedRect(ctx, -10, -13, 20, 16, 4);
    ctx.fill();
    ctx.fillStyle = '#2d211b';
    ctx.fillRect(-6, -9, 12, 9);
  } else if (it.kind === 'empty_plate') {
    ctx.fillStyle = '#c6ced6';
    ctx.beginPath();
    ctx.ellipse(0, -4, 12, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7e8894';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  } else if (it.kind === 'phone_distract') {
    ctx.fillStyle = '#2b2438';
    drawRoundedRect(ctx, -7, -15, 14, 22, 3);
    ctx.fill();
    ctx.fillStyle = '#ff6f91';
    ctx.fillRect(-5, -11, 10, 13);
  } else {
    const color =
      it.kind === 'samosa' ? '#e5a44d' : it.kind === 'dosa' ? '#d89b42' : it.kind === 'puff' ? '#f0bc68' : it.kind === 'maggi' ? '#ffd147' : '#ff7b8a';
    ctx.fillStyle = color;
    drawRoundedRect(ctx, -10, -12, 20, 14, 5);
    ctx.fill();
    ctx.fillStyle = '#fff5e0';
    ctx.fillRect(-6, -8, 6, 3);
  }

  ctx.restore();

  // Neutral label badge shown ONLY when player walks close — no target vs decoy giveaway!
  if (nearPlayer) {
    const labelY = it.y - (it.kind === 'machine' || it.kind === 'standby_mac' ? 50 : 34) + bob * 0.4;
    const tag = it.requiresInteract ? `E · ${it.label}` : it.label;
    const tw = Math.max(48, tag.length * 6.8 + 16);
    ctx.fillStyle = '#fffbf2';
    drawRoundedRect(ctx, it.x - tw / 2, labelY - 13, tw, 19, 6);
    ctx.fill();
    ctx.strokeStyle = '#593b29';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.fillStyle = '#3c281c';
    ctx.font = '700 10px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(tag, it.x, labelY);
  }
}

/**
 * Renders the user's real uploaded pixel-art girl sprite with crisp nearest-neighbor
 * scaling, walk bounce/tilt, crouch squash, dash lean, and golden locator ring.
 */
export function drawPlayerGirl(
  ctx: CanvasRenderingContext2D,
  p: PlayerRenderState,
  worldH: number,
  elapsed: number,
  showBeacon = true,
) {
  const depth = getDepthScale(p.y, worldH);
  const flash = p.invulnTimer > 0 && Math.floor(elapsed * 16) % 2 === 0;
  const moving = p.speed > 10;
  const bob = moving ? Math.abs(Math.sin(p.walkPhase * 2)) * 5 : Math.sin(elapsed * 2.8) * 1.4;
  const sprite = getGirlSprite(p.skin.id);

  ctx.save();
  ctx.translate(p.x, p.y);

  // Subtle ground ring (mint for headphones, bright gold for speed boost, soft gold otherwise)
  if (showBeacon) {
    ctx.strokeStyle = p.hasHeadphones
      ? '#38ba86'
      : p.speedBoosted
        ? '#ffae38'
        : p.dashing
          ? '#38ba86'
          : 'rgba(255, 206, 92, 0.85)';
    ctx.lineWidth = p.speedBoosted || p.hasHeadphones ? 3.2 : 2.6;
    ctx.beginPath();
    ctx.ellipse(0, 4, (22 + Math.sin(elapsed * (p.speedBoosted ? 8 : 4)) * 2.5) * depth, 9 * depth, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Soft down-right drop shadow
  ctx.fillStyle = 'rgba(60, 40, 28, 0.28)';
  ctx.beginPath();
  ctx.ellipse(5, 5, 17 * depth, 6.8 * depth, 0, 0, Math.PI * 2);
  ctx.fill();

  if (flash) ctx.globalAlpha = 0.45;

  if (sprite) {
    const targetH = 66 * depth;
    const aspect = sprite.width / Math.max(1, sprite.height);
    const drawW = targetH * aspect;
    const drawH = targetH;
    const tilt = moving ? Math.sin(p.walkPhase * 2) * 0.08 : Math.sin(elapsed * 2.2) * 0.015;
    const dashTilt = p.dashing ? (p.dir === 'left' ? -0.18 : 0.18) : 0;

    ctx.save();
    ctx.translate(0, -bob);
    ctx.rotate(tilt + dashTilt);

    if (p.dir === 'left') ctx.scale(-1, 1);
    if (p.crouching) ctx.scale(1.06, 0.78);
    else if (p.dashing) ctx.scale(1.12, 0.9);

    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(sprite, -drawW / 2, -drawH + 6, drawW, drawH);

    // Real pixel accessories drawn right on the girl sprite!
    if (p.skin.id === 'hoodie') {
      // Cozy amber hair clip
      ctx.fillStyle = '#ffae38';
      ctx.fillRect(-drawW * 0.22, -drawH * 0.78, 7, 4);
      ctx.strokeStyle = '#593b29';
      ctx.lineWidth = 1;
      ctx.strokeRect(-drawW * 0.22, -drawH * 0.78, 7, 4);
    } else if (p.skin.id === 'kurta') {
      // Mint flower hair pin
      ctx.fillStyle = '#5ce1a6';
      ctx.beginPath();
      ctx.arc(drawW * 0.2, -drawH * 0.79, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fffbf2';
      ctx.fillRect(drawW * 0.2 - 1, -drawH * 0.79 - 1, 2, 2);
    }

    if (p.hasHeadphones) {
      // Crisp teal pixel headphones band + ear cups!
      ctx.strokeStyle = '#24524c';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, -drawH * 0.72, drawW * 0.34, Math.PI * 1.05, Math.PI * 1.95);
      ctx.stroke();
      ctx.fillStyle = '#4be8d1';
      ctx.strokeStyle = '#24524c';
      ctx.lineWidth = 1.6;
      drawRoundedRect(ctx, -drawW * 0.4, -drawH * 0.72, 7, 11, 3);
      ctx.fill();
      ctx.stroke();
      drawRoundedRect(ctx, drawW * 0.4 - 7, -drawH * 0.72, 7, 11, 3);
      ctx.fill();
      ctx.stroke();
    }

    // Floating golden streak sparkles when on a combo >= 2!
    if ((p.streak || 0) >= 2) {
      const count = Math.min(4, p.streak || 0);
      for (let i = 0; i < count; i++) {
        const ang = elapsed * 3.8 + (i * Math.PI * 2) / count;
        const sx = Math.cos(ang) * (drawW * 0.56);
        const sy = -drawH * 0.55 + Math.sin(ang) * 12;
        ctx.fillStyle = '#ffd95a';
        ctx.fillRect(sx - 2.5, sy - 2.5, 5, 5);
        ctx.fillStyle = '#fffbf2';
        ctx.fillRect(sx - 1, sy - 1, 2, 2);
      }
    }

    // Tiny stealth label when crouching
    if (p.crouching) {
      ctx.fillStyle = '#fffbf2';
      ctx.strokeStyle = '#593b29';
      ctx.lineWidth = 1.5;
      drawRoundedRect(ctx, -18, -drawH - 12, 36, 14, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#3c281c';
      ctx.font = '700 8px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('SHH', 0, -drawH - 2);
    }
    ctx.restore();
    ctx.restore();
    return;
  }

  // Fallback vector heroine only while image decodes on frame 0
  const s = depth * 1.42;
  const legSwing = moving ? Math.sin(p.walkPhase * 2) * 5.5 : 0;
  const crouchDrop = p.crouching ? 6 : 0;
  const hairSway = moving ? Math.sin(p.walkPhase * 2.2) * 2.5 : Math.sin(elapsed * 2.1) * 1.2;
  ctx.scale(s, s);
  if (p.dashing) ctx.scale(1.14, 0.9);

  // Shoes
  ctx.fillStyle = '#2d2028';
  drawRoundedRect(ctx, -7.5 + legSwing * 0.4, -3, 6.5, 5.5, 2);
  ctx.fill();
  drawRoundedRect(ctx, 1 - legSwing * 0.4, -3, 6.5, 5.5, 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-6 + legSwing * 0.4, 0.5, 4, 1.5);
  ctx.fillRect(2 - legSwing * 0.4, 0.5, 4, 1.5);

  // Skirt / pants
  ctx.fillStyle = '#384b6e';
  drawRoundedRect(ctx, -8.5, -14 + crouchDrop - bob * 0.35, 17, 12, 2);
  ctx.fill();

  // Flowing back hair behind torso
  ctx.fillStyle = '#4e2c1e';
  drawRoundedRect(ctx, -11.5 + hairSway * 0.5, -34 + crouchDrop - bob, 23, 21, 6);
  ctx.fill();

  // Backpack
  if (p.dir === 'up') {
    ctx.fillStyle = '#d96b59';
    drawRoundedRect(ctx, -9.5, -30 + crouchDrop - bob, 19, 17, 4);
    ctx.fill();
    ctx.fillStyle = '#ffbe76';
    ctx.fillRect(-6.5, -22 + crouchDrop - bob, 13, 3.5);
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.arc(0, -17 + crouchDrop - bob, 2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#c95b4b';
    drawRoundedRect(ctx, p.dir === 'left' ? 5.5 : -11.5, -29 + crouchDrop - bob, 6.5, 14, 2);
    ctx.fill();
  }

  // Sweater / Hoodie / Kurta torso
  ctx.fillStyle = p.skin.topShade;
  drawRoundedRect(ctx, -9.5, -29 + crouchDrop - bob, 19, 16, 4);
  ctx.fill();
  ctx.fillStyle = p.skin.topColor;
  drawRoundedRect(ctx, -8.5, -30 + crouchDrop - bob, 17, 15, 4);
  ctx.fill();
  // Accent collar / scarf / kurta trim
  ctx.fillStyle = p.skin.accentColor;
  ctx.fillRect(-6.5, -30 + crouchDrop - bob, 13, 3.2);
  ctx.fillRect(-1.5, -27 + crouchDrop - bob, 3, 6);

  // Expressive chibi head
  const headY = -47 + crouchDrop - bob;
  ctx.fillStyle = '#f8d4b6';
  drawRoundedRect(ctx, -11.5, headY, 23, 19, 9);
  ctx.fill();

  if (p.dir === 'up') {
    ctx.fillStyle = '#5e3524';
    drawRoundedRect(ctx, -12, headY - 3, 24, 26, 8);
    ctx.fill();
    ctx.fillStyle = p.skin.accentColor;
    ctx.fillRect(-4, headY + 12, 8, 3);
  } else {
    // Side hair locks
    ctx.fillStyle = '#5e3524';
    ctx.fillRect(-12.5, headY + 3, 4.5, 22);
    ctx.fillRect(8, headY + 3, 4.5, 22);
    // Hair crown & glossy bangs
    drawRoundedRect(ctx, -12, headY - 4, 24, 10, 6);
    ctx.fill();
    ctx.fillStyle = '#8b573f';
    ctx.fillRect(-7, headY - 2, 12, 2.8);
    // Cute hair clip
    ctx.fillStyle = p.skin.accentColor;
    ctx.fillRect(5, headY + 2, 5, 2.5);

    const eyeShift = p.dir === 'left' ? -2 : p.dir === 'right' ? 2 : 0;
    const blinking = p.blinkTimer > 0;
    ctx.fillStyle = '#221520';
    if (!blinking) {
      ctx.beginPath();
      ctx.arc(-4.2 + eyeShift, headY + 10.5, 2.2, 0, Math.PI * 2);
      ctx.arc(4.2 + eyeShift, headY + 10.5, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-5 + eyeShift, headY + 9, 1.4, 1.4);
      ctx.fillRect(3.4 + eyeShift, headY + 9, 1.4, 1.4);
    } else {
      ctx.fillRect(-6 + eyeShift, headY + 10.5, 4, 1.2);
      ctx.fillRect(2 + eyeShift, headY + 10.5, 4, 1.2);
    }

    // Round glasses frames
    ctx.strokeStyle = '#332028';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(-4.2 + eyeShift, headY + 10.5, 4.3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(4.2 + eyeShift, headY + 10.5, 4.3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0.1 + eyeShift, headY + 10.5);
    ctx.lineTo(-0.1 + eyeShift, headY + 10.5);
    ctx.stroke();

    // Rosy cheeks & smile
    ctx.fillStyle = 'rgba(255, 130, 128, 0.55)';
    ctx.fillRect(-8.5 + eyeShift, headY + 13.5, 3.2, 2);
    ctx.fillRect(5.2 + eyeShift, headY + 13.5, 3.2, 2);
    ctx.strokeStyle = '#995248';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(eyeShift, headY + 14.5, 2.2, 0.2, Math.PI - 0.2);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Subtle orbiting compass arrow pointing toward the nearest NEEDED target item
 * or the Exit Gate once the checklist is complete.
 */
export function drawObjectivePointer(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  targetX: number,
  targetY: number,
  isExit: boolean,
  elapsed: number,
) {
  const dx = targetX - px;
  const dy = targetY - py;
  if (Math.hypot(dx, dy) < 95) return;
  const ang = Math.atan2(dy, dx);
  const dist = 48 + Math.sin(elapsed * 5) * 4;
  const ax = px + Math.cos(ang) * dist;
  const ay = py - 18 + Math.sin(ang) * dist * 0.72;

  ctx.save();
  ctx.translate(ax, ay);
  ctx.rotate(ang);
  ctx.fillStyle = isExit ? '#38ba86' : '#ffbf47';
  ctx.strokeStyle = '#593b29';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(11, 0);
  ctx.lineTo(-7, -7);
  ctx.lineTo(-3, 0);
  ctx.lineTo(-7, 7);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawHazard(
  ctx: CanvasRenderingContext2D,
  h: AnyHazard,
  worldH: number,
  elapsed: number,
) {
  const s = getDepthScale(h.y, worldH);

  if (h.kind === 'roommate') {
    ctx.fillStyle = 'rgba(0,0,0,0.24)';
    ctx.beginPath();
    ctx.ellipse(h.x + 5, h.y + 8, 28 * s, 12 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    const warn = h.telegraph > 0;
    ctx.fillStyle = warn ? '#ff8b78' : '#7a9ec9';
    drawRoundedRect(ctx, h.x - 24 * s, h.y - 12 * s, 48 * s, 22 * s, 10);
    ctx.fill();
    ctx.fillStyle = '#f2c8a4';
    ctx.beginPath();
    ctx.arc(h.x - 16 * s, h.y - 6 * s, 9 * s, 0, Math.PI * 2);
    ctx.fill();
    if (warn) {
      ctx.strokeStyle = 'rgba(255, 107, 107, 0.85)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(h.x, h.y - 2, (h.r + 12 + Math.sin(elapsed * 20) * 4) * s, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255, 248, 225, 0.85)';
    ctx.font = '700 11px "Pixelify Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(warn ? '!' : 'zZ', h.x + 12, h.y - 20 - Math.sin(elapsed * 2.4 + h.x) * 4);
  } else if (h.kind === 'crowd') {
    ctx.fillStyle = 'rgba(0,0,0,0.26)';
    ctx.beginPath();
    ctx.ellipse(h.x + 4, h.y + 6, (h.isTrolley ? 26 : 14) * s, 7 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    if (h.isTrolley) {
      if (h.telegraph > 0) {
        ctx.fillStyle = 'rgba(255, 107, 107, 0.25)';
        ctx.fillRect(h.x - 120, h.y - 16, 240, 32);
      }
      ctx.fillStyle = '#738294';
      ctx.fillRect(h.x - 24 * s, h.y - 18 * s, 48 * s, 20 * s);
      ctx.fillStyle = '#d3dfeb';
      ctx.fillRect(h.x - 24 * s, h.y - 26 * s, 48 * s, 10 * s);
      ctx.fillStyle = Math.sin(elapsed * 12) > 0 ? '#ff6b6b' : '#ffd166';
      ctx.beginPath();
      ctx.arc(h.x, h.y - 30 * s, 4.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const spriteId = Math.abs(Math.round(h.minX + h.minY)) % 2 === 0 ? 'boy_runner' : 'boy_hoodie';
      const npcSp = getNpcSprite(spriteId);
      const bob = Math.abs(Math.sin(elapsed * 7 + h.x * 0.08)) * 3.5;
      if (npcSp) {
        const targetH = 54 * s;
        const drawW = targetH * (npcSp.width / Math.max(1, npcSp.height));
        ctx.save();
        ctx.translate(h.x, h.y - bob);
        if (h.vx < -5) ctx.scale(-1, 1);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(npcSp, -drawW / 2, -targetH + 6, drawW, targetH);
        ctx.restore();
      } else {
        ctx.fillStyle = h.color;
        drawRoundedRect(ctx, h.x - 9 * s, h.y - 26 * s - bob, 18 * s, 20 * s, 4);
        ctx.fill();
        ctx.fillStyle = '#f2c7a4';
        ctx.beginPath();
        ctx.arc(h.x, h.y - 32 * s - bob, 8 * s, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (h.kind === 'librarian') {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(h.x, h.y - 8);
    ctx.arc(h.x, h.y - 8, h.coneLength, h.angle - h.coneHalfAngle, h.angle + h.coneHalfAngle);
    ctx.closePath();
    ctx.fillStyle = h.alert > 0.15 ? 'rgba(255, 92, 92, 0.42)' : 'rgba(255, 224, 130, 0.24)';
    ctx.fill();
    ctx.strokeStyle = h.alert > 0.15 ? 'rgba(255, 110, 110, 0.85)' : 'rgba(255, 214, 120, 0.52)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(h.x + 4, h.y + 6, 15 * s, 6 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#623a4f';
    ctx.fillRect(h.x - 10 * s, h.y - 30 * s, 20 * s, 26 * s);
    ctx.fillStyle = '#f2c8a4';
    ctx.beginPath();
    ctx.arc(h.x, h.y - 38 * s, 9 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#b8b0bd';
    ctx.beginPath();
    ctx.arc(h.x, h.y - 42 * s, 9.2 * s, Math.PI, Math.PI * 2);
    ctx.fill();
  } else if (h.kind === 'spark') {
    ctx.fillStyle = '#1f2c3f';
    ctx.fillRect(h.x, h.y, h.w, h.h);
    ctx.strokeStyle = h.active ? '#63fff0' : h.telegraph ? '#ffd166' : '#4a607a';
    ctx.lineWidth = h.active ? 4 : 2.5;
    ctx.beginPath();
    ctx.moveTo(h.x + 6, h.y + h.h / 2);
    for (let sx = 18; sx < h.w; sx += 18) {
      ctx.lineTo(h.x + sx, h.y + h.h / 2 + ((sx / 18) % 2 === 0 ? -6 : 6));
    }
    ctx.stroke();

    if (h.active) {
      const g = ctx.createRadialGradient(h.x + h.w / 2, h.y + h.h / 2, 4, h.x + h.w / 2, h.y + h.h / 2, h.w * 0.6);
      g.addColorStop(0, 'rgba(99, 255, 240, 0.55)');
      g.addColorStop(1, 'rgba(99, 255, 240, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(h.x - 16, h.y - 16, h.w + 32, h.h + 32);
    } else if (h.telegraph) {
      ctx.fillStyle = 'rgba(255, 209, 102, 0.28)';
      ctx.fillRect(h.x, h.y, h.w, h.h);
    }
  } else if (h.kind === 'robovac') {
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath();
    ctx.ellipse(h.x + 4, h.y + 6, 22 * s, 10 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#202b3d';
    ctx.beginPath();
    ctx.ellipse(h.x, h.y - 2, 22 * s, 12 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4be8d1';
    ctx.beginPath();
    ctx.arc(h.x, h.y - 5, 5 * s, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawBossPaper(ctx: CanvasRenderingContext2D, boss: BossPaper, elapsed: number) {
  if (!boss.active) return;
  const bob = Math.sin(elapsed * 2.6) * 8;
  const flash = boss.hitFlash > 0;

  ctx.fillStyle = 'rgba(8, 4, 18, 0.45)';
  ctx.beginPath();
  ctx.ellipse(boss.x + 8, boss.baseY + 46, 72, 22, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(boss.x, boss.y + bob);
  if (boss.telegraph > 0) {
    ctx.strokeStyle = 'rgba(255, 111, 145, 0.85)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 74 + Math.sin(elapsed * 24) * 6, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = flash ? '#ff9db2' : '#fff5df';
  drawRoundedRect(ctx, -56, -68, 112, 132, 6);
  ctx.fill();
  ctx.strokeStyle = '#ff6f91';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#d94862';
  ctx.fillRect(-44, -56, 88, 10);
  ctx.fillStyle = '#241524';
  ctx.fillRect(-26, -24, 16, 10);
  ctx.fillRect(10, -24, 16, 10);
  ctx.strokeStyle = '#d94862';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-22, 12);
  ctx.quadraticCurveTo(0, -2, 22, 12);
  ctx.stroke();
  ctx.fillStyle = 'rgba(80, 62, 104, 0.35)';
  for (let i = 0; i < 3; i++) ctx.fillRect(-40, 26 + i * 11, 80, 3);
  ctx.restore();
}

export function drawProjectile(ctx: CanvasRenderingContext2D, pr: Projectile) {
  ctx.fillStyle = pr.color;
  ctx.beginPath();
  ctx.arc(pr.x, pr.y, pr.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1b1124';
  ctx.font = '700 18px "Press Start 2P", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(pr.glyph, pr.x, pr.y + 7);
}

export function drawDeadlineRing(ctx: CanvasRenderingContext2D, level: LevelDef, progress: number) {
  const cx = level.exitX;
  const cy = level.exitY;
  const maxR = Math.hypot(level.worldW, level.worldH) * 0.68;
  const minR = 190;
  const r = maxR - (maxR - minR) * Math.max(0, Math.min(1, progress));
  ctx.save();
  ctx.strokeStyle = `rgba(255, 111, 145, ${0.28 + progress * 0.42})`;
  ctx.lineWidth = 8 + progress * 10;
  ctx.setLineDash([22, 14]);
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

export function drawAtmosphereOverlay(
  ctx: CanvasRenderingContext2D,
  viewW: number,
  viewH: number,
  palette: WorldPalette,
  damageFlash: number,
) {
  ctx.fillStyle = palette.ambientOverlay;
  ctx.fillRect(0, 0, viewW, viewH);

  const vig = ctx.createRadialGradient(
    viewW / 2,
    viewH / 2,
    Math.min(viewW, viewH) * 0.34,
    viewW / 2,
    viewH / 2,
    Math.max(viewW, viewH) * 0.72,
  );
  vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vig.addColorStop(1, palette.vignetteColor);
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, viewW, viewH);

  if (damageFlash > 0) {
    ctx.fillStyle = `rgba(255, 70, 90, ${damageFlash * 0.45})`;
    ctx.fillRect(0, 0, viewW, viewH);
  }
}

export function drawTrail(ctx: CanvasRenderingContext2D, trail: TrailNode[], def: TrailDef) {
  for (const node of trail) {
    const a = node.life / node.maxLife;
    ctx.fillStyle = def.color;
    ctx.globalAlpha = a * 0.55;
    ctx.beginPath();
    ctx.arc(node.x, node.y - 12, 8 * a, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function drawParticles(ctx: CanvasRenderingContext2D, particles: Particle[]) {
  for (const pt of particles) {
    const a = Math.max(0, pt.life / pt.maxLife);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = pt.color;
    ctx.translate(pt.x, pt.y);
    if (pt.shape === 'confetti') {
      ctx.rotate(pt.rot || 0);
      ctx.fillRect(-pt.size / 2, -pt.size / 4, pt.size, pt.size / 2);
    } else if (pt.shape === 'square') {
      ctx.fillRect(-pt.size / 2, -pt.size / 2, pt.size, pt.size);
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, pt.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

export function drawFloatingTexts(ctx: CanvasRenderingContext2D, items: FloatingText[]) {
  for (const ft of items) {
    const a = Math.max(0, ft.life / ft.maxLife);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.font = '700 13px "Pixelify Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.strokeStyle = '#3c281c';
    ctx.lineWidth = 4;
    ctx.strokeText(ft.text, ft.x, ft.y);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.restore();
  }
}

export function drawCampusNpc(
  ctx: CanvasRenderingContext2D,
  npc: CampusNpc,
  elapsed: number,
  worldH: number,
  nearPlayer: boolean,
) {
  const depth = getDepthScale(npc.y, worldH);
  const bob = Math.sin(elapsed * 2.6 + npc.x * 0.04) * 2;
  const spriteId = npc.id.endsWith('_0') ? 'girl_pink' : 'boy_hoodie';
  const sp = getNpcSprite(spriteId);
  const targetH = 62 * depth;

  ctx.save();
  ctx.translate(npc.x, npc.y);

  // Drop shadow
  ctx.fillStyle = 'rgba(60, 40, 28, 0.26)';
  ctx.beginPath();
  ctx.ellipse(4, 5, 16 * depth, 6.2 * depth, 0, 0, Math.PI * 2);
  ctx.fill();

  if (sp) {
    const drawW = targetH * (sp.width / Math.max(1, sp.height));
    ctx.save();
    ctx.translate(0, -bob);
    if (npc.id.endsWith('_1')) ctx.scale(-1, 1); // face toward center campus
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(sp, -drawW / 2, -targetH + 6, drawW, targetH);
    ctx.restore();
  } else {
    ctx.scale(depth, depth);
    ctx.fillStyle = npc.shirt;
    drawRoundedRect(ctx, -10, -34 - bob, 20, 24, 5);
    ctx.fill();
  }
  ctx.restore();

  // Warm cream speech bubble when player walks close!
  const bubbleAnchorY = npc.y - targetH - 6 - bob;
  if (nearPlayer) {
    const padX = 10;
    ctx.save();
    ctx.font = '600 10.5px "Plus Jakarta Sans", sans-serif';
    const textW = ctx.measureText(npc.quote).width;
    const bw = Math.min(220, textW + padX * 2);
    const bh = 24;
    const bx = npc.x - bw / 2;
    const by = bubbleAnchorY - bh;
    ctx.fillStyle = '#fffbf2';
    drawRoundedRect(ctx, bx, by, bw, bh, 7);
    ctx.fill();
    ctx.strokeStyle = '#593b29';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(npc.x - 5, by + bh);
    ctx.lineTo(npc.x, by + bh + 6);
    ctx.lineTo(npc.x + 5, by + bh);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#3c281c';
    ctx.textAlign = 'center';
    ctx.fillText(npc.quote, npc.x, by + 15.5);
    ctx.restore();
  } else {
    ctx.fillStyle = '#fffbf2';
    ctx.strokeStyle = '#593b29';
    ctx.lineWidth = 1.6;
    drawRoundedRect(ctx, npc.x - 12, bubbleAnchorY - 12, 24, 14, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#8a512a';
    ctx.font = '700 9px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('···', npc.x, bubbleAnchorY - 2.5);
  }
}

export function drawPowerUp(
  ctx: CanvasRenderingContext2D,
  pu: PowerUpItem,
  elapsed: number,
  worldH: number,
) {
  if (pu.collected) return;
  const s = getDepthScale(pu.y, worldH) * 1.1;
  const bob = Math.sin(elapsed * 4.2 + pu.x) * 4.5;
  const isChai = pu.kind === 'speed_chai';

  // Soft boost aura ring
  ctx.fillStyle = isChai ? 'rgba(255, 194, 77, 0.34)' : 'rgba(75, 232, 209, 0.32)';
  ctx.beginPath();
  ctx.ellipse(pu.x, pu.y + 8, (18 + Math.sin(elapsed * 5) * 3) * s, 8 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(pu.x, pu.y - 8 + bob);
  ctx.scale(s, s);
  if (isChai) {
    // Hot Chai speed cup with rising steam
    ctx.fillStyle = '#fffbf2';
    ctx.strokeStyle = '#593b29';
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, -9, -12, 18, 17, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#d47c32';
    ctx.fillRect(-7, -10, 14, 5);
    // Lightning zig on cup
    ctx.fillStyle = '#ffae38';
    ctx.fillRect(-2, -3, 4, 5);
    // Steam wisps
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-3, -15 - ((elapsed * 12) % 8));
    ctx.lineTo(-1, -20 - ((elapsed * 12) % 8));
    ctx.moveTo(3, -14 - ((elapsed * 12 + 4) % 8));
    ctx.lineTo(5, -19 - ((elapsed * 12 + 4) % 8));
    ctx.stroke();
  } else {
    // Mint Headphones silent shield
    ctx.strokeStyle = '#24524c';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, -4, 9.5, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#4be8d1';
    ctx.strokeStyle = '#24524c';
    ctx.lineWidth = 1.8;
    drawRoundedRect(ctx, -12, -5, 6, 11, 3);
    ctx.fill();
    ctx.stroke();
    drawRoundedRect(ctx, 6, -5, 6, 11, 3);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

export function drawCampusLifeDetails(
  ctx: CanvasRenderingContext2D,
  level: LevelDef,
  palette: WorldPalette,
  elapsed: number,
) {
  // Cozy canteen steam wisps rising from top buildings in Hostel & Canteen
  if (palette.id === 1 || palette.id === 2) {
    ctx.save();
    for (let i = 0; i < 6; i++) {
      const sx = 175 + i * 210 + Math.sin(elapsed * 1.4 + i) * 6;
      const sy = 104 - ((elapsed * 18 + i * 16) % 34);
      const a = 1 - ((elapsed * 18 + i * 16) % 34) / 34;
      ctx.fillStyle = `rgba(255, 252, 240, ${a * 0.42})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 5 + (1 - a) * 6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Drifting leaves across campus
  const leafColor = palette.id === 4 ? '#63f5d0' : palette.id === 3 ? '#f4c06d' : '#ffcf70';
  for (let i = 0; i < 8; i++) {
    const lx = ((i * 195 + elapsed * (22 + (i % 3) * 9)) % (level.worldW + 40)) - 20;
    const ly = 140 + ((i * 93 + Math.sin(elapsed * 1.8 + i) * 28) % (level.worldH - 180));
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(elapsed * 1.6 + i);
    ctx.fillStyle = leafColor;
    ctx.globalAlpha = 0.65;
    ctx.fillRect(-3.5, -1.8, 7, 3.6);
    ctx.restore();
  }

  // Cute tiny gliding birds across the upper sky
  ctx.save();
  ctx.strokeStyle = palette.id >= 4 ? 'rgba(200, 225, 255, 0.5)' : 'rgba(89, 59, 41, 0.48)';
  ctx.lineWidth = 1.8;
  for (let i = 0; i < 3; i++) {
    const bx = ((i * 420 + elapsed * (40 + i * 12)) % (level.worldW + 80)) - 40;
    const by = 46 + i * 24 + Math.sin(elapsed * 2 + i) * 6;
    const flap = Math.sin(elapsed * 7 + i * 2) * 3.5;
    ctx.beginPath();
    ctx.moveTo(bx - 7, by + flap);
    ctx.quadraticCurveTo(bx - 3, by - 4, bx, by);
    ctx.quadraticCurveTo(bx + 3, by - 4, bx + 7, by + flap);
    ctx.stroke();
  }
  ctx.restore();
}

