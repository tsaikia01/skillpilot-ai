import { GoogleGenAI } from '@google/genai';
import {
  buildDemoCareerRecommendations,
  buildDemoMentorReply,
  buildDemoProjects,
  buildDemoRoadmap,
  buildDemoSkillGapAnalysis,
} from './demoAi.mjs';

const PRIMARY_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
const FALLBACK_MODELS = [PRIMARY_MODEL, 'gemini-2.0-flash'].filter(
  (v, i, arr) => Boolean(v) && arr.indexOf(v) === i
);

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey });
}

function parseJsonSafely(rawText) {
  if (!rawText) return null;
  const cleaned = rawText
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();
  return JSON.parse(cleaned);
}

async function generateWithModelFallback(ai, buildParams) {
  let lastError;
  for (const model of FALLBACK_MODELS) {
    try {
      return await ai.models.generateContent(buildParams(model));
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError;
}

function buildMentorSystemInstruction(context) {
  const profile = context?.profile || {};
  const skillsList =
    (profile.skills || []).map((s) => `${s.name} (${s.level}/100)`).join(', ') || 'None specified yet';
  const gapsList =
    (context?.topGaps || [])
      .map((g) => `${g.skill} (current ${g.current}/100 vs target ${g.required}/100, gap ${g.gap})`)
      .join('; ') || 'No critical gaps computed yet';

  return `You are SkillPilot AI, an expert, encouraging personal AI career mentor for students and early-career builders.
Give accurate, real-time, directly helpful answers tailored to the user's exact question and profile below.
If they ask a technical question (e.g., about Python, PyTorch, React, SQL, ML, system design, cybersecurity, interviews), answer the technical question thoroughly with clear examples and tie it back to their learning path when helpful.
If they ask for career, roadmap, resume, or project advice, ground your advice in their specific data below.
Use concise markdown formatting (headings, bullet points, numbered steps, and inline code). Never invent fake progress they haven't achieved.

Student Profile Context:
- Name: ${profile.name || 'Student'}
- Education Level: ${profile.educationLevel || 'Undergraduate'}
- Weekly Learning Availability: ${profile.weeklyHours || 10} hrs/week
- Interests: ${(profile.interests || []).join(', ') || 'General Tech'}
- Career Goal: ${profile.careerGoals || 'Build practical skills and launch career'}
- Current Skills: ${skillsList}
- Target Career: ${context?.targetCareer?.title || 'Not selected'}
- Latest Assessment Score: ${context?.lastAssessmentScore != null ? `${context.lastAssessmentScore}%` : 'Not taken yet'}
- Roadmap Progress: ${context?.completedMilestones ?? 0}/${context?.totalMilestones ?? 12} weekly milestones completed
- Active Roadmap Week: ${context?.activeMilestone ? `Week ${context.activeMilestone.week}: ${context.activeMilestone.title} (Focus: ${context.activeMilestone.focusSkill})` : 'No roadmap generated yet'}
- Priority Skill Gaps: ${gapsList}`;
}

function buildMentorContents(history, newMessage) {
  const turns = [];

  for (const item of (history || []).slice(-12)) {
    const text = (item?.content || '').trim();
    if (!text) continue;
    const role = item.role === 'user' ? 'user' : 'model';

    // Gemini multi-turn history must start with a user turn
    if (turns.length === 0 && role !== 'user') continue;

    // Merge consecutive turns of the same role to satisfy strict alternation
    const prev = turns[turns.length - 1];
    if (prev && prev.role === role) {
      prev.parts[0].text += `\n\n${text}`;
    } else {
      turns.push({ role, parts: [{ text }] });
    }
  }

  const trimmedNew = (newMessage || '').trim();
  if (trimmedNew) {
    const prev = turns[turns.length - 1];
    if (prev && prev.role === 'user') {
      // Avoid duplicating if caller already appended newMessage into history
      if (!prev.parts[0].text.endsWith(trimmedNew)) {
        prev.parts[0].text += `\n\n${trimmedNew}`;
      }
    } else {
      turns.push({ role: 'user', parts: [{ text: trimmedNew }] });
    }
  }

  return turns.length > 0 ? turns : [{ role: 'user', parts: [{ text: trimmedNew || 'Hello' }] }];
}

export function getHealthPayload() {
  const hasKey = Boolean(process.env.GEMINI_API_KEY?.trim());
  return {
    status: 'ok',
    aiMode: hasKey ? 'gemini' : 'demo',
    model: PRIMARY_MODEL,
    timestamp: new Date().toISOString(),
  };
}

export async function handleRecommendCareers({ profile, careers } = {}) {
  const ai = getGeminiClient();
  if (!ai) {
    return buildDemoCareerRecommendations(profile);
  }

  try {
    const careerList = (careers || []).map((c) => ({
      id: c.id,
      title: c.title,
      category: c.category,
      requiredSkills: c.requiredSkills?.map((s) => s.name) || [],
    }));

    const prompt = `You are SkillPilot AI, an expert personal career mentor for students and beginners.
User profile:
- Name: ${profile?.name || 'Student'}
- Education Level: ${profile?.educationLevel || 'Undergraduate'}
- Weekly Learning Hours: ${profile?.weeklyHours || 10}
- Interests: ${(profile?.interests || []).join(', ')}
- Current Skills: ${(profile?.skills || []).map((s) => `${s.name} (level ${s.level}/100)`).join(', ') || 'Beginner'}
- Career Goals: ${profile?.careerGoals || 'Explore high-growth tech careers'}

Available career catalog:
${JSON.stringify(careerList)}

Return ONLY valid JSON with this exact schema:
{
  "summary": "2-3 sentence personalized career guidance summary tailored to the user",
  "recommendations": {
    "<careerId>": {
      "fitScore": number (60-99),
      "rationale": "1-2 concise sentences explaining why this career fits this specific user",
      "firstStep": "1 concrete beginner-friendly action they can do this week"
    }
  }
}`;

    const response = await generateWithModelFallback(ai, (model) => ({
      model,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.5,
      },
    }));

    const parsed = parseJsonSafely(response.text);
    if (!parsed?.recommendations) {
      throw new Error('Malformed JSON from AI');
    }

    return {
      mode: 'gemini',
      summary: parsed.summary,
      recommendations: parsed.recommendations,
    };
  } catch (err) {
    console.warn('[SkillPilot AI] Fallback on /recommend-careers:', err?.message);
    return {
      ...buildDemoCareerRecommendations(profile),
      fallbackReason: 'Switched to built-in AI fallback',
    };
  }
}

export async function handleSkillGap({ career, gaps, profile } = {}) {
  const ai = getGeminiClient();
  if (!ai) {
    return buildDemoSkillGapAnalysis({ career, gaps, profile });
  }

  try {
    const prompt = `You are SkillPilot AI, an expert technical career mentor.
Target Career: ${career?.title}
User Education: ${profile?.educationLevel || 'Undergraduate'}, Availability: ${profile?.weeklyHours || 10} hrs/week.
Top Skill Gaps (current vs required out of 100):
${JSON.stringify((gaps || []).slice(0, 6))}

Return ONLY valid JSON matching this schema:
{
  "headline": "Short motivating headline",
  "overview": "2-3 sentence strategic analysis of how to bridge these gaps effectively",
  "explanations": [
    {
      "skill": "exact skill name from input",
      "priority": "Learn First (Critical)" | "High Priority" | "Accelerate Next",
      "whyImportant": "1-2 sentences explaining why this skill matters in real-world ${career?.title} roles",
      "fastestPath": "1 actionable strategy tailored to ${profile?.weeklyHours || 10} hrs/week"
    }
  ]
}`;

    const response = await generateWithModelFallback(ai, (model) => ({
      model,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.4,
      },
    }));

    const parsed = parseJsonSafely(response.text);
    if (!parsed?.explanations) {
      throw new Error('Malformed JSON from AI');
    }

    return {
      mode: 'gemini',
      ...parsed,
    };
  } catch (err) {
    console.warn('[SkillPilot AI] Fallback on /skill-gap:', err?.message);
    return {
      ...buildDemoSkillGapAnalysis({ career, gaps, profile }),
      fallbackReason: 'Switched to built-in AI fallback',
    };
  }
}

export async function handleRoadmap({ career, gaps, profile } = {}) {
  const ai = getGeminiClient();
  if (!ai) {
    return buildDemoRoadmap({ career, gaps, profile });
  }

  try {
    const weeklyHours = Number(profile?.weeklyHours) || 10;
    const prompt = `You are SkillPilot AI, designing a practical, beginner-friendly 12-week learning roadmap.
Target Career: ${career?.title || 'AI / Machine Learning Engineer'}
Student Profile: ${profile?.educationLevel || 'Undergraduate'}, ${weeklyHours} hours/week available.
Current Skills: ${(profile?.skills || []).map((s) => `${s.name}: ${s.level}/100`).join(', ')}
Priority Skill Gaps: ${(gaps || []).map((g) => `${g.skill} (gap ${g.gap} pts)`).join(', ')}

Return ONLY valid JSON with exactly 12 milestones (weeks 1 to 12, grouped into months 1, 2, 3):
{
  "summary": "2 sentence roadmap overview",
  "milestones": [
    {
      "week": 1,
      "month": 1,
      "phase": "Month 1: Core Foundations",
      "title": "Concise milestone title",
      "focusSkill": "Primary skill name",
      "estimatedHours": ${weeklyHours},
      "topics": ["topic 1", "topic 2", "topic 3"],
      "resources": [
        { "title": "Resource name", "type": "Docs" | "Course" | "Video" | "Guide" | "Practice", "url": "https://..." }
      ],
      "exercises": ["exercise 1", "exercise 2"],
      "miniProject": "Concrete deliverable for this week",
      "status": "pending"
    }
  ]
}`;

    const response = await generateWithModelFallback(ai, (model) => ({
      model,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.5,
      },
    }));

    const parsed = parseJsonSafely(response.text);
    if (!Array.isArray(parsed?.milestones) || parsed.milestones.length < 4) {
      throw new Error('Incomplete milestones from AI');
    }

    return {
      mode: 'gemini',
      careerId: career?.id,
      careerTitle: career?.title,
      totalWeeks: parsed.milestones.length,
      weeklyHours,
      generatedAt: new Date().toISOString(),
      summary: parsed.summary,
      milestones: parsed.milestones.map((m, i) => ({
        ...m,
        week: m.week || i + 1,
        month: m.month || Math.ceil((i + 1) / 4),
        status: 'pending',
      })),
    };
  } catch (err) {
    console.warn('[SkillPilot AI] Fallback on /roadmap:', err?.message);
    return {
      ...buildDemoRoadmap({ career, gaps, profile }),
      fallbackReason: 'Switched to built-in AI fallback',
    };
  }
}

export async function handleProjects({ career, level, gaps, profile } = {}) {
  const ai = getGeminiClient();
  if (!ai) {
    return buildDemoProjects({ career, level, gaps });
  }

  try {
    const prompt = `You are SkillPilot AI recommending practical portfolio projects.
Target Career: ${career?.title}
Preferred Difficulty: ${level || 'Beginner & Intermediate'}
Student Weekly Hours: ${profile?.weeklyHours || 10}
Top Skill Gaps: ${(gaps || []).slice(0, 4).map((g) => g.skill).join(', ')}

Return ONLY valid JSON with 2 practical, resume-worthy projects:
{
  "projects": [
    {
      "id": "unique-slug",
      "title": "Project title",
      "difficulty": "Beginner" | "Intermediate" | "Advanced",
      "estimatedDuration": "e.g. 2 Weeks (15 hrs)",
      "requiredSkills": ["skill 1", "skill 2", "skill 3"],
      "expectedOutcome": "Concrete portfolio outcome",
      "connectedWeek": number (1-12),
      "description": "2 sentence practical scope",
      "status": "not_started"
    }
  ]
}`;

    const response = await generateWithModelFallback(ai, (model) => ({
      model,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.6,
      },
    }));

    const parsed = parseJsonSafely(response.text);
    if (!Array.isArray(parsed?.projects)) {
      throw new Error('Malformed JSON from AI');
    }

    return {
      mode: 'gemini',
      projects: parsed.projects.map((p, idx) => ({
        ...p,
        id: `${p.id || 'ai-proj'}-${Date.now()}-${idx}`,
        status: 'not_started',
      })),
    };
  } catch (err) {
    console.warn('[SkillPilot AI] Fallback on /projects:', err?.message);
    return {
      ...buildDemoProjects({ career, level, gaps }),
      fallbackReason: 'Switched to built-in AI fallback',
    };
  }
}

export async function handleMentor({ message, history, context } = {}) {
  const ai = getGeminiClient();
  if (!ai) {
    return buildDemoMentorReply({ message, context });
  }

  try {
    const systemInstruction = buildMentorSystemInstruction(context);
    const contents = buildMentorContents(history, message);

    const response = await generateWithModelFallback(ai, (model) => ({
      model,
      contents,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    }));

    return {
      mode: 'gemini',
      reply: response.text || 'I could not generate a response right now. Please try again.',
    };
  } catch (err) {
    console.warn('[SkillPilot AI] Fallback on /mentor:', err?.message);
    return {
      ...buildDemoMentorReply({ message, context }),
      fallbackReason: 'Switched to built-in AI fallback',
    };
  }
}

export async function handleMentorStream({ message, history, context } = {}, onChunk) {
  const ai = getGeminiClient();
  if (!ai) {
    const fallback = buildDemoMentorReply({ message, context });
    const words = fallback.reply.split(/(\s+)/);
    for (let i = 0; i < words.length; i += 3) {
      const piece = words.slice(i, i + 3).join('');
      if (piece) onChunk(piece);
    }
    return { mode: 'demo', reply: fallback.reply };
  }

  const systemInstruction = buildMentorSystemInstruction(context);
  const contents = buildMentorContents(history, message);

  for (const model of FALLBACK_MODELS) {
    let emittedAny = false;
    let fullText = '';
    try {
      const stream = await ai.models.generateContentStream({
        model,
        contents,
        config: {
          systemInstruction,
          temperature: 0.7,
        },
      });

      for await (const chunk of stream) {
        const text = chunk?.text;
        if (text) {
          emittedAny = true;
          fullText += text;
          onChunk(text);
        }
      }

      if (emittedAny) {
        return { mode: 'gemini', reply: fullText };
      }
    } catch (err) {
      console.warn(`[SkillPilot AI] Stream attempt failed for ${model}:`, err?.message);
      if (emittedAny) {
        return { mode: 'gemini', reply: fullText };
      }
    }
  }

  // Only reached if all live models failed before emitting any chunk
  const fallback = buildDemoMentorReply({ message, context });
  onChunk(fallback.reply);
  return { mode: 'demo', reply: fallback.reply };
}
