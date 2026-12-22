import type { SkinId } from './types';

export type NpcSpriteId = 'boy_hoodie' | 'girl_pink' | 'boy_runner';

const GIRL_SRC = '/assets/sprites/image_e71e0195.png';
const NPC_SRCS: Record<NpcSpriteId, { src: string; minBright: number }> = {
  boy_hoodie: { src: '/assets/sprites/image_0f84ce8d.png', minBright: 196 },
  girl_pink: { src: '/assets/sprites/image_1e02c6c9.png', minBright: 215 },
  boy_runner: { src: '/assets/sprites/image_7994a5aa.png', minBright: 215 },
};

let baseCanvas: HTMLCanvasElement | null = null;
let loaded = false;
let loadingPromise: Promise<void> | null = null;
const tintedCache = new Map<SkinId, HTMLCanvasElement>();
const dataUrlCache = new Map<SkinId, string>();
const npcCache = new Map<NpcSpriteId, HTMLCanvasElement>();
const npcLoading = new Set<NpcSpriteId>();

/**
 * Flood-fills the outer near-white/light-gray background connected to the image
 * borders to transparent, preserving interior colors inside dark outlines.
 */
function stripOuterBackground(
  img: HTMLImageElement,
  minBright = 212,
  stripBottomShadow = true,
): HTMLCanvasElement {
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (!ctx) return c;

  ctx.drawImage(img, 0, 0);
  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;

  const isBg = (idx: number) => {
    const r = d[idx];
    const g = d[idx + 1];
    const b = d[idx + 2];
    const a = d[idx + 3];
    if (a < 20) return true;
    const brightness = (r + g + b) / 3;
    const spread = Math.max(r, g, b) - Math.min(r, g, b);
    return brightness > minBright && spread < 22;
  };

  const visited = new Uint8Array(w * h);
  const stack: number[] = [];
  const push = (x: number, y: number) => {
    if (x < 0 || x >= w || y < 0 || y >= h) return;
    const p = y * w + x;
    if (visited[p]) return;
    if (isBg(p * 4)) {
      visited[p] = 1;
      stack.push(p);
    }
  };

  for (let x = 0; x < w; x++) {
    push(x, 0);
    push(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    push(0, y);
    push(w - 1, y);
  }

  while (stack.length > 0) {
    const p = stack.pop()!;
    const x = p % w;
    const y = (p - x) / w;
    d[p * 4 + 3] = 0;
    push(x + 1, y);
    push(x - 1, y);
    push(x, y + 1);
    push(x, y - 1);
  }

  if (stripBottomShadow) {
    const shadowCutoffY = Math.floor(h * 0.91);
    for (let y = shadowCutoffY; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        const r = d[i];
        const g = d[i + 1];
        const b = d[i + 2];
        const spread = Math.max(r, g, b) - Math.min(r, g, b);
        if (d[i + 3] > 0 && r > 170 && spread < 20) {
          d[i + 3] = 0;
        }
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);

  let minX = w;
  let minY = h;
  let maxX = 0;
  let maxY = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (d[(y * w + x) * 4 + 3] > 40) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX <= minX || maxY <= minY) return c;

  const trim = document.createElement('canvas');
  const tw = maxX - minX + 1;
  const th = maxY - minY + 1;
  trim.width = tw;
  trim.height = th;
  const tctx = trim.getContext('2d');
  tctx?.drawImage(c, minX, minY, tw, th, 0, 0, tw, th);
  return trim;
}

function makeSkinVariant(source: HTMLCanvasElement, skin: SkinId): HTMLCanvasElement {
  if (skin === 'sweater') return source;
  const c = document.createElement('canvas');
  c.width = source.width;
  c.height = source.height;
  const ctx = c.getContext('2d');
  if (!ctx) return source;
  ctx.drawImage(source, 0, 0);

  const imgData = ctx.getImageData(0, 0, c.width, c.height);
  const d = imgData.data;
  const yStart = Math.floor(c.height * 0.42);
  const yEnd = Math.floor(c.height * 0.72);

  for (let y = yStart; y < yEnd; y++) {
    for (let x = 0; x < c.width; x++) {
      const i = (y * c.width + x) * 4;
      if (d[i + 3] < 40) continue;
      const r = d[i];
      const g = d[i + 1];
      const b = d[i + 2];
      const brightness = (r + g + b) / 3;
      const spread = Math.max(r, g, b) - Math.min(r, g, b);
      if (brightness > 145 && spread < 28) {
        if (skin === 'hoodie') {
          d[i] = Math.min(255, Math.round(r * 1.05));
          d[i + 1] = Math.round(g * 0.7);
          d[i + 2] = Math.round(b * 0.42);
        } else if (skin === 'kurta') {
          d[i] = Math.round(r * 0.42);
          d[i + 1] = Math.min(255, Math.round(g * 0.94));
          d[i + 2] = Math.round(b * 0.85);
        }
      }
    }
  }
  ctx.putImageData(imgData, 0, 0);
  return c;
}

function loadNpcSprite(id: NpcSpriteId) {
  if (npcCache.has(id) || npcLoading.has(id)) return;
  npcLoading.add(id);
  const cfg = NPC_SRCS[id];
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    npcCache.set(id, stripOuterBackground(img, cfg.minBright, id === 'boy_hoodie'));
  };
  img.src = cfg.src;
}

export function ensureGirlSpriteLoaded(): Promise<void> {
  // Preload our real uploaded classmate sprites in parallel!
  loadNpcSprite('boy_hoodie');
  loadNpcSprite('girl_pink');
  loadNpcSprite('boy_runner');

  if (loaded) return Promise.resolve();
  if (loadingPromise) return loadingPromise;
  loadingPromise = new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      baseCanvas = stripOuterBackground(img, 212, true);
      tintedCache.set('sweater', baseCanvas);
      tintedCache.set('hoodie', makeSkinVariant(baseCanvas, 'hoodie'));
      tintedCache.set('kurta', makeSkinVariant(baseCanvas, 'kurta'));
      loaded = true;
      resolve();
    };
    img.onerror = () => resolve();
    img.src = GIRL_SRC;
  });
  return loadingPromise;
}

export function getGirlSprite(skin: SkinId): HTMLCanvasElement | null {
  if (!loaded) {
    void ensureGirlSpriteLoaded();
    return null;
  }
  return tintedCache.get(skin) || baseCanvas;
}

export function getNpcSprite(id: NpcSpriteId): HTMLCanvasElement | null {
  const sp = npcCache.get(id);
  if (!sp) {
    loadNpcSprite(id);
    return null;
  }
  return sp;
}

export function getGirlPortraitUrl(skin: SkinId): string {
  const sprite = getGirlSprite(skin);
  if (!sprite) return GIRL_SRC;
  const cached = dataUrlCache.get(skin);
  if (cached) return cached;
  const url = sprite.toDataURL('image/png');
  dataUrlCache.set(skin, url);
  return url;
}
