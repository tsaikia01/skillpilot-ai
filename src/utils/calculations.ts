import {
  CareerPath,
  LearningRoadmap,
  ProficiencyTier,
  SkillGapItem,
  UserProfile,
} from '../types';

export function getProficiencyTier(score: number): ProficiencyTier {
  if (score >= 75) return 'Advanced';
  if (score >= 45) return 'Intermediate';
  return 'Beginner';
}

export function getTierColorClasses(tier: ProficiencyTier): string {
  switch (tier) {
    case 'Advanced':
      return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
    case 'Intermediate':
      return 'bg-amber-500/15 text-amber-300 border-amber-500/30';
    default:
      return 'bg-sky-500/15 text-sky-300 border-sky-500/30';
  }
}

export function computeCareerMatchScore(career: CareerPath, profile: UserProfile): number {
  const interestMatch = profile.interests.some((interest) => {
    const lower = interest.toLowerCase();
    const cat = career.category.toLowerCase();
    if (cat === 'ai/ml' && lower.includes('ai')) return true;
    if (cat === 'software development' && lower.includes('software')) return true;
    if (cat === 'design' && lower.includes('design')) return true;
    if (cat === 'business' && (lower.includes('business') || lower.includes('product'))) return true;
    if (cat === 'data science' && lower.includes('data')) return true;
    if (cat === 'robotics' && lower.includes('robotics')) return true;
    if (cat === 'cybersecurity' && lower.includes('cyber')) return true;
    return false;
  });

  const skillMap = new Map(profile.skills.map((s) => [s.name.toLowerCase(), s.level]));
  let skillCoverage = 0;

  for (const req of career.requiredSkills) {
    const userLevel = skillMap.get(req.name.toLowerCase()) || 0;
    skillCoverage += Math.min(1, userLevel / req.requiredLevel);
  }

  const avgSkillRatio = career.requiredSkills.length > 0 ? skillCoverage / career.requiredSkills.length : 0.3;
  const baseScore = interestMatch ? 72 : 52;
  const computed = Math.round(Math.min(98, baseScore + avgSkillRatio * 26));
  return computed;
}

export function calculateSkillGaps(career: CareerPath, profile: UserProfile): SkillGapItem[] {
  const skillMap = new Map(profile.skills.map((s) => [s.name.toLowerCase(), s.level]));

  return career.requiredSkills
    .map((req) => {
      const current = skillMap.get(req.name.toLowerCase()) ?? 0;
      const gap = Math.max(0, req.requiredLevel - current);
      const tier = getProficiencyTier(current);

      let priority: SkillGapItem['priority'] = 'On Track';
      if (gap >= 30) priority = 'Critical First';
      else if (gap >= 12) priority = 'High Priority';

      return {
        skill: req.name,
        current,
        required: req.requiredLevel,
        gap,
        tier,
        priority,
      };
    })
    .sort((a, b) => b.gap - a.gap);
}

export function calculateReadinessScore(gaps: SkillGapItem[]): number {
  if (gaps.length === 0) return 0;
  const totalRatio = gaps.reduce((acc, g) => acc + Math.min(1, g.current / Math.max(1, g.required)), 0);
  return Math.round((totalRatio / gaps.length) * 100);
}

export function calculateRoadmapProgress(roadmap: LearningRoadmap | null) {
  if (!roadmap || roadmap.milestones.length === 0) {
    return {
      completed: 0,
      inProgress: 0,
      pending: 0,
      total: 0,
      percentage: 0,
    };
  }

  const completed = roadmap.milestones.filter((m) => m.status === 'completed').length;
  const inProgress = roadmap.milestones.filter((m) => m.status === 'in_progress').length;
  const total = roadmap.milestones.length;
  const pending = total - completed - inProgress;
  const percentage = Math.round((completed / total) * 100);

  return { completed, inProgress, pending, total, percentage };
}
