import { handleMentorStream } from '../../server/aiHandlers.mjs';
import { parseRequestBody } from '../_utils.js';

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.setHeader('Allow', 'POST, OPTIONS');
    return res.status(204).end();
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');

  try {
    const body = parseRequestBody(req);
    const result = await handleMentorStream(body, (chunk) => {
      res.write(`data: ${JSON.stringify({ chunk })}\n\n`);
    });
    res.write(`data: ${JSON.stringify({ done: true, mode: result.mode })}\n\n`);
    return res.end();
  } catch (err) {
    console.error('[SkillPilot AI Stream Error]', err);
    res.write(`data: ${JSON.stringify({ error: 'Streaming failed' })}\n\n`);
    return res.end();
  }
}
