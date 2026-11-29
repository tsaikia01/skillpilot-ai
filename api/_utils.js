export function parseRequestBody(req) {
  if (!req.body) return {};
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  return req.body;
}

export async function runPostHandler(req, res, handler) {
  if (req.method === 'OPTIONS') {
    res.setHeader('Allow', 'POST, OPTIONS');
    return res.status(204).end();
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const body = parseRequestBody(req);
    const result = await handler(body);
    return res.status(200).json(result);
  } catch (err) {
    console.error('[SkillPilot AI Serverless Error]', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
