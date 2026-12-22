import 'dotenv/config';
import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { generateRumorCaseWithGemini, generateSeniorRecapWithGemini } from './server/gemini.ts';
import { generateSeniorTip, generateWorldRecap, generateWorldStory } from './server/campusAi.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/generate-rumor', async (req, res) => {
    try {
      const b = req.body || {};
      const rumor = await generateRumorCaseWithGemini({
        theme: typeof b.theme === 'string' ? b.theme.slice(0, 40) : 'Internals',
        twist: typeof b.twist === 'string' ? b.twist.slice(0, 24) : 'none',
        sourceCount: Math.max(1, Math.min(3, Number(b.sourceCount) || 1)),
        dailyDate:
          typeof b.dailyDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(b.dailyDate)
            ? b.dailyDate
            : undefined,
      });
      return res.json({ ok: true, source: 'gemini', rumor });
    } catch (err) {
      const reason = err instanceof Error ? err.message : 'Gemini unavailable';
      console.warn('[api/generate-rumor] fallback:', reason);
      return res.status(200).json({ ok: false, source: 'fallback', reason });
    }
  });

  app.post('/api/senior-recap', async (req, res) => {
    try {
      const b = req.body || {};
      const recap = await generateSeniorRecapWithGemini({
        won: Boolean(b.won),
        rumorTitle: String(b.rumorTitle || 'campus rumor').slice(0, 60),
        sourceNames: Array.isArray(b.sourceNames) ? b.sourceNames.map(String).slice(0, 4) : ['Someone'],
        motive: String(b.motive || 'prank').slice(0, 90),
        chainSummary: String(b.chainSummary || '').slice(0, 180),
      });
      return res.json({ ok: true, source: 'gemini', recap });
    } catch (err) {
      const reason = err instanceof Error ? err.message : 'Gemini unavailable';
      return res.status(200).json({ ok: false, source: 'fallback', reason });
    }
  });

  app.post('/api/campus-ai', async (req, res) => {
    try {
      const b = req.body || {};
      const kind = String(b.kind || '');
      if (kind === 'world_story') {
        const result = await generateWorldStory({
          worldId: Math.max(1, Math.min(5, Number(b.worldId) || 1)),
          worldName: String(b.worldName || 'Hostel').slice(0, 32),
        });
        return res.json({ ok: true, ...result });
      }
      if (kind === 'senior_tip') {
        const result = await generateSeniorTip({
          worldId: Math.max(1, Math.min(5, Number(b.worldId) || 1)),
          worldName: String(b.worldName || 'Hostel').slice(0, 32),
          levelNumber: Math.max(1, Math.min(50, Number(b.levelNumber) || 1)),
          levelTitle: String(b.levelTitle || 'Morning Rush').slice(0, 48),
          failCount: Math.max(1, Number(b.failCount) || 3),
        });
        return res.json({ ok: true, ...result });
      }
      if (kind === 'world_recap') {
        const result = await generateWorldRecap({
          worldId: Math.max(1, Math.min(5, Number(b.worldId) || 1)),
          worldName: String(b.worldName || 'Hostel').slice(0, 32),
          starsEarned: Math.max(0, Number(b.starsEarned) || 0),
          maxStars: Math.max(1, Number(b.maxStars) || 30),
          totalTimeSec: Math.max(1, Number(b.totalTimeSec) || 60),
        });
        return res.json({ ok: true, ...result });
      }
      return res.status(400).json({ ok: false, error: 'Invalid kind' });
    } catch (err) {
      return res.status(200).json({
        ok: false,
        source: 'fallback',
        error: err instanceof Error ? err.message : 'AI unavailable',
      });
    }
  });

  app.get('/api/health', (_req, res) => res.json({ ok: true }));

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) res.sendFile(indexFile);
      else res.status(404).send('Run npm run build first.');
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SEMHECTIC server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server boot error:', err);
  process.exit(1);
});
