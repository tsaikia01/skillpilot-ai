import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Clock,
  ExternalLink,
  Hammer,
  Layers,
  Loader2,
  Map as MapIcon,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { generatePersonalizedRoadmap } from '../../services/aiService';
import { RoadmapMilestone } from '../../types';
import { calculateRoadmapProgress, calculateSkillGaps } from '../../utils/calculations';

export const RoadmapView: React.FC = () => {
  const {
    state,
    targetCareer,
    setRoadmap,
    toggleMilestoneStatus,
    setActiveNav,
    notify,
  } = useApp();

  const [generating, setGenerating] = useState(false);
  const [viewMode, setViewMode] = useState<'weekly' | 'monthly'>('weekly');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [expandedWeek, setExpandedWeek] = useState<number | null>(1);

  const gaps = useMemo(
    () => calculateSkillGaps(targetCareer, state.profile),
    [targetCareer, state.profile]
  );

  const progress = useMemo(() => calculateRoadmapProgress(state.roadmap), [state.roadmap]);

  const handleGenerateRoadmap = async () => {
    setGenerating(true);
    try {
      const result = await generatePersonalizedRoadmap({
        career: targetCareer,
        gaps,
        profile: state.profile,
      });
      setRoadmap(result);
      setExpandedWeek(1);
      if (result.fallbackReason) {
        notify('info', 'Demo AI Mode active', result.fallbackReason);
      }
    } catch (err) {
      notify('error', 'Could not generate roadmap', (err as Error).message);
    } finally {
      setGenerating(false);
    }
  };

  const filteredMilestones = useMemo(() => {
    if (!state.roadmap) return [];
    return state.roadmap.milestones.filter((m) => {
      if (statusFilter === 'completed') return m.status === 'completed';
      if (statusFilter === 'pending') return m.status !== 'completed';
      return true;
    });
  }, [state.roadmap, statusFilter]);

  const monthlyGroups = useMemo(() => {
    const groups = new Map<number, { phase: string; milestones: RoadmapMilestone[] }>();
    for (const m of filteredMilestones) {
      const existing = groups.get(m.month);
      if (existing) {
        existing.milestones.push(m);
      } else {
        groups.set(m.month, { phase: m.phase, milestones: [m] });
      }
    }
    return Array.from(groups.entries()).sort((a, b) => a[0] - b[0]);
  }, [filteredMilestones]);

  const renderMilestoneCard = (m: RoadmapMilestone) => {
    const isCompleted = m.status === 'completed';
    const isExpanded = expandedWeek === m.week;

    return (
      <div
        key={m.week}
        className={`rounded-2xl border transition-all ${
          isCompleted
            ? 'border-emerald-500/30 bg-emerald-950/15'
            : 'border-white/[0.08] bg-navy-850/90 hover:border-white/20'
        }`}
      >
        <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="flex items-start gap-3.5">
            <button
              onClick={() => toggleMilestoneStatus(m.week)}
              className="mt-0.5 shrink-0 transition hover:scale-110"
              title={isCompleted ? 'Mark as pending' : 'Mark milestone completed'}
              aria-label={`Toggle week ${m.week} completion`}
            >
              {isCompleted ? (
                <CheckCircle2 className="h-6 w-6 text-emerald-400" />
              ) : (
                <Circle className="h-6 w-6 text-slate-400 hover:text-ember-400" />
              )}
            </button>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-ember-500/20 px-2 py-0.5 font-mono text-xs font-bold text-ember-300">
                  Week {m.week}
                </span>
                <span className="rounded-md border border-white/10 bg-navy-900 px-2 py-0.5 text-[11px] font-medium text-sky-300">
                  {m.focusSkill}
                </span>
                <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                  <Clock className="h-3 w-3" /> {m.estimatedHours} hrs
                </span>
              </div>

              <h4
                className={`mt-1.5 text-base font-bold ${
                  isCompleted ? 'text-emerald-200 line-through decoration-emerald-500/50' : 'text-white'
                }`}
              >
                {m.title}
              </h4>
              <p className="mt-1 text-xs text-slate-400">
                <strong className="text-slate-300">Mini-Project:</strong> {m.miniProject}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-center">
            <button
              onClick={() => toggleMilestoneStatus(m.week)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                isCompleted
                  ? 'border border-emerald-500/35 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                  : 'border border-ember-500/35 bg-ember-500/15 text-ember-300 hover:bg-ember-500/25'
              }`}
            >
              {isCompleted ? 'Completed ✓' : 'Mark Complete'}
            </button>

            <button
              onClick={() => setExpandedWeek(isExpanded ? null : m.week)}
              className="rounded-xl border border-white/10 bg-navy-900 p-2 text-slate-300 hover:text-white"
              aria-label="Toggle milestone details"
            >
              {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {isExpanded && (
          <div className="grid gap-4 border-t border-white/[0.06] bg-navy-900/50 p-5 md:grid-cols-3">
            {/* Learning Topics */}
            <div>
              <h5 className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-400">
                <BookOpen className="h-3.5 w-3.5 text-ember-400" />
                Learning Topics
              </h5>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {m.topics.map((topic) => (
                  <li key={topic} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-ember-400" />
                    <span>{topic}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Practical Exercises */}
            <div>
              <h5 className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-400">
                <Wrench className="h-3.5 w-3.5 text-sky-400" />
                Practical Exercises
              </h5>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {m.exercises.map((ex) => (
                  <li key={ex} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-400" />
                    <span>{ex}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-3 rounded-xl border border-ember-500/25 bg-ember-500/10 p-2.5 text-xs">
                <p className="flex items-center gap-1.5 font-semibold text-ember-300">
                  <Hammer className="h-3.5 w-3.5" /> Mini-Project Deliverable
                </p>
                <p className="mt-1 text-slate-200">{m.miniProject}</p>
              </div>
            </div>

            {/* Recommended Resources */}
            <div>
              <h5 className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-400">
                <Layers className="h-3.5 w-3.5 text-emerald-400" />
                Recommended Resources
              </h5>
              <div className="space-y-2">
                {m.resources.map((res) => (
                  <a
                    key={res.title}
                    href={res.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-navy-850 px-3 py-2 text-xs text-slate-200 transition hover:border-ember-500/40 hover:text-white"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium">{res.title}</p>
                      <span className="text-[10px] uppercase tracking-wider text-slate-400">
                        {res.type}
                      </span>
                    </div>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header & Generator Controls */}
      <div className="glass-card p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-ember-400">
              <Sparkles className="h-3.5 w-3.5" />
              Personalized AI Learning Roadmap
            </div>
            <h2 className="mt-1 text-xl font-bold text-white">
              12-Week Path to {targetCareer.title}
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Tailored to your {state.profile.weeklyHours} hrs/week availability and top gaps (
              {gaps
                .slice(0, 3)
                .map((g) => g.skill)
                .join(', ')}
              ).
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button onClick={handleGenerateRoadmap} disabled={generating} className="btn-primary">
              {generating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Generating 12-Week Plan...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  {state.roadmap ? 'Regenerate AI Roadmap' : 'Generate AI Roadmap'}
                </>
              )}
            </button>
            <button onClick={() => setActiveNav('projects')} className="btn-secondary">
              Linked Projects →
            </button>
          </div>
        </div>

        {state.roadmap && (
          <div className="mt-5 border-t border-white/[0.07] pt-5">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div className="flex-1">
                <div className="mb-1.5 flex justify-between text-xs">
                  <span className="font-medium text-slate-300">
                    Overall Completion ({progress.completed} of {progress.total} weeks)
                  </span>
                  <span className="font-mono font-bold text-ember-400">{progress.percentage}%</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-navy-950">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-ember-500 to-emerald-400 transition-all duration-500"
                    style={{ width: `${progress.percentage}%` }}
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex rounded-xl border border-white/10 bg-navy-900 p-1 text-xs">
                  <button
                    onClick={() => setViewMode('weekly')}
                    className={`rounded-lg px-3 py-1 font-medium transition ${
                      viewMode === 'weekly' ? 'bg-ember-500 text-white' : 'text-slate-400'
                    }`}
                  >
                    Weekly
                  </button>
                  <button
                    onClick={() => setViewMode('monthly')}
                    className={`rounded-lg px-3 py-1 font-medium transition ${
                      viewMode === 'monthly' ? 'bg-ember-500 text-white' : 'text-slate-400'
                    }`}
                  >
                    Monthly Phases
                  </button>
                </div>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as 'all' | 'pending' | 'completed')}
                  className="input-field w-auto py-1.5 text-xs"
                >
                  <option value="all">All Weeks</option>
                  <option value="pending">Pending Only</option>
                  <option value="completed">Completed Only</option>
                </select>
              </div>
            </div>

            {state.roadmap.summary && (
              <p className="mt-3 rounded-xl border border-white/[0.06] bg-navy-900/60 p-3 text-xs leading-relaxed text-slate-300">
                {state.roadmap.summary}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Empty State or Milestones List */}
      {!state.roadmap ? (
        <div className="glass-card p-12 text-center">
          <MapIcon className="mx-auto h-12 w-12 text-ember-400" />
          <h3 className="mt-4 text-lg font-bold text-white">
            Your Personalized 12-Week Roadmap Awaits
          </h3>
          <p className="mx-auto mt-2 max-w-lg text-sm text-slate-400">
            SkillPilot AI analyzes your current skills, target career ({targetCareer.title}), and{' '}
            {state.profile.weeklyHours} hrs/week availability to create actionable weekly milestones
            with resources and mini-projects.
          </p>
          <button onClick={handleGenerateRoadmap} disabled={generating} className="btn-primary mt-6">
            <Sparkles className="h-4 w-4" />
            Generate My 12-Week Roadmap
          </button>
        </div>
      ) : viewMode === 'weekly' ? (
        <div className="space-y-3">{filteredMilestones.map(renderMilestoneCard)}</div>
      ) : (
        <div className="space-y-6">
          {monthlyGroups.map(([month, group]) => (
            <div key={month} className="space-y-3">
              <div className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-navy-900/90 px-4 py-3">
                <div>
                  <span className="font-mono text-xs font-bold uppercase text-ember-400">
                    Month {month}
                  </span>
                  <h3 className="text-base font-bold text-white">{group.phase}</h3>
                </div>
                <span className="font-mono text-xs text-slate-400">
                  {group.milestones.filter((m) => m.status === 'completed').length}/
                  {group.milestones.length} done
                </span>
              </div>
              <div className="space-y-3">{group.milestones.map(renderMilestoneCard)}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
