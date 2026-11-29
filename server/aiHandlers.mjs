import { GoogleGenAI } from '@google/genai';
import {
  buildDemoCareerRecommendations,
  buildDemoMentorReply,
  buildDemoProjects,
  buildDemoRoadmap,
  buildDemoSkillGapAnalysis,
} from './demoAi.mjs';

const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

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

export function getHealthPayload() {
  const hasKey = Boolean(process.env.GEMINI_API_KEY?.trim());
  return {
    status: 'ok',
    aiMode: hasKey ? 'gemini' : 'demo',
    model: GEMINI_MODEL,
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

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.5,
      },
    });

    const parsed = parseJsonSafely(response.text);
    if (!parsed?.recommendations) {
      throw new Error('Malformed JSON from Gemini');
    }

    return {
      mode: 'gemini',
      summary: parsed.summary,
      recommendations: parsed.recommendations,
    };
  } catch (err) {
    console.warn('[SkillPilot AI] Gemini fallback on /recommend-careers:', err?.message);
    return {
      ...buildDemoCareerRecommendations(profile),
      fallbackReason: 'Gemini API error — switched to built-in AI fallback',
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

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.4,
      },
    });

    const parsed = parseJsonSafely(response.text);
    if (!parsed?.explanations) {
      throw new Error('Malformed JSON from Gemini');
    }

    return {
      mode: 'gemini',
      ...parsed,
    };
  } catch (err) {
    console.warn('[SkillPilot AI] Gemini fallback on /skill-gap:', err?.message);
    return {
      ...buildDemoSkillGapAnalysis({ career, gaps, profile }),
      fallbackReason: 'Gemini API error — switched to built-in AI fallback',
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

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.5,
      },
    });

    const parsed = parseJsonSafely(response.text);
    if (!Array.isArray(parsed?.milestones) || parsed.milestones.length < 4) {
      throw new Error('Incomplete milestones from Gemini');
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
        status: m.status || 'pending',
      })),
    };
  } catch (err) {
    console.warn('[SkillPilot AI] Gemini fallback on /roadmap:', err?.message);
    return {
      ...buildDemoRoadmap({ career, gaps, profile }),
      fallbackReason: 'Gemini API error — switched to built-in AI fallback',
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

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.6,
      },
    });

    const parsed = parseJsonSafely(response.text);
    if (!Array.isArray(parsed?.projects)) {
      throw new Error('Malformed JSON from Gemini');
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
    console.warn('[SkillPilot AI] Gemini fallback on /projects:', err?.message);
    return {
      ...buildDemoProjects({ career, level, gaps }),
      fallbackReason: 'Gemini API error — switched to built-in AI fallback',
    };
  }
}

export async function handleMentor({ message, history, context } = {}) {
  const ai = getGeminiClient();
  if (!ai) {
    return buildDemoMentorReply({ message, context });
  }

  try {
    const recentHistory = (history || [])
      .slice(-6)
      .map((m) => `${m.role === 'user' ? 'Student' : 'Mentor'}: ${m.content}`)
      .join('\n');

    const prompt = `You are SkillPilot AI, an encouraging, practical personal AI career mentor for students and beginners.
Student Context:
- Name: ${context?.profile?.name || 'Student'}
- Education: ${context?.profile?.educationLevel || 'Undergraduate'}
- Weekly Availability: ${context?.profile?.weeklyHours || 10} hrs/week
- Target Career: ${context?.targetCareer?.title || 'AI / Machine Learning Engineer'}
- Roadmap Progress: ${context?.completedMilestones || 0}/${context?.totalMilestones || 12} weeks completed
- Top Skill Gaps: ${(context?.topGaps || []).map((g) => `${g.skill} (${g.current}/${g.required})`).join(', ')}
- Recent Assessment Score: ${context?.lastAssessmentScore != null ? `${context.lastAssessmentScore}%` : 'Not taken yet'}

Recent conversation:
${recentHistory}

Student's new message:
${message}

Respond directly, concisely, and practically using clean markdown bullets where helpful. Give concrete next actions tailored to their profile.`;

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        temperature: 0.65,
      },
    });

    return {
      mode: 'gemini',
      reply: response.text || 'I could not generate a response right now. Please try again.',
    };
  } catch (err) {
    console.warn('[SkillPilot AI] Gemini fallback on /mentor:', err?.message);
    return {
      ...buildDemoMentorReply({ message, context }),
      fallbackReason: 'Gemini API error — switched to built-in AI fallback',
    };
  }
}
