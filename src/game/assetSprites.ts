/**
 * Loads the user-supplied pixel-art classroom backdrops and character sprites,
 * cleanly removes solid white/light-gray backgrounds using edge flood-fill so
 * sprites sit transparently on the live classroom canvas with zero halo boxes.
 */

export const EXACT_ASSETS = {
  classroomDay: '/assets/sprites/image_8ae8b5c9.png',
  classroomSunset: '/assets/sprites/image_bb86a5ca.png',
  playerGirl: '/assets/sprites/image_e71e0195.png', // Long brown hair, raglan sweater, blue jeans
  hoodieGuy: '/assets/sprites/image_0f84ce8d.png',  // Green hoodie guy with backpack
  runnerBoy: '/assets/sprites/image_7994a5aa.png',  // Running glasses boy, red bag & sneakers
  pinkGirl: '/assets/sprites/image_1e02c6c9.png',   // Pink-hair girl, yellow headband, crossed arms
} as const;

export type ExactSpriteKey = 'playerGirl' | 'hoodieGuy' | 'runnerBoy' | 'pinkGirl';

export interface LoadedExactAssets {
  classroomDay: HTMLImageElement | null;
  classroomSunset: HTMLImageElement | null;
  sprites: Partial<Record<ExactSpriteKey, HTMLCanvasElement>>;
  ready: boolean;
}

const state: LoadedExactAssets = {
  classroomDay: null,
  classroomSunset: null,
  sprites: {},
  ready: false,
};

let loadPromise: Promise<LoadedExactAssets> | null = null;

function colorDist(r1: number, g1: number, b1: number, r2: number, g2: number, b2: number): number {
  return Math.abs(r1 - r2) + Math.abs(g1 - g2) + Math.abs(b1 - b2);
}

/**
 * Flood-fills from all image edges to erase the solid white/light-gray background
 * while keeping bright internal pixels (eyes, white shirt, white sneakers) intact.
 * Then crops tightly around the visible character pixels (ignoring ground shadow band).
 */
function stripBackgroundAndTrim(img: HTMLImageElement, cropBottomRatio = 0.0): HTMLCanvasElement {
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return canvas;

  ctx.drawImage(img, 0, 0);
  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;

  // Sample corner color as background reference
  const br = data[0];
  const bg = data[1];
  const bb = data[2];

  const visited = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const isBgPixel = (idx: number) => {
    const i = idx * 4;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const a = data[i + 3];
    if (a < 20) return true;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const sat = max - min;
    const nearCorner = colorDist(r, g, b, br, bg, bb) < 75;
    const nearWhiteOrLightGray = r > 205 && g > 205 && b > 205 && sat < 26;
    const nearLightDropShadow = r > 185 && g > 185 && b > 185 && sat < 18;
    return nearCorner || nearWhiteOrLightGray || nearLightDropShadow;
  };

  const push = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    const idx = y * w + x;
    if (visited[idx]) return;
    if (!isBgPixel(idx)) return;
    visited[idx] = 1;
    queue[tail++] = idx;
  };

  for (let x = 0; x < w; x++) {
    push(x, 0);
    push(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    push(0, y);
    push(w - 1, y);
  }

  while (head < tail) {
    const idx = queue[head++];
    data[idx * 4 + 3] = 0;
    const x = idx % w;
    const y = (idx - x) / w;
    push(x + 1, y);
    push(x - 1, y);
    push(x, y + 1);
    push(x, y - 1);
  }

  // Also clear isolated pure-white trapped holes inside e.g. hair curls/arms
  for (let idx = 0; idx < w * h; idx++) {
    const i = idx * 4;
    if (data[i + 3] === 0) continue;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const sat = Math.max(r, g, b) - Math.min(r, g, b);
    // Only erase very near-white enclosed spaces touching corner color
    if (r > 246 && g > 246 && b > 246 && sat < 6) {
      data[i + 3] = 0;
    }
  }

  ctx.putImageData(imgData, 0, 0);

  // Tight bounding box crop
  let minX = w;
  let minY = h;
  let maxX = 0;
  let maxY = 0;
  const maxAllowedY = Math.floor(h * (1 - cropBottomRatio));

  for (let y = 0; y < maxAllowedY; y++) {
    for (let x = 0; x < w; x++) {
      const a = data[(y * w + x) * 4 + 3];
      if (a > 40) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX <= minX || maxY <= minY) return canvas;

  const cw = maxX - minX + 1;
  const ch = maxY - minY + 1;
  const trimmed = document.createElement('canvas');
  trimmed.width = cw;
  trimmed.height = ch;
  const tctx = trimmed.getContext('2d');
  if (tctx) {
    tctx.imageSmoothingEnabled = false;
    tctx.drawImage(canvas, minX, minY, cw, ch, 0, 0, cw, ch);
  }
  return trimmed;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export function getExactAssets(): LoadedExactAssets {
  return state;
}

export function loadExactAssets(): Promise<LoadedExactAssets> {
  if (loadPromise) return loadPromise;

  loadPromise = Promise.all([
    loadImage(EXACT_ASSETS.classroomDay).catch(() => null),
    loadImage(EXACT_ASSETS.classroomSunset).catch(() => null),
    loadImage(EXACT_ASSETS.playerGirl).catch(() => null),
    loadImage(EXACT_ASSETS.hoodieGuy).catch(() => null),
    loadImage(EXACT_ASSETS.runnerBoy).catch(() => null),
    loadImage(EXACT_ASSETS.pinkGirl).catch(() => null),
  ]).then(([day, sunset, playerGirl, hoodieGuy, runnerBoy, pinkGirl]) => {
    state.classroomDay = day;
    state.classroomSunset = sunset;
    if (playerGirl) state.sprites.playerGirl = stripBackgroundAndTrim(playerGirl, 0.04);
    if (hoodieGuy) state.sprites.hoodieGuy = stripBackgroundAndTrim(hoodieGuy, 0.03);
    if (runnerBoy) state.sprites.runnerBoy = stripBackgroundAndTrim(runnerBoy, 0.0);
    if (pinkGirl) state.sprites.pinkGirl = stripBackgroundAndTrim(pinkGirl, 0.0);
    state.ready = true;
    return state;
  });

  return loadPromise;
}
