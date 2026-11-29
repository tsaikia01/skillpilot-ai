import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  getHealthPayload,
  handleMentor,
  handleMentorStream,
  handleProjects,
  handleRecommendCareers,
  handleRoadmap,
  handleSkillGap,
} from './aiHandlers.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');

const app = express();
const PORT = Number(process.env.PORT) || 3001;

app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json(getHealthPayload());
});

app.post('/api/ai/recommend-careers', async (req, res) => {
  res.json(await handleRecommendCareers(req.body));
});

app.post('/api/ai/skill-gap', async (req, res) => {
  res.json(await handleSkillGap(req.body));
});

app.post('/api/ai/roadmap', async (req, res) => {
  res.json(await handleRoadmap(req.body));
});

app.post('/api/ai/projects', async (req, res) => {
  res.json(await handleProjects(req.body));
});

app.post('/api/ai/mentor', async (req, res) => {
  res.json(await handleMentor(req.body));
});

app.post('/api/ai/mentor-stream', async (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');

  try {
    const result = await handleMentorStream(req.body, (chunk) => {
      res.write(`data: ${JSON.stringify({ chunk })}\n\n`);
    });
    res.write(`data: ${JSON.stringify({ done: true, mode: result.mode })}\n\n`);
    res.end();
  } catch (err) {
    console.error('[SkillPilot AI Express Stream Error]', err);
    res.write(`data: ${JSON.stringify({ error: 'Streaming failed' })}\n\n`);
    res.end();
  }
});

if (fs.existsSync(path.join(distDir, 'index.html'))) {
  app.use(express.static(distDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(PORT, () => {
  const health = getHealthPayload();
  const label = health.aiMode === 'gemini' ? `Live AI (${health.model})` : 'Built-in AI Fallback';
  console.log(`[SkillPilot AI API] Listening on http://localhost:${PORT} — ${label}`);
});
