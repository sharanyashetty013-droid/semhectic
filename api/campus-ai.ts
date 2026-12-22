import type { Request, Response } from 'express';
import { generateSeniorTip, generateWorldRecap, generateWorldStory } from '../server/campusAi.ts';

/**
 * Vercel serverless endpoint (POST /api/campus-ai) for dynamic Gemini stories,
 * senior tips after 3 fails, and end-of-world recaps.
 */
export default async function handler(req: Request, res: Response) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }
  try {
    const b = req.body || {};
    const kind = String(b.kind || '');

    if (kind === 'world_story') {
      const worldId = Math.max(1, Math.min(5, Number(b.worldId) || 1));
      const worldName = String(b.worldName || 'Hostel').slice(0, 32);
      const result = await generateWorldStory({ worldId, worldName });
      return res.status(200).json({ ok: true, ...result });
    }

    if (kind === 'senior_tip') {
      const result = await generateSeniorTip({
        worldId: Math.max(1, Math.min(5, Number(b.worldId) || 1)),
        worldName: String(b.worldName || 'Hostel').slice(0, 32),
        levelNumber: Math.max(1, Math.min(50, Number(b.levelNumber) || 1)),
        levelTitle: String(b.levelTitle || 'Morning Rush').slice(0, 48),
        failCount: Math.max(1, Number(b.failCount) || 3),
      });
      return res.status(200).json({ ok: true, ...result });
    }

    if (kind === 'world_recap') {
      const result = await generateWorldRecap({
        worldId: Math.max(1, Math.min(5, Number(b.worldId) || 1)),
        worldName: String(b.worldName || 'Hostel').slice(0, 32),
        starsEarned: Math.max(0, Number(b.starsEarned) || 0),
        maxStars: Math.max(1, Number(b.maxStars) || 30),
        totalTimeSec: Math.max(1, Number(b.totalTimeSec) || 60),
      });
      return res.status(200).json({ ok: true, ...result });
    }

    return res.status(400).json({ ok: false, error: 'Invalid kind' });
  } catch (err) {
    return res.status(200).json({
      ok: false,
      source: 'fallback',
      error: err instanceof Error ? err.message : 'AI unavailable',
    });
  }
}
