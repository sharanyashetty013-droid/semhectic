import type {
  AnyHazard,
  BuildingBlock,
  CampusNpc,
  CollectibleItem,
  CollectibleKind,
  FloorZone,
  LevelDef,
  PowerUpItem,
  WorldId,
  WorldPalette,
} from './types';

export const WORLD_PALETTES: Record<WorldId, WorldPalette> = {
  1: {
    id: 1,
    name: 'Hostel',
    tagline: 'Warm morning rush',
    skyTop: '#ffbe82',
    skyBottom: '#ffecc7',
    hillFar: '#d99e7c',
    hillNear: '#9ab87e',
    cloud: 'rgba(255, 248, 232, 0.72)',
    groundBase: '#7ea86b',
    groundAlt: '#759f63',
    pathColor: '#e8d0a9',
    pathEdge: '#c8ab80',
    wallTop: '#f3d2b3',
    wallFront: '#d49a73',
    wallSide: '#b87d57',
    windowGlow: '#fff4c4',
    accent: '#ffb84d',
    ambientOverlay: 'rgba(255, 210, 140, 0.12)',
    vignetteColor: 'rgba(46, 26, 18, 0.42)',
    weather: 'motes',
    goalLabel: 'Catch ONLY the items on your Hostel list',
  },
  2: {
    id: 2,
    name: 'Canteen',
    tagline: 'Busy noon rush',
    skyTop: '#5cb8ff',
    skyBottom: '#d8f1ff',
    hillFar: '#8db49c',
    hillNear: '#79a86d',
    cloud: 'rgba(255, 255, 255, 0.85)',
    groundBase: '#e4cfb1',
    groundAlt: '#dbc3a2',
    pathColor: '#f5e6cf',
    pathEdge: '#cab08d',
    wallTop: '#ffdf9e',
    wallFront: '#de9a5b',
    wallSide: '#ba7740',
    windowGlow: '#fffbe0',
    accent: '#ff7a59',
    ambientOverlay: 'rgba(255, 245, 200, 0.08)',
    vignetteColor: 'rgba(42, 24, 14, 0.36)',
    weather: 'sun',
    goalLabel: 'Grab ONLY your friends’ snack order',
  },
  3: {
    id: 3,
    name: 'Library',
    tagline: 'Quiet dusk stealth',
    skyTop: '#4c3e78',
    skyBottom: '#d58c86',
    hillFar: '#463761',
    hillNear: '#394654',
    cloud: 'rgba(244, 196, 184, 0.45)',
    groundBase: '#6b5344',
    groundAlt: '#624b3d',
    pathColor: '#8d6c53',
    pathEdge: '#523c2f',
    wallTop: '#9c785f',
    wallFront: '#6e4e3a',
    wallSide: '#4d3526',
    windowGlow: '#ffcf80',
    accent: '#f4c06d',
    ambientOverlay: 'rgba(128, 72, 92, 0.14)',
    vignetteColor: 'rgba(18, 12, 28, 0.56)',
    weather: 'dust',
    goalLabel: 'Collect real Book Pages — skip gossip mags!',
  },
  4: {
    id: 4,
    name: 'Lab',
    tagline: 'Neon night circuits',
    skyTop: '#0d1530',
    skyBottom: '#1c2b59',
    hillFar: '#162142',
    hillNear: '#1a2d4c',
    cloud: 'rgba(114, 178, 255, 0.18)',
    groundBase: '#273248',
    groundAlt: '#222c40',
    pathColor: '#374664',
    pathEdge: '#1d273b',
    wallTop: '#425978',
    wallFront: '#283952',
    wallSide: '#1b2638',
    windowGlow: '#63f5d0',
    accent: '#4be8d1',
    ambientOverlay: 'rgba(56, 198, 255, 0.08)',
    vignetteColor: 'rgba(5, 10, 24, 0.62)',
    weather: 'neon',
    goalLabel: 'Fix ONLY faulted red rigs — skip standby units',
  },
  5: {
    id: 5,
    name: 'Finals',
    tagline: 'Pre-dawn reckoning',
    skyTop: '#1b1332',
    skyBottom: '#5e3c6b',
    hillFar: '#2c1f42',
    hillNear: '#272a45',
    cloud: 'rgba(204, 162, 214, 0.25)',
    groundBase: '#3c364d',
    groundAlt: '#342e44',
    pathColor: '#574e6c',
    pathEdge: '#2c2538',
    wallTop: '#6b5f84',
    wallFront: '#433858',
    wallSide: '#2c233c',
    windowGlow: '#ffe082',
    accent: '#ff6f91',
    ambientOverlay: 'rgba(176, 98, 168, 0.12)',
    vignetteColor: 'rgba(12, 8, 24, 0.64)',
    weather: 'mist',
    goalLabel: 'Collect ONLY Focus Orbs — avoid phone traps',
  },
};

const LEVEL_TITLES: Record<WorldId, string[]> = {
  1: ['First Bell', 'Missing Keys', 'Chai O’Clock', 'Roommate Maze', 'Charger Hunt', 'Laundry Drift', 'Hallway Sprint', 'Lanyard Dash', 'Late Checkout', 'Gate to Campus'],
  2: ['Opening Bell', 'Samosa Rush', 'Trolley Alley', 'Lunch Line', 'Dosa Dash', 'Tray Chaos', 'Second Serving', 'Crowded Corner', 'Express Counter', 'Golden Chai Finale'],
  3: ['Quiet Footsteps', 'Index Aisle', 'Shush Hour', 'Dusty Stacks', 'Lantern Watch', 'Silent Strip', 'Twin Cones', 'Archivist Run', 'Closing Warning', 'Final Chapter'],
  4: ['Power Surge', 'Copper Trail', 'Vacuum Patrol', 'Spark Bridge', 'Night Shift', 'Double Circuit', 'Fuse Puzzle', 'Relay Run', 'Overload Drill', 'Demo Night'],
  5: ['Pre-Dawn Fog', 'Last Revision', 'Panic Draft', 'Hallway Echo', 'Timer Ring', 'Study Maze', 'Calm Breath', 'Seat Search', 'Invigilator Walk', 'The Exam Paper'],
};

function createRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function overlapsBuilding(x: number, y: number, r: number, buildings: BuildingBlock[]): boolean {
  return buildings.some(
    (b) => x + r > b.x - 10 && x - r < b.x + b.w + 10 && y + r > b.y - 10 && y - r < b.y + b.h + 10,
  );
}

function placeSafe(
  rawX: number,
  rawY: number,
  worldW: number,
  worldH: number,
  buildings: BuildingBlock[],
): { x: number; y: number } {
  const x = clamp(rawX, 195, worldW - 185);
  let y = clamp(rawY, 180, worldH - 90);
  if (overlapsBuilding(x, y, 34, buildings)) {
    y = y < worldH / 2 ? worldH / 2 + 65 : worldH / 2 - 65;
  }
  return { x, y };
}

function buildLevel(number: number): LevelDef {
  const worldId = Math.ceil(number / 10) as WorldId;
  const localIndex = ((number - 1) % 10) + 1;
  const rng = createRng(number * 9973 + worldId * 131);

  const isBoss = number === 50;
  const worldW = isBoss ? 1120 : 1280 + Math.min(3, Math.floor((localIndex - 1) / 3)) * 80;
  const worldH = isBoss ? 780 : 760;

  const spawnX = isBoss ? worldW / 2 : 120;
  const spawnY = isBoss ? worldH - 110 : worldH / 2 + 40;
  const exitX = isBoss ? worldW / 2 : worldW - 110;
  const exitY = isBoss ? 210 : worldH / 2;

  const buildings: BuildingBlock[] = [];
  const zones: FloorZone[] = [];
  const items: CollectibleItem[] = [];
  const npcs: CampusNpc[] = [];
  const powerUps: PowerUpItem[] = [];
  const hazards: AnyHazard[] = [];
  let orderHint = 'REQUIRED';

  if (worldId === 1) {
    orderHint = 'HOSTEL KIT';
    buildings.push(
      { x: 60, y: 34, w: 220, h: 74, roofH: 64, label: 'BLOCK A', kind: 'hostel' },
      { x: 410, y: 32, w: 190, h: 70, roofH: 58, label: 'COMMON', kind: 'hostel' },
      { x: 760, y: 34, w: 230, h: 74, roofH: 66, label: 'BLOCK B', kind: 'hostel' },
      { x: worldW - 220, y: 38, w: 150, h: 64, roofH: 52, label: 'GATE', kind: 'hostel' },
      { x: 320, y: 80, w: 46, h: 36, roofH: 48, kind: 'tree' },
      { x: 665, y: 78, w: 48, h: 36, roofH: 52, kind: 'tree' },
      { x: 1020, y: 82, w: 46, h: 36, roofH: 46, kind: 'tree' },
    );
    const bedCount = 2 + Math.floor(localIndex / 3);
    for (let i = 0; i < bedCount; i++) {
      const bx = 260 + i * Math.floor((worldW - 500) / Math.max(1, bedCount - 0.2));
      const by = i % 2 === 0 ? 250 : 490;
      buildings.push({ x: bx, y: by, w: 118, h: 52, roofH: 28, kind: 'bed', label: i % 2 === 0 ? 'BUNK' : 'DESK' });
    }
    const messCount = 2 + Math.floor(localIndex / 2);
    for (let i = 0; i < messCount; i++) {
      zones.push({
        x: 240 + rng() * (worldW - 480),
        y: 220 + rng() * (worldH - 360),
        w: 110 + rng() * 55,
        h: 64 + rng() * 34,
        kind: 'messy',
      });
    }

    // Specific rotating Hostel targets (catch ONLY these!)
    const hostelTargetPool: Array<{ kind: CollectibleKind; label: string }> = [
      { kind: 'books', label: 'Books' },
      { kind: 'keys', label: 'Keys' },
      { kind: 'chai', label: 'Chai' },
      { kind: 'charger', label: 'Charger' },
      { kind: 'lanyard', label: 'Lanyard' },
    ];
    const targetCount = localIndex <= 2 ? 3 : localIndex <= 5 ? 4 : 5;
    const rotated = hostelTargetPool.slice((localIndex - 1) % 5).concat(hostelTargetPool.slice(0, (localIndex - 1) % 5));
    const targets = rotated.slice(0, targetCount);

    targets.forEach((it, idx) => {
      const pos = placeSafe(
        240 + (idx * (worldW - 440)) / Math.max(1, targets.length - 0.5) + (rng() - 0.5) * 70,
        idx % 2 === 0 ? 215 + rng() * 125 : 435 + rng() * 155,
        worldW,
        worldH,
        buildings,
      );
      items.push({ id: `n${number}_t_${it.kind}_${idx}`, kind: it.kind, label: it.label, x: pos.x, y: pos.y, collected: false, isTarget: true });
    });

    // Place-themed decoys (DO NOT CATCH!)
    const hostelDecoys: Array<{ kind: CollectibleKind; label: string }> = [
      { kind: 'slipper', label: 'Wet Slipper' },
      { kind: 'sock', label: 'Lost Sock' },
      { kind: 'meme_note', label: 'Old Notes' },
      { kind: 'gossip_mag', label: 'Comic Book' },
    ];
    const decoyCount = 3 + Math.min(3, Math.floor(localIndex / 3));
    for (let i = 0; i < decoyCount; i++) {
      const d = hostelDecoys[i % hostelDecoys.length];
      const pos = placeSafe(
        290 + (i * (worldW - 500)) / Math.max(1, decoyCount - 0.4) + (rng() - 0.5) * 50,
        i % 2 === 0 ? 495 + rng() * 80 : 210 + rng() * 90,
        worldW,
        worldH,
        buildings,
      );
      items.push({ id: `n${number}_d_${d.kind}_${i}`, kind: d.kind, label: d.label, x: pos.x, y: pos.y, collected: false, isTarget: false });
    }

    const rmCount = 2 + Math.min(4, Math.floor(localIndex / 2));
    for (let i = 0; i < rmCount; i++) {
      const rx = 280 + (i * (worldW - 500)) / Math.max(1, rmCount - 0.5);
      const ry = i % 2 === 0 ? 355 + (rng() - 0.5) * 110 : 260 + rng() * 230;
      const pos = placeSafe(rx, ry, worldW, worldH, buildings);
      hazards.push({
        kind: 'roommate',
        x: pos.x,
        y: pos.y,
        r: 26,
        tossTimer: 1.5 + rng() * 2.2,
        tossPeriod: Math.max(2.7, 4.4 - localIndex * 0.14),
        telegraph: 0,
      });
    }
  } else if (worldId === 2) {
    orderHint = "FRIENDS' ORDER";
    buildings.push(
      { x: 50, y: 30, w: 260, h: 74, roofH: 60, label: 'CHAI STALL', kind: 'canteen' },
      { x: 420, y: 30, w: 300, h: 74, roofH: 64, label: 'COUNTERS', kind: 'canteen' },
      { x: 840, y: 30, w: 260, h: 74, roofH: 60, label: 'SNACKS', kind: 'canteen' },
      { x: 1140, y: 65, w: 50, h: 38, roofH: 48, kind: 'tree' },
    );
    for (const rowY of [250, 505]) {
      for (let col = 0; col < 3; col++) {
        buildings.push({ x: 250 + col * 300, y: rowY, w: 132, h: 44, roofH: 22, kind: 'bench' });
      }
    }

    const foodTargets: Array<{ kind: CollectibleKind; label: string }> = [
      { kind: 'samosa', label: 'Samosa' },
      { kind: 'dosa', label: 'Dosa' },
      { kind: 'puff', label: 'Veg Puff' },
      { kind: 'chai', label: 'Masala Chai' },
      { kind: 'maggi', label: 'Maggi' },
      { kind: 'juice', label: 'Juice' },
    ];
    const targetCount = 4 + Math.min(2, Math.floor(localIndex / 5));
    for (let i = 0; i < targetCount; i++) {
      const it = foodTargets[(i + localIndex) % foodTargets.length];
      const pos = placeSafe(
        235 + i * ((worldW - 440) / Math.max(1, targetCount - 0.5)) + (rng() - 0.5) * 45,
        i % 2 === 0 ? 190 + rng() * 90 : 420 + rng() * 165,
        worldW,
        worldH,
        buildings,
      );
      items.push({ id: `n${number}_t_${it.kind}_${i}`, kind: it.kind, label: it.label, x: pos.x, y: pos.y, collected: false, isTarget: true });
    }

    // Wrong canteen items to skip!
    const foodDecoys: Array<{ kind: CollectibleKind; label: string }> = [
      { kind: 'burnt_toast', label: 'Burnt Toast' },
      { kind: 'empty_plate', label: 'Dirty Plate' },
    ];
    for (let i = 0; i < 4; i++) {
      const d = foodDecoys[i % foodDecoys.length];
      const pos = placeSafe(
        270 + i * ((worldW - 500) / 3.2),
        i % 2 === 0 ? 545 : 210,
        worldW,
        worldH,
        buildings,
      );
      items.push({ id: `n${number}_d_${d.kind}_${i}`, kind: d.kind, label: d.label, x: pos.x, y: pos.y, collected: false, isTarget: false });
    }

    const crowdCount = 3 + Math.min(5, Math.floor(localIndex / 2));
    const shirtColors = ['#ff7a6b', '#5bb8ff', '#9c7aff', '#54d49e', '#ffc857'];
    const hairColors = ['#2d1e1a', '#4a2e1f', '#1c1721', '#5c3c24'];
    for (let i = 0; i < crowdCount; i++) {
      const cx = 290 + (i * (worldW - 480)) / Math.max(1, crowdCount - 0.5);
      const speed = 78 + localIndex * 7 + rng() * 28;
      const vertical = i % 2 === 0;
      hazards.push({
        kind: 'crowd',
        x: cx,
        y: vertical ? 210 + rng() * 320 : 350 + ((i % 3) - 1) * 165,
        vx: vertical ? 0 : speed * (i % 2 === 0 ? 1 : -1),
        vy: vertical ? speed * (rng() > 0.5 ? 1 : -1) : 0,
        minX: 210,
        maxX: worldW - 190,
        minY: 165,
        maxY: worldH - 80,
        r: 18,
        color: shirtColors[i % shirtColors.length],
        hair: hairColors[i % hairColors.length],
        telegraph: 0,
        pauseTimer: 0,
      });
    }
    const trolleyCount = localIndex >= 5 ? 2 : 1;
    for (let t = 0; t < trolleyCount; t++) {
      const ty = t === 0 ? 378 : 205;
      hazards.push({
        kind: 'crowd',
        x: t === 0 ? 340 : worldW - 300,
        y: ty,
        vx: (t === 0 ? 1 : -1) * (155 + localIndex * 10),
        vy: 0,
        minX: 200,
        maxX: worldW - 175,
        minY: ty,
        maxY: ty,
        r: 22,
        color: '#b8c4d4',
        hair: '#5d6b7d',
        isTrolley: true,
        telegraph: 0,
        pauseTimer: 0.5,
      });
    }
  } else if (worldId === 3) {
    orderHint = 'BOOK PAGES';
    buildings.push(
      { x: 70, y: 28, w: 300, h: 74, roofH: 66, label: 'ARCHIVE', kind: 'library' },
      { x: 480, y: 28, w: 280, h: 74, roofH: 68, label: 'QUIET HALL', kind: 'library' },
      { x: 880, y: 28, w: 290, h: 74, roofH: 66, label: 'RARE BOOKS', kind: 'library' },
    );
    for (let i = 0; i < 4; i++) {
      buildings.push({ x: 240 + i * 240, y: i % 2 === 0 ? 220 : 420, w: 112, h: 120, roofH: 48, kind: 'shelf', label: `A${i + 1}` });
    }
    const silentCount = 2 + Math.min(3, Math.floor(localIndex / 3));
    for (let i = 0; i < silentCount; i++) {
      zones.push({
        x: 250 + i * ((worldW - 500) / silentCount),
        y: i % 2 === 0 ? 355 : 220,
        w: 135,
        h: 130,
        kind: 'silent',
      });
    }
    // Real book pages
    for (let i = 0; i < 5; i++) {
      const pos = placeSafe(
        215 + (i * (worldW - 410)) / 4,
        i % 2 === 0 ? 185 + rng() * 65 : 550 + rng() * 60,
        worldW,
        worldH,
        buildings,
      );
      items.push({ id: `n${number}_t_page_${i}`, kind: 'page', label: `Ch.${i + 1} Page`, x: pos.x, y: pos.y, collected: false, isTarget: true });
    }
    // Library decoys: gossip magazines & meme notes!
    for (let i = 0; i < 4; i++) {
      const isMag = i % 2 === 0;
      const pos = placeSafe(
        280 + i * ((worldW - 520) / 3),
        i % 2 === 0 ? 540 : 200,
        worldW,
        worldH,
        buildings,
      );
      items.push({
        id: `n${number}_d_${i}`,
        kind: isMag ? 'gossip_mag' : 'meme_note',
        label: isMag ? 'Gossip Mag' : 'Doodle Note',
        x: pos.x,
        y: pos.y,
        collected: false,
        isTarget: false,
      });
    }
    const libCount = 2 + Math.min(3, Math.floor(localIndex / 3));
    for (let i = 0; i < libCount; i++) {
      hazards.push({
        kind: 'librarian',
        x: clamp(380 + i * ((worldW - 600) / Math.max(1, libCount - 0.5)), 280, worldW - 220),
        y: i % 2 === 0 ? 305 : 465,
        baseAngle: i % 2 === 0 ? Math.PI / 2 : -Math.PI / 2,
        sweepRange: 1.15 + Math.min(0.45, localIndex * 0.04),
        sweepSpeed: 0.72 + localIndex * 0.06,
        coneLength: 165 + localIndex * 6,
        coneHalfAngle: 0.34,
        angle: Math.PI / 2,
        alert: 0,
      });
    }
  } else if (worldId === 4) {
    orderHint = 'FAULTY RIGS';
    buildings.push(
      { x: 60, y: 26, w: 280, h: 74, roofH: 64, label: 'SERVER BAY', kind: 'lab' },
      { x: 460, y: 26, w: 280, h: 74, roofH: 68, label: 'ROBOTICS', kind: 'lab' },
      { x: 860, y: 26, w: 280, h: 74, roofH: 64, label: 'POWER CORE', kind: 'lab' },
    );
    for (let i = 0; i < 3; i++) {
      buildings.push({ x: 300 + i * 280, y: i === 1 ? 450 : 270, w: 120, h: 52, roofH: 26, kind: 'desk', label: 'BENCH' });
    }
    // 4-5 red-faulted machines needing repair (press E)
    const macCount = localIndex <= 3 ? 4 : 5;
    for (let i = 0; i < macCount; i++) {
      const pos = placeSafe(
        220 + (i * (worldW - 420)) / Math.max(1, macCount - 1),
        i % 2 === 0 ? 200 : 550,
        worldW,
        worldH,
        buildings,
      );
      items.push({
        id: `n${number}_t_mac_${i}`,
        kind: 'machine',
        label: `Faulty Rig ${i + 1}`,
        x: pos.x,
        y: pos.y,
        collected: false,
        isTarget: true,
        requiresInteract: true,
      });
    }
    // Standby healthy rigs (decoy!)
    for (let i = 0; i < 3; i++) {
      const pos = placeSafe(350 + i * 270, i % 2 === 0 ? 550 : 200, worldW, worldH, buildings);
      items.push({
        id: `n${number}_d_standby_${i}`,
        kind: 'standby_mac',
        label: 'Healthy Unit',
        x: pos.x,
        y: pos.y,
        collected: false,
        isTarget: false,
        requiresInteract: true,
      });
    }
    const wireCount = 3 + Math.min(4, Math.floor(localIndex / 2));
    for (let i = 0; i < wireCount; i++) {
      hazards.push({
        kind: 'spark',
        x: 240 + i * ((worldW - 460) / Math.max(1, wireCount - 0.3)),
        y: 260 + (i % 2) * 195,
        w: 92,
        h: 34,
        period: Math.max(2.3, 3.8 - localIndex * 0.1),
        phase: i * 0.85,
        active: false,
        telegraph: false,
      });
    }
    hazards.push({
      kind: 'robovac',
      x: 310,
      y: 385,
      waypoints: [
        { x: 250, y: 385 },
        { x: worldW - 250, y: 385 },
        { x: worldW - 250, y: 585 },
        { x: 250, y: 585 },
      ],
      targetIdx: 1,
      speed: 112 + localIndex * 10,
      r: 22,
    });
  } else {
    orderHint = 'FOCUS ORBS';
    if (isBoss) {
      buildings.push(
        { x: 80, y: 24, w: 260, h: 72, roofH: 68, label: 'EXAM WING A', kind: 'hall' },
        { x: worldW - 340, y: 24, w: 260, h: 72, roofH: 68, label: 'EXAM WING B', kind: 'hall' },
      );
      items.push(
        { id: 'boss_f1', kind: 'focus', label: 'Focus Orb 1', x: 210, y: 430, collected: false, isTarget: true },
        { id: 'boss_f2', kind: 'focus', label: 'Focus Orb 2', x: worldW - 210, y: 430, collected: false, isTarget: true },
        { id: 'boss_f3', kind: 'focus', label: 'Focus Orb 3', x: worldW / 2, y: 545, collected: false, isTarget: true },
        { id: 'boss_d1', kind: 'phone_distract', label: 'Phone Reel', x: 350, y: 560, collected: false, isTarget: false },
        { id: 'boss_d2', kind: 'phone_distract', label: 'Group Chat', x: worldW - 350, y: 560, collected: false, isTarget: false },
      );
      zones.push(
        { x: 180, y: 270, w: 130, h: 90, kind: 'panic' },
        { x: worldW - 310, y: 270, w: 130, h: 90, kind: 'panic' },
      );
    } else {
      buildings.push(
        { x: 60, y: 26, w: 290, h: 74, roofH: 68, label: 'EXAM BLOCK', kind: 'hall' },
        { x: 460, y: 26, w: 290, h: 74, roofH: 68, label: 'HALL 302', kind: 'hall' },
        { x: 860, y: 26, w: 290, h: 74, roofH: 68, label: 'DESK ROW', kind: 'hall' },
      );
      for (let i = 0; i < 5; i++) {
        buildings.push({ x: 230 + i * 195, y: i % 2 === 0 ? 225 : 445, w: 100, h: 82, roofH: 30, kind: 'desk', label: 'STUDY' });
      }
      for (let i = 0; i < 3; i++) {
        const pos = placeSafe(280 + i * ((worldW - 500) / 2.1), i % 2 === 0 ? 555 : 210, worldW, worldH, buildings);
        items.push({ id: `n${number}_t_focus_${i}`, kind: 'focus', label: `Focus Orb ${i + 1}`, x: pos.x, y: pos.y, collected: false, isTarget: true });
      }
      for (let i = 0; i < 3; i++) {
        const pos = placeSafe(400 + i * 240, i % 2 === 0 ? 210 : 540, worldW, worldH, buildings);
        items.push({ id: `n${number}_d_phone_${i}`, kind: 'phone_distract', label: 'Distraction', x: pos.x, y: pos.y, collected: false, isTarget: false });
      }
      const cloudCount = 3 + Math.min(4, Math.floor(localIndex / 2));
      for (let i = 0; i < cloudCount; i++) {
        zones.push({
          x: 220 + i * ((worldW - 440) / cloudCount),
          y: 230 + (i % 2) * 200 + (rng() - 0.5) * 60,
          w: 120 + rng() * 45,
          h: 78 + rng() * 35,
          kind: 'panic',
        });
      }
      const studierCount = 2 + Math.min(4, Math.floor(localIndex / 2));
      for (let i = 0; i < studierCount; i++) {
        hazards.push({
          kind: 'crowd',
          x: 300 + i * ((worldW - 520) / Math.max(1, studierCount - 0.5)),
          y: 355 + (i % 2 === 0 ? -90 : 90),
          vx: 0,
          vy: (92 + localIndex * 9) * (i % 2 === 0 ? 1 : -1),
          minX: 200,
          maxX: worldW - 180,
          minY: 175,
          maxY: worldH - 85,
          r: 18,
          color: '#7c6fa0',
          hair: '#221a2d',
          telegraph: 0,
          pauseTimer: 0,
        });
      }
    }
  }

  // Save base coordinates and add gentle sneaky drift on level 12+ (equally on targets & decoys!)
  items.forEach((it, idx) => {
    it.baseX = it.x;
    it.baseY = it.y;
    if (number >= 12 && !it.requiresInteract) {
      it.driftAmp = 14 + Math.min(18, Math.floor((number - 12) / 5) * 3);
      it.driftPhase = idx * 1.15 + rng() * 2;
    }
  });

  // Funny world-themed campus NPCs with speech bubbles
  const WORLD_NPCS: Record<WorldId, Array<{ name: string; shirt: string; hair: string; skin: string; quote: string }>> = {
    1: [
      { name: 'Riya', shirt: '#f08a6b', hair: '#3b2419', skin: '#f1c29b', quote: "Don't wake him, he slept at 5 AM!" },
      { name: 'Kabir', shirt: '#5fa8e8', hair: '#23181a', skin: '#d9a47a', quote: 'Memory check! Still remember the list?' },
    ],
    2: [
      { name: 'Aanya', shirt: '#e8c456', hair: '#2e1b16', skin: '#e8b891', quote: 'Samosa vanishes in 0.2 seconds.' },
      { name: 'Dev', shirt: '#6ec792', hair: '#1d1924', skin: '#c98e68', quote: 'Skip burnt toast. My stomach begs you.' },
    ],
    3: [
      { name: 'Meera', shirt: '#b68be0', hair: '#2a1d19', skin: '#f0c29e', quote: 'Shhh! Hold Shift near the cones.' },
      { name: 'Vikram', shirt: '#7b99bd', hair: '#3d281a', skin: '#d6a078', quote: 'Those gossip mags are pure traps.' },
    ],
    4: [
      { name: 'Tara', shirt: '#54d4bd', hair: '#291a1c', skin: '#edc09a', quote: 'Only faulty rigs need pressing E!' },
      { name: 'Arjun', shirt: '#f07c7c', hair: '#1e1820', skin: '#c9936d', quote: 'RoboVac has zero chill tonight.' },
    ],
    5: [
      { name: 'Neha', shirt: '#ffd06b', hair: '#2c1c17', skin: '#f0c09a', quote: 'Deep breaths. One orb at a time.' },
      { name: 'Sam', shirt: '#8596e8', hair: '#1d1a26', skin: '#d49d78', quote: 'Ignore the phone reels. Finish strong!' },
    ],
  };

  const npcTemplates = WORLD_NPCS[worldId];
  npcTemplates.forEach((tpl, idx) => {
    const rawX = idx === 0 ? 225 : worldW - 265;
    const rawY = idx === 0 ? worldH - 135 : 190;
    const pos = placeSafe(rawX, rawY, worldW, worldH, buildings);
    npcs.push({
      id: `n${number}_npc_${idx}`,
      ...tpl,
      x: pos.x,
      y: pos.y,
    });
  });

  // Campus Power-ups (optional boosts: Hot Chai speed burst & Headphones silent shield)
  const chaiPos = placeSafe(worldW * 0.42 + (rng() - 0.5) * 140, worldH * 0.5 + (rng() > 0.5 ? -95 : 115), worldW, worldH, buildings);
  powerUps.push({
    id: `n${number}_pu_chai`,
    kind: 'speed_chai',
    label: 'Hot Chai Boost',
    x: chaiPos.x,
    y: chaiPos.y,
    collected: false,
  });
  if (worldId === 3 || number >= 15) {
    const hpPos = placeSafe(worldW * 0.68 + (rng() - 0.5) * 100, worldH * 0.5 + (rng() > 0.5 ? 110 : -110), worldW, worldH, buildings);
    powerUps.push({
      id: `n${number}_pu_hp`,
      kind: 'headphones',
      label: 'Headphones',
      x: hpPos.x,
      y: hpPos.y,
      collected: false,
    });
  }

  const targetTotal = items.filter((it) => it.isTarget).length;

  return {
    number,
    worldId,
    localIndex,
    title: LEVEL_TITLES[worldId][localIndex - 1],
    orderHint,
    worldW,
    worldH,
    spawnX,
    spawnY,
    exitX,
    exitY,
    exitLabel:
      isBoss
        ? 'EXAM DESK'
        : worldId === 1
          ? 'HOSTEL GATE'
          : worldId === 2
            ? 'SQUAD TABLE'
            : worldId === 3
              ? 'CHECKOUT DESK'
              : worldId === 4
                ? 'LAB EXIT'
                : 'EXAM HALL',
    timeLimit: isBoss ? 90 : worldId === 2 ? 85 : 90,
    starTime: isBoss ? 68 : worldId === 1 ? 42 : worldId === 2 ? 52 : 56,
    goalCount: targetTotal,
    interactRequired: worldId === 4,
    hasDeadlineRing: worldId === 5,
    isBoss,
    buildings,
    zones,
    items,
    npcs,
    powerUps,
    hazards,
  };
}

export const ALL_LEVELS: LevelDef[] = Array.from({ length: 50 }, (_, i) => buildLevel(i + 1));

export function getFreshLevel(number: number): LevelDef {
  return buildLevel(clamp(Math.floor(number), 1, 50));
}
