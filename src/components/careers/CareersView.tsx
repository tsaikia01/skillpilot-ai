import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  Briefcase,
  CheckCircle2,
  Compass,
  Loader2,
  Search,
  Sparkles,
  Target,
  TrendingUp,
  X,
} from 'lucide-react';
import { CAREER_CATALOG } from '../../data/catalog';
import { useApp } from '../../context/AppContext';
import { generateCareerRecommendations } from '../../services/aiService';
import { CareerCategory, CareerPath } from '../../types';
import { computeCareerMatchScore } from '../../utils/calculations';

const CATEGORIES: ('All' | CareerCategory)[] = [
  'All',
  'AI/ML',
  'Software Development',
  'Data Science',
  'Design',
  'Cybersecurity',
  'Robotics',
  'Business',
];

export const CareersView: React.FC = () => {
  const {
    state,
    targetCareer,
    setTargetCareer,
    setCareerAiResults,
    setActiveNav,
    notify,
  } = useApp();

  const [selectedCategory, setSelectedCategory] = useState<'All' | CareerCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCareer, setSelectedCareer] = useState<CareerPath | null>(targetCareer);
  const [loadingAi, setLoadingAi] = useState(false);

  const enrichedCareers = useMemo(() => {
    return CAREER_CATALOG.map((career) => {
      const aiRec = state.careerAiRecommendations[career.id];
      const matchScore = aiRec?.fitScore ?? computeCareerMatchScore(career, state.profile);
      return {
        career,
        matchScore,
        aiRec,
      };
    }).sort((a, b) => b.matchScore - a.matchScore);
  }, [state.careerAiRecommendations, state.profile]);

  const filteredCareers = useMemo(() => {
    return enrichedCareers.filter(({ career }) => {
      const catMatch = selectedCategory === 'All' || career.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const textMatch =
        !q ||
        career.title.toLowerCase().includes(q) ||
        career.description.toLowerCase().includes(q) ||
        career.requiredSkills.some((s) => s.name.toLowerCase().includes(q));
      return catMatch && textMatch;
    });
  }, [enrichedCareers, selectedCategory, searchQuery]);

  const handleRunAiRecommendations = async () => {
    setLoadingAi(true);
    try {
      const res = await generateCareerRecommendations(state.profile, CAREER_CATALOG);
      setCareerAiResults(res.summary, res.recommendations);
      notify(
        'success',
        `AI Career Match Updated (${res.mode === 'gemini' ? 'Gemini Live' : 'Demo AI'})`,
        res.fallbackReason || 'Ranked careers based on your interests, skills, and goals.'
      );
    } catch (err) {
      notify('error', 'Failed to run AI career matching', (err as Error).message);
    } finally {
      setLoadingAi(false);
    }
  };

  const userSkillMap = useMemo(
    () => new Map(state.profile.skills.map((s) => [s.name.toLowerCase(), s.level])),
    [state.profile.skills]
  );

  return (
    <div className="space-y-6">
      {/* Header + AI Recommend CTA */}
      <div className="glass-card flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-bold text-white">AI Career Discovery</h2>
          <p className="mt-1 text-sm text-slate-400">
            Explore careers matched to your interests ({state.profile.interests.join(', ')}) and
            skills.
          </p>
        </div>
        <button
          onClick={handleRunAiRecommendations}
          disabled={loadingAi}
          className="btn-primary shrink-0"
        >
          {loadingAi ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Analyzing Profile...
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              AI Recommend Careers
            </>
          )}
        </button>
      </div>

      {/* AI Personalized Summary Banner */}
      {state.careerAiSummary && (
        <div className="rounded-2xl border border-ember-500/30 bg-gradient-to-r from-ember-500/10 via-navy-850 to-navy-850 p-4 text-sm text-slate-200">
          <div className="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-ember-400">
            <Sparkles className="h-3.5 w-3.5" />
            AI Mentor Career Insight
          </div>
          <p className="leading-relaxed">{state.careerAiSummary}</p>
        </div>
      )}

      {/* Search & Category Filters */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                selectedCategory === cat
                  ? 'border-ember-500 bg-ember-500/20 text-white'
                  : 'border-white/10 bg-navy-900 text-slate-300 hover:border-white/20'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search career or skill..."
            className="input-field py-2 pl-9 text-xs"
          />
        </div>
      </div>

      {/* Main Split: Cards + Detail Inspector */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className={`space-y-4 ${selectedCareer ? 'lg:col-span-7' : 'lg:col-span-12'}`}>
          {filteredCareers.length === 0 ? (
            <div className="glass-card p-10 text-center">
              <Compass className="mx-auto h-10 w-10 text-slate-500" />
              <p className="mt-3 text-base font-semibold text-white">No careers match your filter</p>
              <p className="mt-1 text-sm text-slate-400">
                Try clearing the search query or selecting “All” categories.
              </p>
            </div>
          ) : (
            <div className={`grid gap-4 ${selectedCareer ? 'sm:grid-cols-1 xl:grid-cols-2' : 'sm:grid-cols-2 xl:grid-cols-3'}`}>
              {filteredCareers.map(({ career, matchScore, aiRec }) => {
                const isTarget = career.id === targetCareer.id;
                const isSelected = selectedCareer?.id === career.id;
                return (
                  <div
                    key={career.id}
                    onClick={() => setSelectedCareer(career)}
                    className={`cursor-pointer rounded-2xl border p-5 transition-all ${
                      isSelected
                        ? 'border-ember-500 bg-navy-800/95 shadow-glow'
                        : 'border-white/[0.07] bg-navy-850/90 hover:border-white/20 hover:bg-navy-800/80'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="rounded-lg border border-white/10 bg-navy-900 px-2.5 py-1 text-[11px] font-semibold text-sky-300">
                        {career.category}
                      </span>
                      <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono text-xs font-bold text-emerald-300">
                        {matchScore}% Fit
                      </span>
                    </div>

                    <h3 className="mt-3 text-base font-bold text-white">{career.title}</h3>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-400">
                      {aiRec?.rationale || career.tagline}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {career.requiredSkills.slice(0, 3).map((sk) => (
                        <span
                          key={sk.name}
                          className="rounded-md bg-navy-900 px-2 py-0.5 text-[11px] text-slate-300"
                        >
                          {sk.name}
                        </span>
                      ))}
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3 text-xs">
                      <span className="text-slate-400">{career.salaryRange}</span>
                      {isTarget ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-ember-400">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Active Target
                        </span>
                      ) : (
                        <span className="font-medium text-slate-300">Inspect path →</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Career Detail Panel */}
        {selectedCareer && (
          <div className="lg:col-span-5">
            <div className="glass-card sticky top-20 space-y-5 p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-ember-400">
                    {selectedCareer.category}
                  </span>
                  <h3 className="mt-1 text-xl font-bold text-white">{selectedCareer.title}</h3>
                </div>
                <button
                  onClick={() => setSelectedCareer(null)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
                  aria-label="Close career detail"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <p className="text-sm leading-relaxed text-slate-300">{selectedCareer.description}</p>

              <div className="grid grid-cols-2 gap-3 rounded-xl border border-white/[0.07] bg-navy-900/75 p-3.5 text-xs">
                <div>
                  <p className="text-slate-400">Typical Compensation</p>
                  <p className="mt-0.5 font-mono font-semibold text-white">
                    {selectedCareer.salaryRange}
                  </p>
                </div>
                <div>
                  <p className="text-slate-400">Market Demand</p>
                  <p className="mt-0.5 flex items-center gap-1 font-semibold text-emerald-300">
                    <TrendingUp className="h-3.5 w-3.5" />
                    {selectedCareer.demandGrowth}
                  </p>
                </div>
              </div>

              {state.careerAiRecommendations[selectedCareer.id]?.firstStep && (
                <div className="rounded-xl border border-ember-500/30 bg-ember-500/10 p-3.5 text-xs">
                  <p className="font-bold text-ember-300">AI Suggested First Step</p>
                  <p className="mt-1 text-slate-200">
                    {state.careerAiRecommendations[selectedCareer.id].firstStep}
                  </p>
                </div>
              )}

              <div>
                <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                  Required Skills (vs Your Profile)
                </h4>
                <div className="space-y-2">
                  {selectedCareer.requiredSkills.map((req) => {
                    const userVal = userSkillMap.get(req.name.toLowerCase()) ?? 0;
                    const met = userVal >= req.requiredLevel * 0.8;
                    return (
                      <div key={req.name} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-200">{req.name}</span>
                          <span className={met ? 'text-emerald-300' : 'text-slate-400'}>
                            You: {userVal}% · Target: {req.requiredLevel}%
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-navy-950">
                          <div
                            className={`h-full rounded-full ${
                              met ? 'bg-emerald-500' : 'bg-ember-500'
                            }`}
                            style={{ width: `${Math.min(100, userVal)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <h4 className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-400">
                  <Briefcase className="h-3.5 w-3.5 text-sky-400" />
                  Career Opportunities
                </h4>
                <ul className="space-y-1.5 text-xs text-slate-300">
                  {selectedCareer.opportunities.map((opp) => (
                    <li key={opp} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-400" />
                      <span>{opp}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                  Beginner-Friendly Starting Points
                </h4>
                <ul className="space-y-1.5 text-xs text-slate-300">
                  {selectedCareer.startingPoints.map((pt, i) => (
                    <li key={pt} className="flex items-start gap-2">
                      <span className="font-mono text-ember-400">{i + 1}.</span>
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-col gap-2 pt-2">
                <button
                  onClick={() => setTargetCareer(selectedCareer.id)}
                  className="btn-primary w-full"
                >
                  <Target className="h-4 w-4" />
                  {selectedCareer.id === targetCareer.id
                    ? 'Current Target Career'
                    : 'Set as Target Career'}
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      setTargetCareer(selectedCareer.id);
                      setActiveNav('assessment');
                    }}
                    className="btn-secondary text-xs"
                  >
                    <Award className="h-3.5 w-3.5 text-sky-400" />
                    Take Assessment
                  </button>
                  <button
                    onClick={() => {
                      setTargetCareer(selectedCareer.id);
                      setActiveNav('skill-gap');
                    }}
                    className="btn-secondary text-xs"
                  >
                    View Skill Gaps
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
