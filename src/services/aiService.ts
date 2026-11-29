import {
  AiCareerRecommendation,
  AiSkillGapExplanation,
  CareerPath,
  LearningRoadmap,
  MentorMessage,
  ProjectRecommendation,
  SkillGapItem,
  UserProfile,
} from '../types';

export interface AiHealthStatus {
  status: string;
  aiMode: 'gemini' | 'demo';
  model: string;
}

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const text = await response.text().catch(() => '');
    throw new Error(text || `Request failed with status ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export async function fetchAiHealth(): Promise<AiHealthStatus> {
  try {
    const res = await fetch('/api/health');
    if (!res.ok) throw new Error('Health endpoint unavailable');
    return (await res.json()) as AiHealthStatus;
  } catch {
    return { status: 'offline', aiMode: 'demo', model: 'demo-fallback' };
  }
}

export async function generateCareerRecommendations(
  profile: UserProfile,
  careers: CareerPath[]
): Promise<{
  mode: 'gemini' | 'demo';
  summary: string;
  recommendations: Record<string, AiCareerRecommendation>;
  fallbackReason?: string;
}> {
  return postJson('/api/ai/recommend-careers', { profile, careers });
}

export async function generateSkillGapInsight(params: {
  career: CareerPath;
  gaps: SkillGapItem[];
  profile: UserProfile;
}): Promise<{
  mode: 'gemini' | 'demo';
  headline: string;
  overview: string;
  explanations: AiSkillGapExplanation[];
  fallbackReason?: string;
}> {
  return postJson('/api/ai/skill-gap', params);
}

export async function generatePersonalizedRoadmap(params: {
  career: CareerPath;
  gaps: SkillGapItem[];
  profile: UserProfile;
}): Promise<LearningRoadmap & { fallbackReason?: string }> {
  return postJson('/api/ai/roadmap', params);
}

export async function generateProjectIdeas(params: {
  career: CareerPath;
  level: string;
  gaps: SkillGapItem[];
  profile: UserProfile;
}): Promise<{
  mode: 'gemini' | 'demo';
  projects: Omit<ProjectRecommendation, 'careerId'>[];
  fallbackReason?: string;
}> {
  return postJson('/api/ai/projects', params);
}

export interface MentorContextPayload {
  profile: UserProfile;
  targetCareer: CareerPath;
  topGaps: SkillGapItem[];
  completedMilestones: number;
  totalMilestones: number;
  lastAssessmentScore: number | null;
  activeMilestone?: {
    week: number;
    title: string;
    focusSkill: string;
  } | null;
}

export async function sendMentorQuestion(params: {
  message: string;
  history: MentorMessage[];
  context: MentorContextPayload;
}): Promise<{
  mode: 'gemini' | 'demo';
  reply: string;
  fallbackReason?: string;
}> {
  return postJson('/api/ai/mentor', params);
}

export async function streamMentorQuestion(params: {
  message: string;
  history: MentorMessage[];
  context: MentorContextPayload;
  onChunk: (chunkText: string) => void;
}): Promise<{ mode: 'gemini' | 'demo'; fullReply: string }> {
  const response = await fetch('/api/ai/mentor-stream', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: params.message,
      history: params.history,
      context: params.context,
    }),
  });

  if (!response.ok || !response.body) {
    const fallback = await sendMentorQuestion({
      message: params.message,
      history: params.history,
      context: params.context,
    });
    params.onChunk(fallback.reply);
    return { mode: fallback.mode, fullReply: fallback.reply };
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let fullReply = '';
  let finalMode: 'gemini' | 'demo' = 'gemini';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const events = buffer.split('\n\n');
    buffer = events.pop() || '';

    for (const evt of events) {
      const line = evt
        .split('\n')
        .find((l) => l.startsWith('data: '));
      if (!line) continue;
      const jsonStr = line.slice(6).trim();
      if (!jsonStr) continue;

      try {
        const parsed = JSON.parse(jsonStr) as {
          chunk?: string;
          done?: boolean;
          mode?: 'gemini' | 'demo';
          error?: string;
        };
        if (parsed.error) {
          throw new Error(parsed.error);
        }
        if (parsed.chunk) {
          fullReply += parsed.chunk;
          params.onChunk(parsed.chunk);
        }
        if (parsed.mode) {
          finalMode = parsed.mode;
        }
      } catch (e) {
        if ((e as Error).message === 'Streaming failed') {
          throw e;
        }
      }
    }
  }

  return { mode: finalMode, fullReply };
}
