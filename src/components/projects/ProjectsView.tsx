import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  FolderKanban,
  Loader2,
  Map as MapIcon,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { generateProjectIdeas } from '../../services/aiService';
import { ProficiencyTier, ProjectRecommendation } from '../../types';
import { calculateSkillGaps, getTierColorClasses } from '../../utils/calculations';

const DIFFICULTIES: ('All' | ProficiencyTier)[] = ['All', 'Beginner', 'Intermediate', 'Advanced'];

export const ProjectsView: React.FC = () => {
  const {
    state,
    targetCareer,
    addProjects,
    updateProjectStatus,
    setActiveNav,
    notify,
  } = useApp();

  const [difficultyFilter, setDifficultyFilter] = useState<'All' | ProficiencyTier>('All');
  const [careerOnly, setCareerOnly] = useState(false);
  const [loadingAi, setLoadingAi] = useState(false);

  const gaps = useMemo(
    () => calculateSkillGaps(targetCareer, state.profile),
    [targetCareer, state.profile]
  );

  const userSkillMap = useMemo(
    () => new Map(state.profile.skills.map((s) => [s.name.toLowerCase(), s.level])),
    [state.profile.skills]
  );

  const filteredProjects = useMemo(() => {
    return state.projects.filter((p) => {
      const diffOk = difficultyFilter === 'All' || p.difficulty === difficultyFilter;
      const careerOk = !careerOnly || p.careerId === targetCareer.id;
      return diffOk && careerOk;
    });
  }, [state.projects, difficultyFilter, careerOnly, targetCareer.id]);

  const handleGenerateAiProjects = async () => {
    setLoadingAi(true);
    try {
      const level = difficultyFilter === 'All' ? 'Beginner & Intermediate' : difficultyFilter;
      const res = await generateProjectIdeas({
        career: targetCareer,
        level,
        gaps,
        profile: state.profile,
      });

      const mapped: ProjectRecommendation[] = res.projects.map((p) => ({
        ...p,
        careerId: targetCareer.id,
      }));
      addProjects(mapped);
      if (res.fallbackReason) {
        notify('info', 'Demo AI Mode active', res.fallbackReason);
      }
    } catch (err) {
      notify('error', 'Failed to generate projects', (err as Error).message);
    } finally {
      setLoadingAi(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="glass-card flex flex-col justify-between gap-4 p-6 lg:flex-row lg:items-center">
        <div>
          <h2 className="text-lg font-bold text-white">Hands-On Project Recommendations</h2>
          <p className="mt-1 text-sm text-slate-400">
            Practical portfolio projects matched to your skill level and directly linked to your
            learning roadmap milestones.
          </p>
        </div>

        <button onClick={handleGenerateAiProjects} disabled={loadingAi} className="btn-primary shrink-0">
          {loadingAi ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Tailoring Projects...
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              AI Tailor New Projects
            </>
          )}
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {DIFFICULTIES.map((lvl) => (
            <button
              key={lvl}
              onClick={() => setDifficultyFilter(lvl)}
              className={`rounded-xl border px-3.5 py-1.5 text-xs font-medium transition ${
                difficultyFilter === lvl
                  ? 'border-ember-500 bg-ember-500/20 text-white'
                  : 'border-white/10 bg-navy-900 text-slate-300 hover:border-white/20'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-300">
          <input
            type="checkbox"
            checked={careerOnly}
            onChange={(e) => setCareerOnly(e.target.checked)}
            className="h-4 w-4 rounded border-white/20 bg-navy-900 accent-ember-500"
          />
          Show only {targetCareer.title} projects
        </label>
      </div>

      {/* Project Grid */}
      {filteredProjects.length === 0 ? (
        <div className="glass-card p-10 text-center">
          <FolderKanban className="mx-auto h-10 w-10 text-slate-500" />
          <p className="mt-3 text-base font-semibold text-white">No projects in this filter yet</p>
          <p className="mt-1 text-sm text-slate-400">
            Generate custom AI projects for {targetCareer.title} or broaden your filter.
          </p>
          <button onClick={handleGenerateAiProjects} className="btn-primary mt-4 text-xs">
            <Sparkles className="h-3.5 w-3.5" />
            Generate AI Projects
          </button>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filteredProjects.map((project) => (
            <div key={project.id} className="glass-card-hover flex flex-col justify-between p-5">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${getTierColorClasses(
                      project.difficulty
                    )}`}
                  >
                    {project.difficulty}
                  </span>

                  <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                    <Clock className="h-3.5 w-3.5" />
                    {project.estimatedDuration}
                  </span>
                </div>

                <h3 className="mt-3 text-base font-bold text-white">{project.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                  {project.description}
                </p>

                <div className="mt-4">
                  <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Required Skills
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {project.requiredSkills.map((sk) => {
                      const hasSkill = (userSkillMap.get(sk.toLowerCase()) ?? 0) >= 45;
                      return (
                        <span
                          key={sk}
                          className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] ${
                            hasSkill
                              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                              : 'border-white/10 bg-navy-900 text-slate-300'
                          }`}
                        >
                          {hasSkill && <CheckCircle2 className="h-3 w-3" />}
                          {sk}
                        </span>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-4 rounded-xl border border-white/[0.06] bg-navy-900/70 p-3 text-xs">
                  <p className="font-semibold text-sky-300">Expected Outcome</p>
                  <p className="mt-1 text-slate-300">{project.expectedOutcome}</p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-4">
                <button
                  onClick={() => setActiveNav('roadmap')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-ember-400 hover:text-ember-300"
                >
                  <MapIcon className="h-3.5 w-3.5" />
                  Connected to Week {project.connectedWeek}
                  <ArrowRight className="h-3 w-3" />
                </button>

                <select
                  value={project.status}
                  onChange={(e) =>
                    updateProjectStatus(
                      project.id,
                      e.target.value as ProjectRecommendation['status']
                    )
                  }
                  className="rounded-lg border border-white/10 bg-navy-900 px-2.5 py-1 text-xs font-medium text-slate-200 focus:border-ember-500 focus:outline-none"
                >
                  <option value="not_started">Not Started</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
