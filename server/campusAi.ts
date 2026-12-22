import { GoogleGenAI } from '@google/genai';

export interface WorldStoryInput {
  worldId: number;
  worldName: string;
}

export interface SeniorTipInput {
  worldId: number;
  worldName: string;
  levelNumber: number;
  levelTitle: string;
  failCount: number;
}

export interface WorldRecapInput {
  worldId: number;
  worldName: string;
  starsEarned: number;
  maxStars: number;
  totalTimeSec: number;
}

const WORLD_STORY_FALLBACKS: Record<number, string[]> = {
  1: [
    'Alarm failed. Attendance is at 74.9%.\nGrab your hostel kit before your roommate steals the charger.',
    'Sunlight hits the hostel corridor like a viva question.\nFive essentials stand between you and the morning bus.',
  ],
  2: [
    'The canteen bell rings and 400 hungry sophomores mobilize.\nCollect lunch for your squad before the last puff disappears.',
    'One rolling trolley, zero brakes, maximum samosa urgency.\nWeave through the lunch rush like a true campus legend.',
  ],
  3: [
    'The librarian hears a sigh from three aisles away.\nGather six lost pages while staying outside the golden glare.',
    'Dust beams, whispered panic, and squeaky sneakers.\nCrouch through silent zones and slip back before closing bell.',
  ],
  4: [
    'Demo day is tomorrow and five lab rigs chose chaos tonight.\nMind the sparks, outsmart the robo-vac, and patch every terminal.',
    'Neon humming, wires snapping, coffee running on fumes.\nFix all five machines before the lab blackout timer hits zero.',
  ],
  5: [
    'Pre-dawn fog hangs over the exam hall like a surprise quiz.\nKeep your focus orbs close—the deadline ring is closing in.',
    'One final corridor. One giant Exam Paper waiting inside.\nStay calm, dodge the question marks, and sign your victory.',
  ],
};

const SENIOR_TIP_FALLBACKS: string[] = [
  'Try hugging the outer walkway first—most roommates sleep right across the middle lane.',
  'Pause for half a beat before dashing past the trolley; rushing into a lane always costs a heart.',
  'In the Library, crouch early before entering a silent strip so the librarian never snaps around.',
  'Grab the farthest collectible while your timer is high, then sweep back toward the exit gate.',
  'Watch the little warning flash on sparking wires—they always pause right after a burst.',
  'Use Space to dash diagonally through tight gaps when a crowd converges on the path.',
  'Let the patrolling robot vacuum clear the corner, then fix the machine behind its tail.',
  'Never chase a focus orb straight into a panic cloud; loop around the desk bank instead.',
  'On the Exam Paper boss, strafe steadily along the bottom arc—its question marks leave clear lanes.',
  'You have three full hearts. Save your dash for clean escapes instead of spamming it.',
];

const WORLD_RECAP_FALLBACKS: Record<number, { recap: string; grade: string }> = {
  1: { recap: 'You packed your bag, dodged half the dorm, and made it out with keys still attached.', grade: 'A- · Hostel Houdini' },
  2: { recap: 'You outran the lunch rush trolley and delivered every snack while it was still warm.', grade: 'A · Canteen Courier' },
  3: { recap: 'Six missing pages recovered without earning a single librarian shush.', grade: 'A+ · Quiet Legend' },
  4: { recap: 'Five lab rigs rebooted cleanly, sparks dodged, robot vacuum outsmarted.', grade: 'S- · Midnight Engineer' },
  5: { recap: 'You conquered the giant Exam Paper and finished the entire semester with grit.', grade: 'S+ · Campus Icon' },
};

function getClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
  });
}

export async function generateWorldStory(input: WorldStoryInput): Promise<{ text: string; source: 'gemini' | 'fallback' }> {
  const fallbackPool = WORLD_STORY_FALLBACKS[input.worldId] || WORLD_STORY_FALLBACKS[1];
  const fallbackText = fallbackPool[Math.floor(Math.random() * fallbackPool.length)];
  const ai = getClient();
  if (!ai) return { text: fallbackText, source: 'fallback' };

  try {
    const res = await ai.interactions.create({
      model: 'gemini-helium',
      input: `Write a witty, cozy 2-line campus adventure intro for World ${input.worldId}: "${input.worldName}" in the game "SEMHECTIC: Campus Quest". Separate the two short lines with a newline. Max 22 words total. No quotes, no emojis, no markdown.`,
      system_instruction: 'You write crisp, funny, heartfelt college game flavor text in plain English.',
      generation_config: { thinking_level: 'minimal' },
      store: false,
    });
    const text = res.output_text?.trim();
    if (text && text.length > 8 && text.length < 220) {
      return { text, source: 'gemini' };
    }
  } catch (err) {
    console.warn('[campusAi:world_story] fallback:', err instanceof Error ? err.message : err);
  }
  return { text: fallbackText, source: 'fallback' };
}

export async function generateSeniorTip(input: SeniorTipInput): Promise<{ text: string; source: 'gemini' | 'fallback' }> {
  const fallbackText = SENIOR_TIP_FALLBACKS[(input.levelNumber + input.failCount) % SENIOR_TIP_FALLBACKS.length];
  const ai = getClient();
  if (!ai) return { text: fallbackText, source: 'fallback' };

  try {
    const res = await ai.interactions.create({
      model: 'gemini-helium',
      input: `A college student failed Level ${input.levelNumber} ("${input.levelTitle}") in World "${input.worldName}" ${input.failCount} times. Give one encouraging, practical 1-sentence "senior's tip" (max 18 words, e.g. try going left first or watch the flash). Plain text, no quotes or emojis.`,
      system_instruction: 'You are a kind, funny college senior whispering helpful arcade game advice.',
      generation_config: { thinking_level: 'minimal' },
      store: false,
    });
    const text = res.output_text?.trim();
    if (text && text.length > 8 && text.length < 180) {
      return { text, source: 'gemini' };
    }
  } catch (err) {
    console.warn('[campusAi:senior_tip] fallback:', err instanceof Error ? err.message : err);
  }
  return { text: fallbackText, source: 'fallback' };
}

export async function generateWorldRecap(input: WorldRecapInput): Promise<{ recap: string; grade: string; source: 'gemini' | 'fallback' }> {
  const fb = WORLD_RECAP_FALLBACKS[input.worldId] || WORLD_RECAP_FALLBACKS[1];
  const ai = getClient();
  if (!ai) return { ...fb, source: 'fallback' };

  try {
    const res = await ai.interactions.create({
      model: 'gemini-helium',
      input: `The player cleared World ${input.worldId} (${input.worldName}) in SEMHECTIC: Campus Quest with ${input.starsEarned}/${input.maxStars} stars in ${Math.round(input.totalTimeSec)} seconds total. Return JSON with "recap" (1 funny, warm sentence max 20 words) and "grade" (short funny campus grade like "A- · Chai Powered").`,
      system_instruction: 'You write charming end-of-chapter video game recaps with funny college grades.',
      generation_config: { thinking_level: 'minimal' },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            recap: { type: 'string' },
            grade: { type: 'string' },
          },
          required: ['recap', 'grade'],
        },
      },
      store: false,
    });
    const parsed = JSON.parse(res.output_text?.trim() || '{}') as { recap?: string; grade?: string };
    if (parsed.recap && parsed.grade) {
      return { recap: parsed.recap.slice(0, 180), grade: parsed.grade.slice(0, 48), source: 'gemini' };
    }
  } catch (err) {
    console.warn('[campusAi:world_recap] fallback:', err instanceof Error ? err.message : err);
  }
  return { ...fb, source: 'fallback' };
}
