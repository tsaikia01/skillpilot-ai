export type NavSection =
  | 'dashboard'
  | 'careers'
  | 'assessment'
  | 'skill-gap'
  | 'roadmap'
  | 'projects'
  | 'mentor'
  | 'settings';

export type CareerCategory =
  | 'AI/ML'
  | 'Software Development'
  | 'Design'
  | 'Business'
  | 'Data Science'
  | 'Robotics'
  | 'Cybersecurity';

export type ProficiencyTier = 'Beginner' | 'Intermediate' | 'Advanced';

export type EducationLevel =
  | 'High School'
  | 'Undergraduate'
  | 'Graduate'
  | 'Bootcamp / Self-Taught'
  | 'Career Switcher';

export interface UserSkill {
  name: string;
  level: number; // 0-100
  source: 'onboarding' | 'assessment' | 'roadmap';
}

export interface UserProfile {
  userId?: string;
  name: string;
  email: string;
  educationLevel: EducationLevel;
  weeklyHours: number;
  interests: string[];
  careerGoals: string;
  skills: UserSkill[];
  onboardingCompleted: boolean;
}

export interface CareerRequiredSkill {
  name: string;
  requiredLevel: number; // 0-100
  category: 'Core' | 'Technical' | 'Applied' | 'Workflow';
}

export interface CareerPath {
  id: string;
  title: string;
  category: CareerCategory;
  tagline: string;
  description: string;
  salaryRange: string;
  demandGrowth: string;
  requiredSkills: CareerRequiredSkill[];
  opportunities: string[];
  startingPoints: string[];
}

export interface AiCareerRecommendation {
  fitScore: number;
  rationale: string;
  firstStep: string;
}

export interface AssessmentQuestion {
  id: string;
  track: CareerCategory;
  skill: string;
  difficulty: ProficiencyTier;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface SkillAssessmentBreakdown {
  skill: string;
  correct: number;
  total: number;
  score: number; // 0-100
  tier: ProficiencyTier;
}

export interface AssessmentResult {
  id: string;
  track: CareerCategory;
  completedAt: string;
  overallScore: number;
  overallTier: ProficiencyTier;
  correctCount: number;
  totalCount: number;
  breakdown: SkillAssessmentBreakdown[];
}

export interface SkillGapItem {
  skill: string;
  current: number;
  required: number;
  gap: number;
  tier: ProficiencyTier;
  priority: 'Critical First' | 'High Priority' | 'On Track';
}

export interface AiSkillGapExplanation {
  skill: string;
  priority: string;
  whyImportant: string;
  fastestPath: string;
}

export interface RoadmapResource {
  title: string;
  type: 'Docs' | 'Course' | 'Video' | 'Guide' | 'Practice' | 'Lab';
  url: string;
}

export interface RoadmapMilestone {
  week: number;
  month: number;
  phase: string;
  title: string;
  focusSkill: string;
  estimatedHours: number;
  topics: string[];
  resources: RoadmapResource[];
  exercises: string[];
  miniProject: string;
  status: 'pending' | 'in_progress' | 'completed';
}

export interface LearningRoadmap {
  careerId: string;
  careerTitle: string;
  totalWeeks: number;
  weeklyHours: number;
  generatedAt: string;
  summary: string;
  mode: 'gemini' | 'demo';
  milestones: RoadmapMilestone[];
}

export interface ProjectRecommendation {
  id: string;
  title: string;
  difficulty: ProficiencyTier;
  careerId: string;
  estimatedDuration: string;
  requiredSkills: string[];
  expectedOutcome: string;
  connectedWeek: number;
  description: string;
  status: 'not_started' | 'in_progress' | 'completed';
}

export interface MentorMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  mode?: 'gemini' | 'demo';
}

export interface ToastNotification {
  id: string;
  type: 'success' | 'info' | 'error';
  title: string;
  message?: string;
}

export interface AppState {
  showLanding: boolean;
  activeNav: NavSection;
  profile: UserProfile;
  targetCareerId: string;
  careerAiSummary: string;
  careerAiRecommendations: Record<string, AiCareerRecommendation>;
  assessmentHistory: AssessmentResult[];
  gapAiInsight: {
    headline: string;
    overview: string;
    explanations: AiSkillGapExplanation[];
    mode: 'gemini' | 'demo';
  } | null;
  roadmap: LearningRoadmap | null;
  projects: ProjectRecommendation[];
  mentorMessages: MentorMessage[];
}
