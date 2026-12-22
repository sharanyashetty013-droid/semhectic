export interface CampusBuilding {
  id: 'hostel' | 'library' | 'notice_board' | 'cctv' | 'canteen' | 'quad';
  label: string;
  nx: number;
  ny: number;
  nw: number;
  nh: number;
  roofColor: string;
  wallColor: string;
  accentColor: string;
  solid: boolean;
  doorNx?: number;
  doorNy?: number;
}

/**
 * "Campus at Golden Hour" top-down pixel layout (normalized 0..1 coordinates).
 * Warm peach, amber, and deep purple shadow palette — hot red is reserved ONLY for the rumor.
 */
export const CAMPUS_BUILDINGS: CampusBuilding[] = [
  {
    id: 'hostel',
    label: 'HOSTEL',
    nx: 0.04,
    ny: 0.14,
    nw: 0.19,
    nh: 0.21,
    roofColor: '#d99a7c',
    wallColor: '#8d5b68',
    accentColor: '#fce4c8',
    solid: true,
    doorNx: 0.135,
    doorNy: 0.35,
  },
  {
    id: 'library',
    label: 'LIBRARY',
    nx: 0.30,
    ny: 0.14,
    nw: 0.20,
    nh: 0.19,
    roofColor: '#c9a68b',
    wallColor: '#7a5969',
    accentColor: '#fff0d6',
    solid: true,
    doorNx: 0.40,
    doorNy: 0.33,
  },
  {
    id: 'notice_board',
    label: 'NOTICE BOARD',
    nx: 0.56,
    ny: 0.18,
    nw: 0.13,
    nh: 0.10,
    roofColor: '#d99e57',
    wallColor: '#8a523e',
    accentColor: '#fff2d2',
    solid: true,
    doorNx: 0.625,
    doorNy: 0.28,
  },
  {
    id: 'cctv',
    label: 'CCTV ROOM',
    nx: 0.76,
    ny: 0.14,
    nw: 0.20,
    nh: 0.20,
    roofColor: '#9b84a8',
    wallColor: '#5e4c6d',
    accentColor: '#e6d8f0',
    solid: true,
    doorNx: 0.86,
    doorNy: 0.34,
  },
  {
    id: 'canteen',
    label: 'CANTEEN',
    nx: 0.04,
    ny: 0.64,
    nw: 0.20,
    nh: 0.22,
    roofColor: '#eba070',
    wallColor: '#a35d4c',
    accentColor: '#ffe8d1',
    solid: true,
    doorNx: 0.24,
    doorNy: 0.75,
  },
];

const PATH_RECTS: Array<{ nx: number; ny: number; nw: number; nh: number }> = [
  { nx: 0.04, ny: 0.43, nw: 0.92, nh: 0.11 },
  { nx: 0.10, ny: 0.34, nw: 0.07, nh: 0.31 },
  { nx: 0.365, ny: 0.32, nw: 0.07, nh: 0.12 },
  { nx: 0.59, ny: 0.27, nw: 0.07, nh: 0.17 },
  { nx: 0.825, ny: 0.33, nw: 0.07, nh: 0.11 },
  { nx: 0.23, ny: 0.71, nw: 0.13, nh: 0.08 },
  { nx: 0.46, ny: 0.53, nw: 0.08, nh: 0.35 },
  { nx: 0.33, ny: 0.72, nw: 0.58, nh: 0.09 },
];

const TREES = [
  { nx: 0.265, ny: 0.24, r: 17 },
  { nx: 0.525, ny: 0.21, r: 15 },
  { nx: 0.725, ny: 0.24, r: 16 },
  { nx: 0.06, ny: 0.59, r: 15 },
  { nx: 0.32, ny: 0.88, r: 17 },
  { nx: 0.94, ny: 0.59, r: 18 },
  { nx: 0.93, ny: 0.87, r: 17 },
  { nx: 0.59, ny: 0.89, r: 14 },
];

const BUSHES = [
  { nx: 0.25, ny: 0.38 },
  { nx: 0.51, ny: 0.37 },
  { nx: 0.72, ny: 0.39 },
  { nx: 0.08, ny: 0.89 },
  { nx: 0.22, ny: 0.89 },
  { nx: 0.42, ny: 0.60 },
  { nx: 0.58, ny: 0.60 },
  { nx: 0.92, ny: 0.74 },
];

const LAMPS = [
  { nx: 0.21, ny: 0.43 },
  { nx: 0.44, ny: 0.43 },
  { nx: 0.69, ny: 0.43 },
  { nx: 0.91, ny: 0.43 },
  { nx: 0.45, ny: 0.71 },
  { nx: 0.75, ny: 0.71 },
];

// No hot red flowers — reserve red strictly for the rumor!
const FLOWERS = [
  { nx: 0.29, ny: 0.59, c: '#fcd34d' },
  { nx: 0.31, ny: 0.61, c: '#fff5df' },
  { nx: 0.33, ny: 0.58, c: '#fdba74' },
  { nx: 0.61, ny: 0.58, c: '#fcd34d' },
  { nx: 0.63, ny: 0.59, c: '#f9a8d4' },
  { nx: 0.88, ny: 0.62, c: '#fff5df' },
  { nx: 0.89, ny: 0.64, c: '#fbbf24' },
  { nx: 0.27, ny: 0.86, c: '#fdba74' },
  { nx: 0.68, ny: 0.88, c: '#f9a8d4' },
  { nx: 0.70, ny: 0.89, c: '#fff5df' },
];

const BENCHES = [
  { nx: 0.28, ny: 0.39 },
  { nx: 0.52, ny: 0.58 },
  { nx: 0.77, ny: 0.58 },
];

const SHADOW_COLOR = 'rgba(54, 24, 62, 0.26)';
const SHADOW_DEEP = 'rgba(42, 18, 52, 0.16)';
const INK = '#311b36';

export interface BuildingDangerRender {
  hostel?: { pct: number; infected: boolean };
  library?: { pct: number; infected: boolean };
}

export interface ShockwaveGroundTint {
  x: number;
  y: number;
  radius: number;
  alpha: number;
}

export function clampToWalkableCampus(nx: number, ny: number): { nx: number; ny: number } {
  let x = Math.max(0.05, Math.min(0.95, nx));
  let y = Math.max(0.16, Math.min(0.90, ny));

  const padX = 0.018;
  const padY = 0.022;
  for (const b of CAMPUS_BUILDINGS) {
    if (!b.solid) continue;
    const minX = b.nx - padX;
    const maxX = b.nx + b.nw + padX;
    const minY = b.ny - padY;
    const maxY = b.ny + b.nh + padY;
    if (x > minX && x < maxX && y > minY && y < maxY) {
      const dl = Math.abs(x - minX);
      const dr = Math.abs(maxX - x);
      const dt = Math.abs(y - minY);
      const db = Math.abs(maxY - y);
      const m = Math.min(dl, dr, dt, db);
      if (m === db) y = maxY;
      else if (m === dt) y = minY;
      else if (m === dl) x = minX;
      else x = maxX;
    }
  }
  return { nx: x, ny: y };
}

function drawTree(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, compact: boolean) {
  const s = compact ? 0.55 : 1;
  const rr = r * s;
  // Soft layered purple sunset shadow cast diagonally
  ctx.fillStyle = SHADOW_DEEP;
  ctx.beginPath();
  ctx.ellipse(x + 10 * s, y + 9 * s, rr * 1.15, rr * 0.5, 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = SHADOW_COLOR;
  ctx.beginPath();
  ctx.ellipse(x + 5 * s, y + 6 * s, rr * 0.85, rr * 0.42, 0, 0, Math.PI * 2);
  ctx.fill();

  // Trunk
  ctx.fillStyle = '#6f4245';
  ctx.fillRect(x - 3 * s, y - 4 * s, 6 * s, 10 * s);
  ctx.strokeStyle = INK;
  ctx.lineWidth = compact ? 1 : 1.5;
  ctx.strokeRect(x - 3 * s, y - 4 * s, 6 * s, 10 * s);

  // Warm sunlit foliage (golden-olive + amber highlight rim)
  ctx.fillStyle = '#6d8b46';
  ctx.beginPath();
  ctx.arc(x, y - 10 * s, rr, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#9db352';
  ctx.beginPath();
  ctx.arc(x - rr * 0.2, y - 13 * s, rr * 0.62, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f5b963';
  ctx.beginPath();
  ctx.arc(x - rr * 0.36, y - 15 * s, rr * 0.24, 0, Math.PI * 2);
  ctx.fill();
}

function drawBush(ctx: CanvasRenderingContext2D, x: number, y: number, compact: boolean) {
  const s = compact ? 0.55 : 1;
  ctx.fillStyle = SHADOW_COLOR;
  ctx.beginPath();
  ctx.ellipse(x + 4 * s, y + 5 * s, 12 * s, 5 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#648341';
  ctx.beginPath();
  ctx.ellipse(x, y, 10 * s, 6.5 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = compact ? 1 : 1.5;
  ctx.stroke();
  ctx.fillStyle = '#a4b855';
  ctx.fillRect(x - 5 * s, y - 3 * s, 6 * s, 3 * s);
}

function drawBench(ctx: CanvasRenderingContext2D, x: number, y: number, compact: boolean) {
  const s = compact ? 0.55 : 1;
  ctx.fillStyle = SHADOW_COLOR;
  ctx.fillRect(x - 13 * s, y + 3 * s, 32 * s, 6 * s);
  ctx.fillStyle = '#9e6248';
  ctx.fillRect(x - 14 * s, y - 5 * s, 28 * s, 7 * s);
  ctx.strokeStyle = INK;
  ctx.lineWidth = compact ? 1 : 1.5;
  ctx.strokeRect(x - 14 * s, y - 5 * s, 28 * s, 7 * s);
  ctx.fillStyle = '#d99866';
  ctx.fillRect(x - 12 * s, y - 4 * s, 24 * s, 2 * s);
  ctx.fillStyle = '#472840';
  ctx.fillRect(x - 11 * s, y + 2 * s, 3 * s, 4 * s);
  ctx.fillRect(x + 8 * s, y + 2 * s, 3 * s, 4 * s);
}

function drawLampPost(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  compact: boolean,
  nightFactor: number,
  timeSec: number,
) {
  const s = compact ? 0.55 : 1;
  const flicker = 0.9 + Math.sin(timeSec * 8.1 + x * 0.1) * 0.06 + Math.cos(timeSec * 15.3 + y) * 0.04;
  // Long golden-hour diagonal purple shadow
  ctx.fillStyle = SHADOW_COLOR;
  ctx.beginPath();
  ctx.ellipse(x + 9 * s, y + 4 * s, 10 * s, 3.5 * s, 0.15, 0, Math.PI * 2);
  ctx.fill();
  // Pole
  ctx.fillStyle = '#3d2842';
  ctx.fillRect(x - 2 * s, y - 22 * s, 4 * s, 24 * s);
  ctx.fillRect(x - 5 * s, y - 24 * s, 10 * s, 4 * s);
  // Warm amber bulb
  const glowPower = Math.max(0.28, nightFactor);
  ctx.fillStyle = '#fde68a';
  ctx.fillRect(x - 3 * s, y - 22 * s, 6 * s, 5 * s);
  ctx.strokeStyle = INK;
  ctx.lineWidth = compact ? 1 : 1.5;
  ctx.strokeRect(x - 4 * s, y - 24 * s, 8 * s, 7 * s);

  if (!compact) {
    const r = (34 + glowPower * 34) * flicker;
    const g = ctx.createRadialGradient(x, y - 16, 4, x, y - 16, r);
    g.addColorStop(0, `rgba(255, 210, 110, ${(0.22 + glowPower * 0.36) * flicker})`);
    g.addColorStop(0.55, `rgba(255, 165, 80, ${(0.1 + glowPower * 0.14) * flicker})`);
    g.addColorStop(1, 'rgba(255, 165, 80, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y - 16, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawBikeRack(ctx: CanvasRenderingContext2D, x: number, y: number, compact: boolean) {
  const s = compact ? 0.55 : 1;
  ctx.fillStyle = SHADOW_COLOR;
  ctx.fillRect(x + 3 * s, y + 9 * s, 44 * s, 5 * s);
  // Non-red colors so hot red stays exclusively for the rumor
  const colors = ['#d97706', '#2563eb', '#0f766e'];
  colors.forEach((c, idx) => {
    const bx = x + idx * 14 * s;
    ctx.fillStyle = INK;
    ctx.fillRect(bx, y + 4 * s, 4 * s, 6 * s);
    ctx.fillRect(bx + 7 * s, y + 4 * s, 4 * s, 6 * s);
    ctx.fillStyle = c;
    ctx.fillRect(bx + 2 * s, y, 7 * s, 5 * s);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(bx + 6 * s, y - 2 * s, 4 * s, 2 * s);
  });
}

function drawCanteenTable(ctx: CanvasRenderingContext2D, x: number, y: number, compact: boolean) {
  const s = compact ? 0.55 : 1;
  ctx.fillStyle = SHADOW_COLOR;
  ctx.beginPath();
  ctx.ellipse(x + 6 * s, y + 6 * s, 17 * s, 8.5 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a4549';
  [[-15, -2], [11, -2], [-2, -10], [-2, 6]].forEach(([ox, oy]) => {
    ctx.fillRect(x + ox * s, y + oy * s, 5 * s, 5 * s);
  });
  ctx.fillStyle = '#fff2dd';
  ctx.beginPath();
  ctx.ellipse(x, y, 12 * s, 7.5 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = compact ? 1 : 1.5;
  ctx.stroke();
  // Amber umbrella cap (not red!)
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.arc(x, y - 1 * s, 3.2 * s, 0, Math.PI * 2);
  ctx.fill();
}

function drawPottedPlant(ctx: CanvasRenderingContext2D, x: number, y: number, compact: boolean) {
  const s = compact ? 0.55 : 1;
  ctx.fillStyle = SHADOW_COLOR;
  ctx.beginPath();
  ctx.ellipse(x + 2 * s, y + 5 * s, 5.5 * s, 2.5 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c4724a';
  ctx.fillRect(x - 3.5 * s, y, 7 * s, 5 * s);
  ctx.fillStyle = '#6c8d45';
  ctx.beginPath();
  ctx.arc(x, y - 2 * s, 4.5 * s, 0, Math.PI * 2);
  ctx.fill();
}

function drawDangerRing(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  pct: number,
  infected: boolean,
  timeSec: number,
) {
  if (pct <= 1 && !infected) return;
  const frac = Math.max(0, Math.min(1, pct / 100));
  const pulse = infected ? 1 + Math.sin(timeSec * 9) * 0.08 : 1;

  ctx.save();
  // Backdrop disc
  ctx.fillStyle = infected ? 'rgba(127, 29, 29, 0.88)' : 'rgba(49, 27, 54, 0.82)';
  ctx.beginPath();
  ctx.arc(cx, cy, r * pulse, 0, Math.PI * 2);
  ctx.fill();

  // Track ring
  ctx.strokeStyle = 'rgba(255, 244, 228, 0.3)';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.arc(cx, cy, r * pulse - 3, 0, Math.PI * 2);
  ctx.stroke();

  // Progress / danger arc
  ctx.strokeStyle = infected ? '#ff2244' : pct > 65 ? '#ef4444' : '#fbbf24';
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx, cy, r * pulse - 3, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (infected ? 1 : frac));
  ctx.stroke();

  // Crisp icon/number inside
  ctx.fillStyle = '#fff5e4';
  ctx.font = 'bold 9px "Press Start 2P", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(infected ? '!' : `${Math.round(pct)}`, cx, cy + 3.5);
  ctx.restore();
}

/**
 * Draws the Golden Hour campus with warm sunset palette, deep purple layered shadows,
 * glowing amber windows & lamps, ground shockwave red grass tints, and building danger rings.
 */
export function drawFlatCampus(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  options?: {
    duskTint?: string;
    compact?: boolean;
    timeSec?: number;
    nightFactor?: number;
    shockwaves?: ShockwaveGroundTint[];
    buildingDanger?: BuildingDangerRender;
  },
): void {
  const compact = Boolean(options?.compact);
  const timeSec = options?.timeSec ?? 0;
  const nightFactor = Math.max(0, Math.min(1, options?.nightFactor ?? 0.25));
  const winFlicker = 0.88 + Math.sin(timeSec * 6.5) * 0.08;

  // 1. Warm Golden-Hour grass base (subtle amber-olive gradient across diagonal sun)
  const grassGrad = ctx.createLinearGradient(0, 0, w, h);
  grassGrad.addColorStop(0, '#c8d18b');
  grassGrad.addColorStop(0.55, '#b6c47f');
  grassGrad.addColorStop(1, '#9eb074');
  ctx.fillStyle = grassGrad;
  ctx.fillRect(0, 0, w, h);

  // Subtle open GROUND field with warm chalk outline
  const gx = Math.round(0.60 * w);
  const gy = Math.round(0.57 * h);
  const gw = Math.round(0.32 * w);
  const gh = Math.round(0.28 * h);
  ctx.fillStyle = '#a7b875';
  ctx.fillRect(gx, gy, gw, gh);
  ctx.strokeStyle = 'rgba(255, 244, 214, 0.55)';
  ctx.lineWidth = compact ? 1 : 2;
  ctx.strokeRect(gx + 6, gy + 6, gw - 12, gh - 12);

  // Warm hedge border with subtle plum shadow
  ctx.strokeStyle = '#6f5c4a';
  ctx.lineWidth = compact ? 2 : 5;
  ctx.strokeRect(Math.round(0.02 * w), Math.round(0.11 * h), Math.round(0.96 * w), Math.round(0.84 * h));

  // 2. Warm peach-cream paths with purple-tinted edges
  ctx.fillStyle = '#c49778';
  for (const p of PATH_RECTS) {
    ctx.fillRect(Math.round(p.nx * w) - 2, Math.round(p.ny * h) - 2, Math.round(p.nw * w) + 4, Math.round(p.nh * h) + 4);
  }
  ctx.fillStyle = '#f5d9b8';
  for (const p of PATH_RECTS) {
    ctx.fillRect(Math.round(p.nx * w), Math.round(p.ny * h), Math.round(p.nw * w), Math.round(p.nh * h));
  }
  if (!compact) {
    ctx.fillStyle = '#ecc59e';
    for (let i = 0; i < 18; i++) {
      ctx.fillRect(Math.round((0.08 + i * 0.048) * w), Math.round((0.46 + (i % 2) * 0.04) * h), 8, 5);
    }
  }

  // Rippling HOT RED rumor shockwave ground tint (literally tints grass/paths red!)
  if (options?.shockwaves && options.shockwaves.length > 0 && !compact) {
    for (const sw of options.shockwaves) {
      if (sw.alpha <= 0.01 || sw.radius <= 8) continue;
      const g = ctx.createRadialGradient(sw.x, sw.y, Math.max(2, sw.radius * 0.55), sw.x, sw.y, sw.radius);
      g.addColorStop(0, `rgba(255, 34, 68, ${sw.alpha * 0.08})`);
      g.addColorStop(0.75, `rgba(255, 34, 68, ${sw.alpha * 0.34})`);
      g.addColorStop(1, 'rgba(255, 34, 68, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(sw.x, sw.y, sw.radius, sw.radius * 0.58, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // GROUND label
  ctx.fillStyle = 'rgba(68, 44, 52, 0.56)';
  ctx.font = compact ? 'bold 8px "Press Start 2P", monospace' : 'bold 10px "Press Start 2P", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('GROUND', gx + gw / 2, gy + gh / 2 + 4);

  // Flower patches
  for (const f of FLOWERS) {
    const fx = Math.round(f.nx * w);
    const fy = Math.round(f.ny * h);
    ctx.fillStyle = '#5e7e3e';
    ctx.fillRect(fx - 2, fy + 2, 4, 2);
    ctx.fillStyle = f.c;
    ctx.fillRect(fx - 2, fy - 1, compact ? 3 : 4, compact ? 3 : 4);
  }

  // 3. Handcrafted Golden Hour Buildings
  for (const b of CAMPUS_BUILDINGS) {
    const bx = Math.round(b.nx * w);
    const by = Math.round(b.ny * h);
    const bw = Math.round(b.nw * w);
    const bh = Math.round(b.nh * h);
    const wallH = Math.max(10, Math.round(bh * 0.28));
    const roofH = bh - wallH;

    const danger =
      b.id === 'hostel' ? options?.buildingDanger?.hostel :
      b.id === 'library' ? options?.buildingDanger?.library :
      undefined;
    const isInfected = Boolean(danger?.infected);

    // Layered deep purple sunset shadows
    ctx.fillStyle = SHADOW_DEEP;
    ctx.fillRect(bx + 12, by + 13, bw, bh);
    ctx.fillStyle = SHADOW_COLOR;
    ctx.fillRect(bx + 6, by + 7, bw, bh);

    // Hot red pulsing halo under infected buildings
    if (isInfected && !compact) {
      const p = 1 + Math.sin(timeSec * 8) * 0.06;
      const halo = ctx.createRadialGradient(
        bx + bw / 2,
        by + bh / 2,
        Math.min(bw, bh) * 0.2,
        bx + bw / 2,
        by + bh / 2,
        Math.max(bw, bh) * 0.85 * p,
      );
      halo.addColorStop(0, 'rgba(255, 34, 68, 0.5)');
      halo.addColorStop(1, 'rgba(255, 34, 68, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(bx + bw / 2, by + bh / 2, Math.max(bw, bh) * 0.85 * p, 0, Math.PI * 2);
      ctx.fill();
    }

    // Front wall
    ctx.fillStyle = isInfected ? '#b91c1c' : b.wallColor;
    ctx.fillRect(bx, by + roofH, bw, wallH);

    // Roof base
    ctx.fillStyle = isInfected ? '#ef4444' : b.roofColor;
    ctx.fillRect(bx, by, bw, roofH);

    // Sunlit golden highlight strip along top-left edge
    ctx.fillStyle = isInfected ? '#fca5a5' : b.accentColor;
    ctx.fillRect(bx + 4, by + 4, bw - 8, Math.max(4, Math.round(roofH * 0.14)));

    // Building-specific handcrafted details
    if (b.id === 'hostel') {
      ctx.fillStyle = isInfected ? '#fecaca' : '#fcebd7';
      ctx.fillRect(bx + bw * 0.12, by + roofH * 0.26, bw * 0.18, roofH * 0.22);
      ctx.fillStyle = '#6b4757';
      ctx.fillRect(bx + bw * 0.72, by + roofH * 0.25, bw * 0.14, roofH * 0.2);
      const winColor = `rgba(255, 224, 128, ${winFlicker})`;
      for (let i = 0; i < 4; i++) {
        const wx = Math.round(bx + bw * (0.1 + i * 0.22));
        if (i === 1 || i === 2) continue;
        ctx.fillStyle = winColor;
        ctx.fillRect(wx, by + roofH + 5, compact ? 6 : 14, compact ? 5 : 11);
        if (!compact) {
          ctx.fillStyle = 'rgba(255, 210, 110, 0.22)';
          ctx.fillRect(wx - 3, by + roofH + 14, 20, 9);
        }
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1;
        ctx.strokeRect(wx, by + roofH + 5, compact ? 6 : 14, compact ? 5 : 11);
      }
    } else if (b.id === 'library') {
      ctx.fillStyle = isInfected ? '#fecaca' : '#fff4d6';
      ctx.fillRect(bx + bw * 0.28, by + roofH * 0.24, bw * 0.44, roofH * 0.28);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1;
      ctx.strokeRect(bx + bw * 0.28, by + roofH * 0.24, bw * 0.44, roofH * 0.28);
      const winColor = `rgba(255, 226, 130, ${winFlicker})`;
      [0.12, 0.26, 0.66, 0.80].forEach((f) => {
        const wx = Math.round(bx + bw * f);
        ctx.fillStyle = winColor;
        ctx.fillRect(wx, by + roofH + 4, compact ? 5 : 11, compact ? 6 : 14);
        if (!compact) {
          ctx.fillStyle = 'rgba(255, 210, 110, 0.2)';
          ctx.fillRect(wx - 2, by + roofH + 16, 15, 8);
        }
        ctx.strokeStyle = INK;
        ctx.strokeRect(wx, by + roofH + 4, compact ? 5 : 11, compact ? 6 : 14);
      });
    } else if (b.id === 'notice_board') {
      ctx.fillStyle = '#bd8352';
      ctx.fillRect(bx + 6, by + 6, bw - 12, bh - 12);
      const notes = [
        { ox: 0.12, oy: 0.24, c: '#fef08a' },
        { ox: 0.36, oy: 0.22, c: '#fff8ec' },
        { ox: 0.60, oy: 0.25, c: '#fed7aa' },
        { ox: 0.22, oy: 0.54, c: '#fde68a' },
        { ox: 0.52, oy: 0.52, c: '#e9d5ff' },
      ];
      notes.forEach((n) => {
        const nx = Math.round(bx + bw * n.ox);
        const ny = Math.round(by + bh * n.oy);
        ctx.fillStyle = n.c;
        ctx.fillRect(nx, ny, compact ? 7 : 13, compact ? 6 : 12);
        ctx.fillStyle = '#78350f';
        ctx.fillRect(nx + (compact ? 2 : 5), ny + 1, 2, 2);
      });
    } else if (b.id === 'cctv') {
      ctx.fillStyle = '#d8cbe0';
      ctx.beginPath();
      ctx.arc(bx + bw * 0.22, by + roofH * 0.35, compact ? 5 : 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      const blink = Math.sin(timeSec * 5) > 0;
      ctx.fillStyle = blink ? '#fbbf24' : '#78350f';
      ctx.beginPath();
      ctx.arc(bx + bw * 0.80, by + roofH * 0.32, compact ? 3 : 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = nightFactor > 0.25 ? '#fde68a' : '#fef3c7';
      ctx.fillRect(bx + bw * 0.14, by + roofH + 5, compact ? 10 : 22, compact ? 5 : 11);
      ctx.strokeStyle = INK;
      ctx.strokeRect(bx + bw * 0.14, by + roofH + 5, compact ? 10 : 22, compact ? 5 : 11);
    } else if (b.id === 'canteen') {
      // Warm amber & cream striped awning (reserving red strictly for rumor!)
      const stripes = 6;
      const sw = bw / stripes;
      for (let i = 0; i < stripes; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#d97706' : '#fff3dc';
        ctx.fillRect(bx + i * sw, by + roofH - (compact ? 6 : 11), Math.ceil(sw), compact ? 6 : 11);
      }
      ctx.fillStyle = `rgba(255, 224, 118, ${winFlicker})`;
      ctx.fillRect(bx + bw * 0.14, by + roofH + 4, bw * 0.42, compact ? 6 : 13);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1;
      ctx.strokeRect(bx + bw * 0.14, by + roofH + 4, bw * 0.42, compact ? 6 : 13);
    }

    // Doorway
    if (b.doorNx !== undefined && b.doorNy !== undefined) {
      const dx = Math.round(b.doorNx * w);
      const dy = Math.round(b.doorNy * h);
      const dw = compact ? 10 : 18;
      const dh = compact ? 6 : 12;
      ctx.fillStyle = b.id === 'cctv' ? '#4a3a57' : '#6f453b';
      if (b.id === 'canteen') {
        ctx.fillRect(bx + bw - dh + 2, dy - dw / 2, dh, dw);
      } else {
        ctx.fillRect(dx - dw / 2, by + bh - dh, dw, dh);
      }
    }

    // Crisp outer plum-ink border
    ctx.strokeStyle = isInfected ? '#7f1d1d' : INK;
    ctx.lineWidth = compact ? 2 : isInfected ? 4 : 3;
    ctx.strokeRect(bx, by, bw, bh);

    // Roof/wall divider
    ctx.lineWidth = compact ? 1 : 2;
    ctx.beginPath();
    ctx.moveTo(bx, by + roofH);
    ctx.lineTo(bx + bw, by + roofH);
    ctx.stroke();

    // Custom styled sign per building
    const signBg = isInfected
      ? '#fee2e2'
      : b.id === 'hostel' ? '#ffe9d6'
      : b.id === 'library' ? '#fef3c7'
      : b.id === 'cctv' ? '#f3e8ff'
      : b.id === 'canteen' ? '#ffedd5'
      : '#fff5e4';
    const fontSize = compact ? 6.5 : Math.max(8, Math.min(10, Math.round(w / 114)));
    ctx.font = `bold ${fontSize}px "Press Start 2P", monospace`;
    ctx.textAlign = 'center';
    const labelW = ctx.measureText(b.label).width + (compact ? 8 : 14);
    const labelH = compact ? 11 : 17;
    const lx = Math.round(bx + bw / 2 - labelW / 2);
    const ly = b.id === 'notice_board' ? by - labelH - 4 : Math.round(by + roofH * 0.56 - labelH / 2);

    ctx.fillStyle = signBg;
    ctx.fillRect(lx, ly, labelW, labelH);
    ctx.strokeStyle = isInfected ? '#dc2626' : INK;
    ctx.lineWidth = compact ? 1 : 2;
    ctx.strokeRect(lx, ly, labelW, labelH);
    ctx.fillStyle = isInfected ? '#991b1b' : INK;
    ctx.fillText(b.label, Math.round(bx + bw / 2), Math.round(ly + labelH / 2 + fontSize * 0.36));

    // Danger countdown ring on Hostel / Library
    if (danger && !compact && (danger.pct > 1 || danger.infected)) {
      drawDangerRing(ctx, bx + bw - 18, by + 18, 17, danger.pct, danger.infected, timeSec);
    }
  }

  // Outdoor campus props
  drawBikeRack(ctx, Math.round(0.055 * w), Math.round(0.365 * h), compact);
  drawCanteenTable(ctx, Math.round(0.285 * w), Math.round(0.665 * h), compact);
  drawCanteenTable(ctx, Math.round(0.295 * w), Math.round(0.845 * h), compact);
  drawPottedPlant(ctx, Math.round(0.355 * w), Math.round(0.345 * h), compact);
  drawPottedPlant(ctx, Math.round(0.445 * w), Math.round(0.345 * h), compact);
  drawPottedPlant(ctx, Math.round(0.06 * w), Math.round(0.355 * h), compact);
  drawPottedPlant(ctx, Math.round(0.255 * w), Math.round(0.71 * h), compact);

  for (const b of BENCHES) drawBench(ctx, Math.round(b.nx * w), Math.round(b.ny * h), compact);
  for (const b of BUSHES) drawBush(ctx, Math.round(b.nx * w), Math.round(b.ny * h), compact);
  for (const t of TREES) drawTree(ctx, Math.round(t.nx * w), Math.round(t.ny * h), t.r, compact);
  for (const l of LAMPS) drawLampPost(ctx, Math.round(l.nx * w), Math.round(l.ny * h), compact, nightFactor, timeSec);

  // Golden-hour → dusk → twilight night atmospheric shift
  const sunGlow = ctx.createLinearGradient(0, 0, w, h);
  if (nightFactor < 0.45) {
    const k = nightFactor / 0.45;
    sunGlow.addColorStop(0, `rgba(255, 190, 110, ${0.18 - k * 0.04})`);
    sunGlow.addColorStop(0.55, `rgba(244, 150, 96, ${0.06 + k * 0.06})`);
    sunGlow.addColorStop(1, `rgba(92, 42, 98, ${0.08 + k * 0.1})`);
  } else {
    const k = (nightFactor - 0.45) / 0.55;
    sunGlow.addColorStop(0, `rgba(218, 120, 88, ${0.14 - k * 0.08})`);
    sunGlow.addColorStop(0.5, `rgba(88, 42, 96, ${0.12 + k * 0.16})`);
    sunGlow.addColorStop(1, `rgba(38, 20, 60, ${0.18 + k * 0.22})`);
  }
  ctx.fillStyle = sunGlow;
  ctx.fillRect(0, 0, w, h);
}
