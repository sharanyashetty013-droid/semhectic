import { generateSeniorRecapWithGemini } from '../server/gemini.ts';

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') return res.status(405).json({ ok: false, reason: 'Method not allowed' });
  try {
    const b = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const recap = await generateSeniorRecapWithGemini({
      won: Boolean(b.won),
      rumorTitle: String(b.rumorTitle || 'campus rumor').slice(0, 60),
      sourceNames: Array.isArray(b.sourceNames) ? b.sourceNames.map(String).slice(0, 4) : ['Someone'],
      motive: String(b.motive || 'prank').slice(0, 90),
      chainSummary: String(b.chainSummary || '').slice(0, 180),
    });
    return res.status(200).json({ ok: true, source: 'gemini', recap });
  } catch (err) {
    return res.status(200).json({
      ok: false,
      source: 'fallback',
      reason: err instanceof Error ? err.message : 'Gemini unavailable',
    });
  }
}
