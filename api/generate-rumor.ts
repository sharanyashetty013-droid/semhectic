import { generateRumorCaseWithGemini } from '../server/gemini.ts';

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') return res.status(405).json({ ok: false, reason: 'Method not allowed' });
  try {
    const b = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const rumor = await generateRumorCaseWithGemini({
      theme: typeof b.theme === 'string' ? b.theme.slice(0, 40) : 'Internals',
      twist: typeof b.twist === 'string' ? b.twist.slice(0, 24) : 'none',
      sourceCount: Math.max(1, Math.min(3, Number(b.sourceCount) || 1)),
      dailyDate:
        typeof b.dailyDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(b.dailyDate)
          ? b.dailyDate
          : undefined,
    });
    return res.status(200).json({ ok: true, source: 'gemini', rumor });
  } catch (err) {
    return res.status(200).json({
      ok: false,
      source: 'fallback',
      reason: err instanceof Error ? err.message : 'Gemini unavailable',
    });
  }
}
