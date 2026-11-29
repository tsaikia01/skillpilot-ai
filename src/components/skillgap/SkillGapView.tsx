import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Map,
  Sparkles,
  Target,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../../context/AppContext';
import { generateSkillGapInsight } from '../../services/aiService';
import { calculateReadinessScore, calculateSkillGaps, getTierColorClasses } from '../../utils/calculations';

export const SkillGapView: React.FC = () => {
  const {
    state,
    targetCareer,
    setGapAiInsight,
    setActiveNav,
    notify,
  } = useApp();

  const [loadingAi, setLoadingAi] = useState(false);

  const gaps = useMemo(
    () => calculateSkillGaps(targetCareer, state.profile),
    [targetCareer, state.profile]
  );

  const readinessScore = useMemo(() => calculateReadinessScore(gaps), [gaps]);
  const criticalGaps = useMemo(() => gaps.filter((g) => g.gap >= 15), [gaps]);

  const chartData = useMemo(
    () =>
      gaps.map((g) => ({
        skill: g.skill.length > 18 ? `${g.skill.slice(0, 17)}…` : g.skill,
        'Your Level': g.current,
        'Target Required': g.required,
      })),
    [gaps]
  );

  const handleAnalyzeWithAi = async () => {
    setLoadingAi(true);
    try {
      const res = await generateSkillGapInsight({
        career: targetCareer,
        gaps,
        profile: state.profile,
      });
      setGapAiInsight({
        headline: res.headline,
        overview: res.overview,
        explanations: res.explanations,
        mode: res.mode,
      });
      notify(
        'success',
        `AI Skill Gap Analysis Ready (${res.mode === 'gemini' ? 'Gemini Live' : 'Demo AI'})`,
        res.fallbackReason
      );
    } catch (err) {
      notify('error', 'Failed to generate AI gap insight', (err as Error).message);
    } finally {
      setLoadingAi(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="glass-card flex flex-col justify-between gap-4 p-6 lg:flex-row lg:items-center">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ember-400">
            <Target className="h-3.5 w-3.5" /> Target: {targetCareer.title}
          </div>
          <h2 className="mt-1 text-xl font-bold text-white">
            Skill Gap Analysis · {readinessScore}% Role Readiness
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Comparing your verified skills against industry expectations to prioritize what to
            learn first.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={handleAnalyzeWithAi}
            disabled={loadingAi}
            className="btn-secondary border-ember-500/35 bg-ember-500/10 text-ember-200 hover:bg-ember-500/20"
          >
            {loadingAi ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Explaining Gaps...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 text-ember-400" />
                Explain Why Each Skill Matters (AI)
              </>
            )}
          </button>

          <button onClick={() => setActiveNav('roadmap')} className="btn-primary">
            <Map className="h-4 w-4" />
            Generate 12-Week Roadmap
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Grouped Bar Chart Comparison */}
      <div className="glass-card p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-white">Current vs Required Proficiency</h3>
            <p className="text-xs text-slate-400">
              Skills sorted from largest gap (highest priority) to lowest gap
            </p>
          </div>
          <span className="rounded-lg bg-navy-900 px-3 py-1 font-mono text-xs text-slate-300">
            {criticalGaps.length} Priority Gaps Identified
          </span>
        </div>

        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="skill" stroke="#94a3b8" fontSize={11} />
              <YAxis domain={[0, 100]} stroke="#64748b" fontSize={11} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0E1629',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '12px',
                  fontSize: '12px',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey="Your Level" fill="#F97316" radius={[6, 6, 0, 0]} />
              <Bar dataKey="Target Required" fill="#38BDF8" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Priority Skills Matrix */}
      <div className="glass-card p-5">
        <h3 className="mb-4 text-base font-bold text-white">Priority Skill Breakdown</h3>
        <div className="space-y-3">
          {gaps.map((g, idx) => {
            const isCritical = g.priority === 'Critical First';
            const isHigh = g.priority === 'High Priority';
            return (
              <div
                key={g.skill}
                className="rounded-xl border border-white/[0.06] bg-navy-900/75 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-6 w-6 items-center justify-center rounded-md bg-navy-800 font-mono text-xs font-bold text-slate-300">
                      #{idx + 1}
                    </span>
                    <span className="text-sm font-bold text-white">{g.skill}</span>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${getTierColorClasses(
                        g.tier
                      )}`}
                    >
                      {g.tier}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {isCritical ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-rose-500/35 bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-rose-300">
                        <AlertTriangle className="h-3 w-3" /> Learn First (-{g.gap} pts)
                      </span>
                    ) : isHigh ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/35 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
                        High Priority (-{g.gap} pts)
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                        <CheckCircle2 className="h-3 w-3" /> On Track
                      </span>
                    )}
                  </div>
                </div>

                {/* Stacked Dual Progress Bar */}
                <div className="mt-3">
                  <div className="mb-1 flex justify-between text-xs text-slate-400">
                    <span>Current: {g.current}%</span>
                    <span>Target Requirement: {g.required}%</span>
                  </div>
                  <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-navy-950">
                    <div
                      className="absolute left-0 top-0 h-full rounded-full bg-sky-500/30"
                      style={{ width: `${g.required}%` }}
                    />
                    <div
                      className="relative h-full rounded-full bg-gradient-to-r from-ember-500 to-amber-400 transition-all duration-500"
                      style={{ width: `${g.current}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* AI Skill Importance Explanations */}
      {state.gapAiInsight ? (
        <div className="glass-card space-y-4 border-ember-500/30 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-ember-400">
                <Sparkles className="h-3.5 w-3.5" />
                AI Career Mentor Gap Strategy ({state.gapAiInsight.mode === 'gemini' ? 'Gemini Live' : 'Demo AI'})
              </div>
              <h3 className="mt-1 text-lg font-bold text-white">{state.gapAiInsight.headline}</h3>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-slate-300">{state.gapAiInsight.overview}</p>

          <div className="grid gap-4 md:grid-cols-2">
            {state.gapAiInsight.explanations.map((exp) => (
              <div
                key={exp.skill}
                className="rounded-xl border border-white/[0.07] bg-navy-900/80 p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-sm font-bold text-white">{exp.skill}</h4>
                  <span className="rounded-full bg-ember-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-ember-300">
                    {exp.priority}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">
                  <strong className="text-slate-100">Why it matters:</strong> {exp.whyImportant}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-sky-300">
                  <strong>Fastest path:</strong> {exp.fastestPath}
                </p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="glass-card flex flex-col items-center justify-between gap-4 p-6 text-center sm:flex-row sm:text-left">
          <div>
            <h3 className="text-base font-bold text-white">
              Want AI explanations for why each skill matters?
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              Click “Explain Why Each Skill Matters (AI)” above to get role-specific reasoning and
              time-boxed study strategies.
            </p>
          </div>
          <button onClick={handleAnalyzeWithAi} disabled={loadingAi} className="btn-primary shrink-0 text-xs">
            <Sparkles className="h-3.5 w-3.5" />
            Run AI Gap Deep-Dive
          </button>
        </div>
      )}
    </div>
  );
};
