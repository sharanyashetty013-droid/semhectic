import { GoogleGenAI } from '@google/genai';

const MODEL = 'gemini-helium';

function getClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey,
  });
}

export interface GenerateCaseParams {
  theme: string;
  twist?: string;
  sourceCount?: number;
  dailyDate?: string;
}

export async function generateRumorCaseWithGemini(params: GenerateCaseParams): Promise<Record<string, unknown>> {
  const ai = getClient();
  if (!ai) throw new Error('GEMINI_API_KEY is not configured');

  const prompt = [
    'Create one fresh, witty college campus rumor-mystery case as JSON for "SEMHECTIC: Rumor Run".',
    `Theme: ${params.theme}. Twist: ${params.twist || 'none'}. Source count: ${params.sourceCount || 1}.${params.dailyDate ? ` Daily date seed: ${params.dailyDate}.` : ''}`,
    'The player traces who told whom across the live campus to expose the hidden Source(s) and motive.',
    'Keep strings short & punchy so they fit inside pixel speech bubbles and clue notebooks!',
    'Include 4 short clues for: notice_board, cctv, canteen, library.',
    'Include 3 escalating mutations of the rumor (mild -> exaggerated -> chaotic).',
  ].join('\n');

  const interaction = await ai.interactions.create({
    model: MODEL,
    input: prompt,
    system_instruction: 'Return strictly valid JSON matching the schema for a campus rumor detective game.',
    generation_config: { thinking_level: 'low' },
    store: false,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          rumorText: { type: 'string' },
          truth: { type: 'string', enum: ['FALSE', 'TRUE', 'PARTIAL'] },
          truthSummary: { type: 'string' },
          motive: { type: 'string' },
          mutation1: { type: 'string' },
          mutation2: { type: 'string' },
          mutation3: { type: 'string' },
          noticeBoardClue: { type: 'string' },
          cctvClue: { type: 'string' },
          canteenClue: { type: 'string' },
          libraryClue: { type: 'string' },
          gossipQuote: { type: 'string' },
          liarQuote: { type: 'string' },
          topperQuote: { type: 'string' },
          sleeperQuote: { type: 'string' },
          panicQuote: { type: 'string' },
          skepticQuote: { type: 'string' },
        },
        required: [
          'title',
          'rumorText',
          'truth',
          'truthSummary',
          'motive',
          'mutation1',
          'mutation2',
          'mutation3',
          'noticeBoardClue',
          'cctvClue',
          'canteenClue',
          'libraryClue',
          'gossipQuote',
          'liarQuote',
          'topperQuote',
          'sleeperQuote',
          'panicQuote',
          'skepticQuote',
        ],
      },
    },
  });

  const raw = interaction.output_text?.trim();
  if (!raw) throw new Error('Gemini returned empty case JSON');
  const p = JSON.parse(raw);

  return {
    id: `ai-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
    title: String(p.title || 'Campus Rumor').slice(0, 32),
    theme: params.theme,
    rumorText: String(p.rumorText),
    truth: ['FALSE', 'TRUE', 'PARTIAL'].includes(p.truth) ? p.truth : 'FALSE',
    truthSummary: String(p.truthSummary),
    motive: String(p.motive || 'Misunderstanding in the group chat.'),
    twist: params.twist || 'none',
    sourceCount: Math.max(1, Math.min(3, Number(params.sourceCount) || 1)),
    mutations: [
      String(p.mutation1).slice(0, 36),
      String(p.mutation2).slice(0, 36),
      String(p.mutation3).slice(0, 36),
    ],
    clueSpots: {
      notice_board: String(p.noticeBoardClue).slice(0, 90),
      cctv: String(p.cctvClue).slice(0, 90),
      canteen: String(p.canteenClue).slice(0, 90),
      library: String(p.libraryClue).slice(0, 90),
    },
    archetypeQuotes: {
      gossip: String(p.gossipQuote).slice(0, 56),
      liar: String(p.liarQuote).slice(0, 56),
      topper: String(p.topperQuote).slice(0, 56),
      sleeper: String(p.sleeperQuote).slice(0, 56),
      panic_kid: String(p.panicQuote).slice(0, 56),
      skeptic: String(p.skepticQuote).slice(0, 56),
    },
    generatedBy: 'gemini',
    isDaily: Boolean(params.dailyDate),
    dailyDate: params.dailyDate,
  };
}

export interface SeniorRecapParams {
  won: boolean;
  rumorTitle: string;
  sourceNames: string[];
  motive: string;
  chainSummary: string;
}

export async function generateSeniorRecapWithGemini(params: SeniorRecapParams): Promise<string> {
  const ai = getClient();
  if (!ai) throw new Error('GEMINI_API_KEY is not configured');

  const input = [
    `Outcome: ${params.won ? 'WIN (exposed the Source!)' : 'LOSE (rumor spread across campus)'}.`,
    `Rumor: "${params.rumorTitle}". Source(s): ${params.sourceNames.join(', ')}. Motive: ${params.motive}.`,
    `Spread chain: ${params.chainSummary}.`,
    'Write ONE funny, punchy 1-sentence recap from a 4th-year college senior (under 26 words). Start with: Senior says: "..."',
  ].join('\n');

  const interaction = await ai.interactions.create({
    model: MODEL,
    input,
    system_instruction: 'You are a witty final-year college senior recapping campus rumor drama. Plain text only.',
    generation_config: { thinking_level: 'minimal' },
    store: false,
  });

  const text = interaction.output_text?.trim();
  if (!text) throw new Error('Empty senior recap');
  return text;
}
