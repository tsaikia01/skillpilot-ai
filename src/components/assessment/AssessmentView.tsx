import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Play,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ASSESSMENT_QUESTIONS } from '../../data/catalog';
import { useApp } from '../../context/AppContext';
import { AssessmentResult, CareerCategory, SkillAssessmentBreakdown } from '../../types';
import { getProficiencyTier, getTierColorClasses } from '../../utils/calculations';

const TRACKS: CareerCategory[] = [
  'AI/ML',
  'Software Development',
  'Data Science',
  'Design',
  'Cybersecurity',
  'Robotics',
  'Business',
];

const TIER_COLORS: Record<string, string> = {
  Advanced: '#10B981',
  Intermediate: '#F59E0B',
  Beginner: '#38BDF8',
};

export const AssessmentView: React.FC = () => {
  const { state, targetCareer, recordAssessment, setActiveNav } = useApp();

  const [selectedTrack, setSelectedTrack] = useState<CareerCategory>(targetCareer.category);
  const [phase, setPhase] = useState<'intro' | 'quiz' | 'results'>(
    state.assessmentHistory.length > 0 ? 'results' : 'intro'
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [activeResult, setActiveResult] = useState<AssessmentResult | null>(
    state.assessmentHistory[0] || null
  );

  const trackQuestions = useMemo(
    () => ASSESSMENT_QUESTIONS.filter((q) => q.track === selectedTrack),
    [selectedTrack]
  );

  const startQuiz = (track: CareerCategory = selectedTrack) => {
    setSelectedTrack(track);
    setAnswers({});
    setCurrentIndex(0);
    setPhase('quiz');
  };

  const handleSelectOption = (questionId: string, optionIdx: number) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
  };

  const handleSubmitQuiz = () => {
    const skillMap = new Map<string, { correct: number; total: number }>();
    let totalCorrect = 0;

    for (const q of trackQuestions) {
      const entry = skillMap.get(q.skill) || { correct: 0, total: 0 };
      entry.total += 1;
      if (answers[q.id] === q.correctIndex) {
        entry.correct += 1;
        totalCorrect += 1;
      }
      skillMap.set(q.skill, entry);
    }

    const breakdown: SkillAssessmentBreakdown[] = Array.from(skillMap.entries()).map(
      ([skill, stats]) => {
        // Map quiz accuracy to realistic 25-95 proficiency range
        const rawPct = Math.round((stats.correct / stats.total) * 100);
        const scaledScore = Math.max(25, Math.min(95, rawPct === 100 ? 90 : rawPct === 0 ? 30 : rawPct));
        return {
          skill,
          correct: stats.correct,
          total: stats.total,
          score: scaledScore,
          tier: getProficiencyTier(scaledScore),
        };
      }
    );

    const overallScore = Math.round((totalCorrect / Math.max(1, trackQuestions.length)) * 100);
    const result: AssessmentResult = {
      id: `assess-${Date.now()}`,
      track: selectedTrack,
      completedAt: new Date().toISOString(),
      overallScore,
      overallTier: getProficiencyTier(overallScore),
      correctCount: totalCorrect,
      totalCount: trackQuestions.length,
      breakdown,
    };

    recordAssessment(result);
    setActiveResult(result);
    setPhase('results');
  };

  const tierDistribution = useMemo(() => {
    if (!activeResult) return [];
    const counts = { Beginner: 0, Intermediate: 0, Advanced: 0 };
    for (const item of activeResult.breakdown) {
      counts[item.tier] += 1;
    }
    return Object.entries(counts)
      .filter(([, count]) => count > 0)
      .map(([name, value]) => ({ name, value }));
  }, [activeResult]);

  if (phase === 'quiz') {
    const q = trackQuestions[currentIndex];
    const answeredCount = trackQuestions.filter((item) => answers[item.id] !== undefined).length;
    const progressPct = Math.round(((currentIndex + 1) / trackQuestions.length) * 100);

    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="glass-card p-6 sm:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-ember-400">
                {selectedTrack} Diagnostic · Question {currentIndex + 1} of {trackQuestions.length}
              </span>
              <div className="mt-1 flex items-center gap-2 text-xs text-slate-400">
                <span>Skill Tested: {q.skill}</span>
                <span>·</span>
                <span className={`rounded-full border px-2 py-0.5 text-[10px] ${getTierColorClasses(q.difficulty)}`}>
                  {q.difficulty}
                </span>
              </div>
            </div>
            <button onClick={() => setPhase('intro')} className="btn-secondary py-1.5 text-xs">
              Exit Quiz
            </button>
          </div>

          <div className="mb-6 h-2 w-full overflow-hidden rounded-full bg-navy-950">
            <div
              className="h-full rounded-full bg-gradient-to-r from-ember-500 to-amber-400 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <h3 className="text-lg font-bold leading-snug text-white sm:text-xl">{q.question}</h3>

          <div className="mt-5 space-y-3">
            {q.options.map((opt, idx) => {
              const selected = answers[q.id] === idx;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleSelectOption(q.id, idx)}
                  className={`flex w-full items-center gap-3 rounded-xl border p-4 text-left text-sm transition ${
                    selected
                      ? 'border-ember-500 bg-ember-500/15 text-white'
                      : 'border-white/10 bg-navy-900/75 text-slate-200 hover:border-white/25'
                  }`}
                >
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border font-mono text-xs font-bold ${
                      selected
                        ? 'border-ember-400 bg-ember-500 text-white'
                        : 'border-white/20 text-slate-400'
                    }`}
                  >
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>

          {/* Question Pills + Navigation */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.07] pt-5">
            <div className="flex flex-wrap gap-1.5">
              {trackQuestions.map((item, idx) => (
                <button
                  key={item.id}
                  onClick={() => setCurrentIndex(idx)}
                  className={`h-7 w-7 rounded-lg font-mono text-xs font-semibold transition ${
                    idx === currentIndex
                      ? 'bg-ember-500 text-white'
                      : answers[item.id] !== undefined
                        ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40'
                        : 'bg-navy-900 text-slate-400 hover:bg-navy-800'
                  }`}
                >
                  {idx + 1}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2.5">
              {currentIndex > 0 && (
                <button
                  onClick={() => setCurrentIndex((i) => i - 1)}
                  className="btn-secondary text-xs"
                >
                  Previous
                </button>
              )}
              {currentIndex < trackQuestions.length - 1 ? (
                <button
                  onClick={() => setCurrentIndex((i) => i + 1)}
                  className="btn-primary text-xs"
                >
                  Next Question
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              ) : (
                <button
                  onClick={handleSubmitQuiz}
                  disabled={answeredCount < trackQuestions.length}
                  className="btn-primary text-xs"
                >
                  Submit Assessment ({answeredCount}/{trackQuestions.length})
                  <CheckCircle2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Track Selector Header */}
      <div className="glass-card flex flex-col justify-between gap-4 p-6 lg:flex-row lg:items-center">
        <div>
          <h2 className="text-lg font-bold text-white">Interactive Skill Assessment</h2>
          <p className="mt-1 text-sm text-slate-400">
            Benchmark your current knowledge to categorize skills into Beginner, Intermediate, and
            Advanced levels.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={selectedTrack}
            onChange={(e) => setSelectedTrack(e.target.value as CareerCategory)}
            className="input-field w-auto py-2 text-xs font-medium"
          >
            {TRACKS.map((tr) => (
              <option key={tr} value={tr}>
                {tr} Track ({ASSESSMENT_QUESTIONS.filter((q) => q.track === tr).length} Qs)
              </option>
            ))}
          </select>

          <button onClick={() => startQuiz(selectedTrack)} className="btn-primary">
            <Play className="h-4 w-4" />
            {phase === 'results' ? `Start ${selectedTrack} Quiz` : 'Begin Assessment'}
          </button>
        </div>
      </div>

      {/* Results Dashboard */}
      {phase === 'results' && activeResult ? (
        <div className="space-y-6">
          {/* Score Banner */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="glass-card p-5">
              <p className="text-xs font-medium text-slate-400">Overall Score ({activeResult.track})</p>
              <p className="mt-2 font-mono text-4xl font-extrabold text-white">
                {activeResult.overallScore}%
              </p>
              <p className="mt-1 text-xs text-slate-400">
                {activeResult.correctCount} of {activeResult.totalCount} questions correct
              </p>
            </div>

            <div className="glass-card p-5">
              <p className="text-xs font-medium text-slate-400">Verified Proficiency Level</p>
              <div className="mt-3">
                <span
                  className={`inline-flex rounded-full border px-3 py-1 text-sm font-bold ${getTierColorClasses(
                    activeResult.overallTier
                  )}`}
                >
                  {activeResult.overallTier}
                </span>
              </div>
              <p className="mt-2 text-xs text-slate-400">
                Synced directly to your Skill Gap Analysis
              </p>
            </div>

            <div className="glass-card flex flex-col justify-between p-5">
              <div>
                <p className="text-xs font-medium text-slate-400">Recommended Next Action</p>
                <p className="mt-1.5 text-sm font-semibold text-white">
                  Compare verified skills against {targetCareer.title}
                </p>
              </div>
              <div className="mt-3 flex gap-2">
                <button
                  onClick={() => setActiveNav('skill-gap')}
                  className="btn-primary flex-1 py-2 text-xs"
                >
                  Analyze Skill Gaps
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => startQuiz(activeResult.track)}
                  className="btn-secondary py-2 text-xs"
                  title="Retake assessment"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Charts */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="glass-card p-5 lg:col-span-8">
              <h3 className="mb-1 text-base font-bold text-white">Skill Proficiency Breakdown</h3>
              <p className="mb-4 text-xs text-slate-400">
                Performance score (0–100) across each tested competency
              </p>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={activeResult.breakdown} layout="vertical" margin={{ left: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                    <XAxis type="number" domain={[0, 100]} stroke="#64748b" fontSize={11} />
                    <YAxis
                      type="category"
                      dataKey="skill"
                      width={145}
                      stroke="#94a3b8"
                      fontSize={11}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0E1629',
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: '12px',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="score" radius={[0, 8, 8, 0]}>
                      {activeResult.breakdown.map((entry) => (
                        <Cell key={entry.skill} fill={TIER_COLORS[entry.tier] || '#F97316'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="glass-card p-5 lg:col-span-4">
              <h3 className="mb-1 text-base font-bold text-white">Tier Distribution</h3>
              <p className="mb-4 text-xs text-slate-400">
                Beginner vs Intermediate vs Advanced skills
              </p>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={tierDistribution}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={52}
                      outerRadius={80}
                      paddingAngle={4}
                    >
                      {tierDistribution.map((entry) => (
                        <Cell key={entry.name} fill={TIER_COLORS[entry.name]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0E1629',
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: '12px',
                        fontSize: '12px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-wrap justify-center gap-3 text-xs">
                {tierDistribution.map((t) => (
                  <div key={t.name} className="flex items-center gap-1.5 text-slate-300">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: TIER_COLORS[t.name] }}
                    />
                    {t.name} ({t.value})
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Per-skill table + Question explanations if taken in current session */}
          <div className="glass-card p-5">
            <h3 className="mb-4 text-base font-bold text-white">Skill Categorization Summary</h3>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {activeResult.breakdown.map((b) => (
                <div
                  key={b.skill}
                  className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-navy-900/70 p-3.5"
                >
                  <div>
                    <p className="text-sm font-semibold text-white">{b.skill}</p>
                    <p className="text-xs text-slate-400">
                      {b.correct}/{b.total} correct · Score {b.score}%
                    </p>
                  </div>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${getTierColorClasses(
                      b.tier
                    )}`}
                  >
                    {b.tier}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {Object.keys(answers).length > 0 && (
            <div className="glass-card p-5">
              <h3 className="mb-4 text-base font-bold text-white">Answer Review & Explanations</h3>
              <div className="space-y-3">
                {trackQuestions.map((q) => {
                  const chosen = answers[q.id];
                  const isCorrect = chosen === q.correctIndex;
                  return (
                    <div
                      key={q.id}
                      className="rounded-xl border border-white/[0.06] bg-navy-900/60 p-4 text-xs"
                    >
                      <div className="flex items-start gap-2.5">
                        {isCorrect ? (
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                        ) : (
                          <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                        )}
                        <div>
                          <p className="text-sm font-semibold text-white">{q.question}</p>
                          <p className="mt-1 text-slate-300">
                            Correct Answer:{' '}
                            <span className="font-semibold text-emerald-300">
                              {q.options[q.correctIndex]}
                            </span>
                          </p>
                          <p className="mt-1 text-slate-400">{q.explanation}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="glass-card p-10 text-center">
          <Award className="mx-auto h-12 w-12 text-ember-400" />
          <h3 className="mt-3 text-lg font-bold text-white">
            Ready to benchmark your {selectedTrack} skills?
          </h3>
          <p className="mx-auto mt-1.5 max-w-lg text-sm text-slate-400">
            Answer {trackQuestions.length} interactive multiple-choice questions. SkillPilot AI
            will score your proficiency, categorize each skill, and update your Skill Gap Analysis.
          </p>
          <button onClick={() => startQuiz(selectedTrack)} className="btn-primary mt-5">
            <Play className="h-4 w-4" />
            Start {selectedTrack} Assessment
          </button>
        </div>
      )}
    </div>
  );
};
