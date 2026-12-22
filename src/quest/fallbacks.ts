import type { WorldId } from './types';

export const WORLD_STORY_FALLBACKS: Record<WorldId, string> = {
  1: 'Alarm failed. Attendance hangs by a thread.\nCollect your hostel kit and dash out the morning gate.',
  2: 'The lunch bell echoed and every bench went feral.\nGrab snacks for your friends before the trolley wins.',
  3: 'The librarian hears a whispered thought three aisles away.\nGather six lost pages and tread softly through silent zones.',
  4: 'Neon humming, circuits snapping, demo at nine.\nPatch five broken lab rigs before the timer hits zero.',
  5: 'Pre-dawn mist hangs thick over the exam hall.\nGather your focus orbs and face the giant Exam Paper.',
};

export const SENIOR_TIP_FALLBACKS: string[] = [
  'Try hugging the outer lane first—most sleepers camp across the middle.',
  'Pause half a beat before dashing past a moving trolley; clean timing saves hearts.',
  'In the Library, hold Shift early before stepping into silent zones.',
  'Grab the farthest item while the clock is fresh, then sweep back toward the exit.',
  'Watch the warning flash on sparking wires—they always pause right after a burst.',
  'Tap Space to dash diagonally through tight gaps when crowds bunch up.',
  'Let the patrolling robot vacuum clear the corner before fixing the rig behind it.',
  'Loop wide around panic clouds instead of cutting straight through them.',
  'Against the Exam Paper boss, strafe steadily along the lower arc between question marks.',
  'Three hearts is plenty—save your dash for escaping tight spots cleanly.',
];

export const WORLD_RECAP_FALLBACKS: Record<WorldId, { recap: string; grade: string }> = {
  1: { recap: 'Packed your bag, dodged half the dorm, and saved your keys in record time.', grade: 'A- · Hostel Houdini' },
  2: { recap: 'Outran the rolling trolley and delivered every snack still warm.', grade: 'A · Canteen Courier' },
  3: { recap: 'Six rare pages recovered without earning a single librarian shush.', grade: 'A+ · Quiet Legend' },
  4: { recap: 'Five lab rigs rebooted cleanly, sparks dodged, robo-vac outsmarted.', grade: 'S- · Midnight Engineer' },
  5: { recap: 'You conquered the giant Exam Paper and finished the entire semester.', grade: 'S+ · Campus Icon' },
};

export async function fetchWorldStory(worldId: WorldId, worldName: string): Promise<string> {
  try {
    const res = await fetch('/api/campus-ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kind: 'world_story', worldId, worldName }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.text) return String(data.text);
    }
  } catch {
    // Graceful local fallback
  }
  return WORLD_STORY_FALLBACKS[worldId];
}

export async function fetchSeniorTip(
  worldId: WorldId,
  worldName: string,
  levelNumber: number,
  levelTitle: string,
  failCount: number,
): Promise<string> {
  try {
    const res = await fetch('/api/campus-ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kind: 'senior_tip', worldId, worldName, levelNumber, levelTitle, failCount }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.text) return String(data.text);
    }
  } catch {
    // Graceful local fallback
  }
  return SENIOR_TIP_FALLBACKS[(levelNumber + failCount) % SENIOR_TIP_FALLBACKS.length];
}

export async function fetchWorldRecap(
  worldId: WorldId,
  worldName: string,
  starsEarned: number,
  maxStars: number,
  totalTimeSec: number,
): Promise<{ recap: string; grade: string }> {
  try {
    const res = await fetch('/api/campus-ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kind: 'world_recap', worldId, worldName, starsEarned, maxStars, totalTimeSec }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.recap && data?.grade) return { recap: String(data.recap), grade: String(data.grade) };
    }
  } catch {
    // Graceful local fallback
  }
  return WORLD_RECAP_FALLBACKS[worldId];
}
