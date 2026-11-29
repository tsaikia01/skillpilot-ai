import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  Bot,
  CheckCircle2,
  Circle,
  Compass,
  Flame,
  Map,
  Send,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../../context/AppContext';
import { sendMentorQuestion } from '../../services/aiService';
import {
  calculateReadinessScore,
  calculateRoadmapProgress,
  calculateSkillGaps,
  getTierColorClasses,
} from '../../utils/calculations';

export const DashboardView: React.FC = () => {
  const {
    state,
    targetCareer,
    setActiveNav,
    toggleMilestoneStatus,
    appendMentorMessages,
    notify,
  } = useApp();

  const [quickQuestion, setQuickQuestion] = useState('');
  const [askingMentor, setAskingMentor] = useState(false);

  const gaps = useMemo(
    () => calculateSkillGaps(targetCareer, state.profile),
    [targetCareer, state.profile]
  );
  const readinessScore = useMemo(() => calculateReadinessScore(gaps), [gaps]);
  const roadmapProgress = useMemo(() => calculateRoadmapProgress(state.roadmap), [state.roadmap]);

  const masteredCount = useMemo(
    () => gaps.filter((g) => g.current >= g.required * 0.85).length,
    [gaps]
  );

  const radarData = useMemo(
    () =>
      gaps.map((g) => ({
        skill: g.skill.length > 16 ? `${g.skill.slice(0, 15)}…` : g.skill,
        Current: g.current,
        Required: g.required,
      })),
    [gaps]
  );

  const velocityData = useMemo(() => {
    if (!state.roadmap || state.roadmap.milestones.length === 0) return [];
    let cumulative = 0;
    return state.roadmap.milestones.map((m) => {
      if (m.status === 'completed') cumulative += 1;
      return {
        name: `W${m.week}`,
        Completed: cumulative,
        Planned: m.week,
      };
    });
  }, [state.roadmap]);

  const upcomingMilestones = useMemo(() => {
    if (!state.roadmap) return [];
    const pending = state.roadmap.milestones.filter((m) => m.status !== 'completed');
    return (pending.length > 0 ? pending : state.roadmap.milestones).slice(0, 4);
  }, [state.roadmap]);

  const recommendedProjects = useMemo(() => {
    return state.projects.filter((p) => p.careerId === targetCareer.id).slice(0, 3);
  }, [state.projects, targetCareer.id]);

  const handleQuickMentorSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = quickQuestion.trim();
    if (!text) return;

    setAskingMentor(true);
    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user' as const,
      content: text,
      timestamp: new Date().toISOString(),
    };

    try {
      const res = await sendMentorQuestion({
        message: text,
        history: state.mentorMessages,
        context: {
          profile: state.profile,
          targetCareer,
          topGaps: gaps.slice(0, 4),
          completedMilestones: roadmapProgress.completed,
          totalMilestones: roadmapProgress.total || 12,
          lastAssessmentScore: state.assessmentHistory[0]?.overallScore ?? null,
        },
      });

      appendMentorMessages([
        userMsg,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: res.reply,
          timestamp: new Date().toISOString(),
          mode: res.mode,
        },
      ]);
      setQuickQuestion('');
      setActiveNav('mentor');
    } catch {
      notify('error', 'Mentor unavailable', 'Could not send quick question.');
    } finally {
      setAskingMentor(false);
    }
  };

  const firstName = state.profile.name?.split(' ')[0] || 'Explorer';

  return (
    <div className="space-y-6">
      {/* Hero Welcome Banner */}
      <section className="glass-card relative overflow-hidden p-6 sm:p-7">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-ember-500/15 blur-3xl" />
        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-ember-500/30 bg-ember-500/10 px-3 py-1 text-xs font-semibold text-ember-300">
              <Flame className="h-3.5 w-3.5" />
              Personal AI Career Command Center
            </div>
            <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Welcome back, {firstName}. Let’s level up toward{' '}
              <span className="text-ember-400">{targetCareer.title}</span>.
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              {state.profile.careerGoals ||
                `Focused on ${state.profile.interests.join(', ')} at ${state.profile.weeklyHours} hrs/week.`}
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {!state.roadmap ? (
              <button onClick={() => setActiveNav('roadmap')} className="btn-primary">
                <Sparkles className="h-4 w-4" />
                Generate 12-Week Roadmap
              </button>
            ) : (
              <button onClick={() => setActiveNav('roadmap')} className="btn-primary">
                <Map className="h-4 w-4" />
                Continue Week {upcomingMilestones[0]?.week || 1}
              </button>
            )}
            <button onClick={() => setActiveNav('assessment')} className="btn-secondary">
              <Award className="h-4 w-4 text-sky-400" />
              Take Skill Assessment
            </button>
          </div>
        </div>
      </section>

      {/* KPI Metrics Row */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="glass-card p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-400">
            <span>Overall Learning Progress</span>
            <TrendingUp className="h-4 w-4 text-ember-400" />
          </div>
          <p className="mt-2 font-mono text-3xl font-bold text-white">
            {roadmapProgress.percentage}%
          </p>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-navy-950">
            <div
              className="h-full rounded-full bg-gradient-to-r from-ember-500 to-amber-400 transition-all duration-500"
              style={{ width: `${roadmapProgress.percentage}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-slate-400">
            {roadmapProgress.total > 0
              ? `${roadmapProgress.completed} of ${roadmapProgress.total} milestones done`
              : 'Generate your roadmap to track weekly progress'}
          </p>
        </div>

        <div className="glass-card p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-400">
            <span>Skills Mastered</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 font-mono text-3xl font-bold text-white">
            {masteredCount}{' '}
            <span className="text-base font-normal text-slate-400">/ {gaps.length}</span>
          </p>
          <p className="mt-3 text-xs text-emerald-300">
            {readinessScore}% target role readiness
          </p>
          <button
            onClick={() => setActiveNav('skill-gap')}
            className="mt-1 text-xs font-medium text-slate-400 hover:text-white"
          >
            Inspect skill gaps →
          </button>
        </div>

        <div className="glass-card p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-400">
            <span>Pending Milestones</span>
            <Target className="h-4 w-4 text-sky-400" />
          </div>
          <p className="mt-2 font-mono text-3xl font-bold text-white">
            {roadmapProgress.total > 0 ? roadmapProgress.pending + roadmapProgress.inProgress : '—'}
          </p>
          <p className="mt-3 text-xs text-slate-300">
            Pace: <span className="font-semibold text-white">{state.profile.weeklyHours} hrs/wk</span>
          </p>
          <button
            onClick={() => setActiveNav('roadmap')}
            className="mt-1 text-xs font-medium text-slate-400 hover:text-white"
          >
            Open 12-week plan →
          </button>
        </div>

        <div className="glass-card p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-400">
            <span>Latest Assessment</span>
            <Award className="h-4 w-4 text-amber-400" />
          </div>
          <p className="mt-2 font-mono text-3xl font-bold text-white">
            {state.assessmentHistory[0] ? `${state.assessmentHistory[0].overallScore}%` : '—'}
          </p>
          <p className="mt-3 text-xs text-slate-300">
            {state.assessmentHistory[0]
              ? `${state.assessmentHistory[0].track} · ${state.assessmentHistory[0].overallTier}`
              : 'No diagnostic quiz taken yet'}
          </p>
          <button
            onClick={() => setActiveNav('assessment')}
            className="mt-1 text-xs font-medium text-ember-400 hover:text-ember-300"
          >
            {state.assessmentHistory[0] ? 'Retake or try new track →' : 'Start assessment now →'}
          </button>
        </div>
      </section>

      {/* Charts Row */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="glass-card p-5 lg:col-span-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white">Skill Readiness vs Target Role</h3>
              <p className="text-xs text-slate-400">
                Your current proficiency compared against {targetCareer.title} benchmarks
              </p>
            </div>
            <button
              onClick={() => setActiveNav('skill-gap')}
              className="text-xs font-semibold text-ember-400 hover:text-ember-300"
            >
              Full Analysis →
            </button>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData} outerRadius="72%">
                <PolarGrid stroke="rgba(255,255,255,0.1)" />
                <PolarAngleAxis dataKey="skill" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <Radar
                  name="Target Required"
                  dataKey="Required"
                  stroke="#38BDF8"
                  fill="#38BDF8"
                  fillOpacity={0.14}
                />
                <Radar
                  name="Your Level"
                  dataKey="Current"
                  stroke="#F97316"
                  fill="#F97316"
                  fillOpacity={0.35}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0E1629',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card p-5 lg:col-span-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white">Roadmap Milestone Velocity</h3>
              <p className="text-xs text-slate-400">
                Completed weekly milestones vs planned 12-week trajectory
              </p>
            </div>
            <span className="rounded-lg bg-navy-900 px-2.5 py-1 font-mono text-xs text-slate-300">
              {roadmapProgress.completed}/{roadmapProgress.total || 12} Wks
            </span>
          </div>
          <div className="h-72 w-full">
            {velocityData.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center rounded-xl border border-dashed border-white/15 bg-navy-900/50 p-6 text-center">
                <Map className="h-8 w-8 text-ember-400" />
                <p className="mt-2 text-sm font-semibold text-white">No roadmap velocity data yet</p>
                <p className="mt-1 max-w-xs text-xs text-slate-400">
                  Generate your personalized 12-week roadmap to track weekly completions vs. your
                  target trajectory.
                </p>
                <button
                  onClick={() => setActiveNav('roadmap')}
                  className="btn-primary mt-4 text-xs"
                >
                  Generate Personalized Roadmap
                </button>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={velocityData}>
                  <defs>
                    <linearGradient id="emberFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#F97316" stopOpacity={0.45} />
                      <stop offset="95%" stopColor="#F97316" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                  <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
                  <YAxis stroke="#64748b" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0E1629',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '12px',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="Planned"
                    stroke="#38BDF8"
                    strokeDasharray="4 4"
                    fill="transparent"
                  />
                  <Area
                    type="monotone"
                    dataKey="Completed"
                    stroke="#F97316"
                    strokeWidth={2.5}
                    fill="url(#emberFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </section>

      {/* Bottom Grid: Upcoming Milestones, Projects, Quick AI Mentor */}
      <section className="grid gap-6 lg:grid-cols-12">
        {/* Upcoming Milestones */}
        <div className="glass-card p-5 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-bold text-white">Upcoming Roadmap Milestones</h3>
            <button
              onClick={() => setActiveNav('roadmap')}
              className="text-xs font-semibold text-ember-400 hover:text-ember-300"
            >
              View All →
            </button>
          </div>

          {!state.roadmap ? (
            <div className="rounded-xl border border-dashed border-white/15 bg-navy-900/50 p-6 text-center">
              <Map className="mx-auto h-8 w-8 text-ember-400" />
              <p className="mt-2 text-sm font-semibold text-white">No roadmap generated yet</p>
              <p className="mt-1 text-xs text-slate-400">
                Let AI generate a personalized 12-week plan based on your skill gaps and schedule.
              </p>
              <button onClick={() => setActiveNav('roadmap')} className="btn-primary mt-4 text-xs">
                Generate AI Roadmap
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {upcomingMilestones.map((m) => (
                <div
                  key={m.week}
                  className="flex items-start gap-3 rounded-xl border border-white/[0.06] bg-navy-900/70 p-3.5 transition hover:border-white/15"
                >
                  <button
                    onClick={() => toggleMilestoneStatus(m.week)}
                    title="Toggle milestone completion"
                    className="mt-0.5 text-slate-400 transition hover:text-emerald-400"
                  >
                    {m.status === 'completed' ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                    ) : (
                      <Circle className="h-5 w-5" />
                    )}
                  </button>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-ember-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-ember-300">
                        Week {m.week}
                      </span>
                      <span className="truncate text-xs text-slate-400">{m.focusSkill}</span>
                    </div>
                    <p className="mt-1 truncate text-sm font-semibold text-white">{m.title}</p>
                    <p className="mt-0.5 truncate text-xs text-slate-400">
                      Mini-project: {m.miniProject}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recommended Projects */}
        <div className="glass-card p-5 lg:col-span-4">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-bold text-white">Recommended Projects</h3>
            <button
              onClick={() => setActiveNav('projects')}
              className="text-xs font-semibold text-ember-400 hover:text-ember-300"
            >
              All Projects →
            </button>
          </div>
          {recommendedProjects.length === 0 ? (
            <div className="rounded-xl border border-dashed border-white/15 bg-navy-900/50 p-6 text-center">
              <p className="text-sm font-semibold text-white">No projects generated yet</p>
              <p className="mt-1 text-xs text-slate-400">
                Tailor hands-on projects for {targetCareer.title} based on your gaps.
              </p>
              <button onClick={() => setActiveNav('projects')} className="btn-primary mt-4 text-xs">
                Open Personalized Projects
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {recommendedProjects.map((proj) => (
                <div
                  key={proj.id}
                  onClick={() => setActiveNav('projects')}
                  className="cursor-pointer rounded-xl border border-white/[0.06] bg-navy-900/70 p-3.5 transition hover:border-ember-500/35"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${getTierColorClasses(
                        proj.difficulty
                      )}`}
                    >
                      {proj.difficulty}
                    </span>
                    <span className="text-[11px] text-slate-400">Week {proj.connectedWeek}</span>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-white">{proj.title}</p>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-400">{proj.expectedOutcome}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick AI Mentor Access */}
        <div className="glass-card flex flex-col justify-between p-5 lg:col-span-3">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-ember-500/20 text-ember-400">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">AI Career Mentor</h3>
                <p className="text-xs text-slate-400">Instant guidance on your track</p>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-white/[0.06] bg-navy-900/75 p-3.5 text-xs leading-relaxed text-slate-300">
              {gaps[0]
                ? `Top priority right now: close your ${gaps[0].gap}-point gap in ${gaps[0].skill} to boost readiness for ${targetCareer.title}.`
                : `You're making steady progress toward ${targetCareer.title}. Ask me anything!`}
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {['What should I focus on this week?', 'How do I prep for internships?'].map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setQuickQuestion(q)}
                  className="rounded-lg border border-white/10 bg-navy-900 px-2.5 py-1 text-left text-[11px] text-slate-300 hover:border-ember-500/40 hover:text-white"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleQuickMentorSubmit} className="mt-4 space-y-2">
            <div className="flex gap-2">
              <input
                type="text"
                value={quickQuestion}
                onChange={(e) => setQuickQuestion(e.target.value)}
                placeholder="Ask your AI mentor..."
                className="input-field py-2 text-xs"
              />
              <button
                type="submit"
                disabled={askingMentor || !quickQuestion.trim()}
                className="btn-primary shrink-0 px-3 py-2"
                aria-label="Ask AI Mentor"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => setActiveNav('careers')}
              className="flex w-full items-center justify-center gap-1.5 text-xs text-slate-400 hover:text-white"
            >
              <Compass className="h-3.5 w-3.5" />
              Explore other career tracks
              <ArrowRight className="h-3 w-3" />
            </button>
          </form>
        </div>
      </section>
    </div>
  );
};
