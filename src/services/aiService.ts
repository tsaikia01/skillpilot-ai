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

export async function sendMentorQuestion(params: {
  message: string;
  history: MentorMessage[];
  context: {
    profile: UserProfile;
    targetCareer: CareerPath;
    topGaps: SkillGapItem[];
    completedMilestones: number;
    totalMilestones: number;
    lastAssessmentScore: number | null;
  };
}): Promise<{
  mode: 'gemini' | 'demo';
  reply: string;
  fallbackReason?: string;
}> {
  return postJson('/api/ai/mentor', params);
}
