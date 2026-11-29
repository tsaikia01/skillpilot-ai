import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BarChart3,
  Bot,
  Check,
  Compass,
  FolderKanban,
  Map,
  Rocket,
  Sparkles,
} from 'lucide-react';
import { CAREER_CATALOG, COMMON_SKILLS, INTEREST_OPTIONS } from '../../data/catalog';
import { useApp } from '../../context/AppContext';
import { EducationLevel, UserSkill } from '../../types';

const EDUCATION_LEVELS: EducationLevel[] = [
  'High School',
  'Undergraduate',
  'Graduate',
  'Bootcamp / Self-Taught',
  'Career Switcher',
];

const HOURS_OPTIONS = [
  { value: 5, label: '5 hrs / week', desc: 'Light steady pace' },
  { value: 10, label: '10 hrs / week', desc: 'Balanced student pace' },
  { value: 15, label: '15 hrs / week', desc: 'Accelerated growth' },
  { value: 20, label: '20+ hrs / week', desc: 'Intensive bootcamp pace' },
];

export const LandingAndOnboarding: React.FC = () => {
  const { state, completeOnboarding, setShowLanding } = useApp();
  const [mode, setMode] = useState<'landing' | 'onboarding'>('landing');
  const [step, setStep] = useState<1 | 2 | 3>(1);

  const [name, setName] = useState(state.profile.name || '');
  const [email, setEmail] = useState(state.profile.email || '');
  const [educationLevel, setEducationLevel] = useState<EducationLevel>(state.profile.educationLevel);
  const [weeklyHours, setWeeklyHours] = useState<number>(state.profile.weeklyHours || 10);
  const [interests, setInterests] = useState<string[]>(state.profile.interests);
  const [skills, setSkills] = useState<UserSkill[]>(state.profile.skills);
  const [careerGoals, setCareerGoals] = useState(
    state.profile.careerGoals || ''
  );
  const [skillFilter, setSkillFilter] = useState('');
  const [error, setError] = useState('');

  const toggleInterest = (label: string) => {
    setError('');
    setInterests((prev) =>
      prev.includes(label) ? prev.filter((item) => item !== label) : [...prev, label]
    );
  };

  const toggleSkill = (skillName: string) => {
    setSkills((prev) => {
      const exists = prev.some((s) => s.name === skillName);
      if (exists) return prev.filter((s) => s.name !== skillName);
      return [...prev, { name: skillName, level: 40, source: 'onboarding' }];
    });
  };

  const updateSkillLevel = (skillName: string, level: number) => {
    setSkills((prev) => prev.map((s) => (s.name === skillName ? { ...s, level } : s)));
  };

  const handleNextStep = () => {
    if (step === 1) {
      if (!name.trim()) {
        setError('Please enter your name so SkillPilot AI can personalize your mentor experience.');
        return;
      }
      setError('');
      setStep(2);
      return;
    }

    if (step === 2) {
      if (interests.length === 0) {
        setError('Select at least one career interest area to continue.');
        return;
      }
      setError('');
      setStep(3);
    }
  };

  const handleFinish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!careerGoals.trim()) {
      setError('Add a short career goal (e.g., "Land an AI Engineering internship in 3 months").');
      return;
    }

    // Pick best initial target career matching user's selected interests
    const primaryInterest = INTEREST_OPTIONS.find((opt) => interests.includes(opt.label));
    const matchedCareer =
      CAREER_CATALOG.find((c) => c.category === primaryInterest?.category) || CAREER_CATALOG[0];

    completeOnboarding(
      {
        name: name.trim(),
        email: email.trim(),
        educationLevel,
        weeklyHours,
        interests,
        careerGoals: careerGoals.trim(),
        skills,
        onboardingCompleted: true,
      },
      matchedCareer.id
    );
  };

  if (mode === 'landing') {
    return (
      <div className="min-h-screen bg-navy-950 bg-hero-grid text-slate-100">
        {/* Top Navbar */}
        <header className="mx-auto flex max-w-7xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-ember-400 to-ember-600 text-white shadow-glow">
              <Rocket className="h-5 w-5" />
            </div>
            <div>
              <span className="text-lg font-extrabold tracking-tight text-white">
                SkillPilot <span className="text-ember-400">AI</span>
              </span>
              <p className="text-[11px] text-slate-400">Career Intelligence Platform</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {state.profile.onboardingCompleted && (
              <button onClick={() => setShowLanding(false)} className="btn-secondary text-xs sm:text-sm">
                Return to Dashboard
              </button>
            )}
            <button onClick={() => setMode('onboarding')} className="btn-primary text-xs sm:text-sm">
              Start Onboarding
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* Hero */}
        <section className="mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6 lg:px-8 lg:pt-14">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-ember-500/30 bg-ember-500/10 px-3.5 py-1.5 text-xs font-semibold text-ember-300">
                <Sparkles className="h-3.5 w-3.5" />
                Personal AI Career Mentor & Learning Intelligence
              </div>

              <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
                Turn career uncertainty into a{' '}
                <span className="bg-gradient-to-r from-ember-400 via-amber-300 to-ember-500 bg-clip-text text-transparent">
                  12-week AI roadmap.
                </span>
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                SkillPilot AI helps students and beginners discover matching tech careers, benchmark
                real skills with interactive assessments, pinpoint missing gaps, and build
                portfolio-ready projects step by step.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <button onClick={() => setMode('onboarding')} className="btn-primary px-6 py-3 text-base">
                  Begin Guided Onboarding
                  <ArrowRight className="h-4 w-4" />
                </button>
                {state.profile.onboardingCompleted && (
                  <button
                    onClick={() => setShowLanding(false)}
                    className="btn-secondary px-5 py-3 text-base"
                  >
                    Open My Dashboard
                  </button>
                )}
              </div>

              <div className="mt-8 grid grid-cols-3 gap-4 border-t border-white/[0.08] pt-6 sm:max-w-lg">
                <div>
                  <p className="font-mono text-2xl font-bold text-white">7</p>
                  <p className="text-xs text-slate-400">Career Domains</p>
                </div>
                <div>
                  <p className="font-mono text-2xl font-bold text-ember-400">12-Wk</p>
                  <p className="text-xs text-slate-400">Adaptive Roadmaps</p>
                </div>
                <div>
                  <p className="font-mono text-2xl font-bold text-sky-400">100%</p>
                  <p className="text-xs text-slate-400">Personalized to You</p>
                </div>
              </div>
            </div>

            {/* Right Interactive Workflow Blueprint */}
            <div className="lg:col-span-5">
              <div className="glass-card relative overflow-hidden p-6">
                <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-ember-500/15 blur-2xl" />
                <div className="relative space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-ember-400">
                      How SkillPilot AI Works
                    </span>
                    <span className="rounded-full bg-ember-500/15 px-2.5 py-0.5 text-[11px] font-medium text-ember-300">
                      5-Step Mentorship Flow
                    </span>
                  </div>

                  <div className="rounded-xl border border-white/[0.07] bg-navy-900/90 p-4">
                    <p className="text-xs text-slate-400">Built Around Your Profile</p>
                    <p className="mt-0.5 text-base font-bold text-white">
                      Every score, gap & milestone adapts to your inputs
                    </p>
                    <p className="mt-1.5 text-xs text-slate-400">
                      No preset dummy profiles—start onboarding to unlock your custom career
                      command center.
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    {[
                      { icon: Compass, label: '1. Share Interests, Skills & Weekly Hours' },
                      { icon: Award, label: '2. Benchmark Skills via Interactive Assessment' },
                      { icon: BarChart3, label: '3. Uncover Priority Gaps for Your Target Role' },
                      { icon: Map, label: '4. Generate Your Personalized 12-Week Roadmap' },
                      { icon: FolderKanban, label: '5. Build Portfolio Projects with AI Mentor' },
                    ].map((row) => (
                      <div
                        key={row.label}
                        className="flex items-center gap-3 rounded-xl border border-white/[0.05] bg-navy-900/60 px-3.5 py-2.5 text-xs"
                      >
                        <row.icon className="h-4 w-4 shrink-0 text-ember-400" />
                        <span className="flex-1 text-slate-200">{row.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Feature Pillars */}
          <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: Compass,
                title: 'AI Career Discovery',
                desc: 'Explore AI/ML, Software Dev, Data Science, Design, Cybersecurity, Robotics, and Business with personalized fit scores.',
              },
              {
                icon: Award,
                title: 'Interactive Assessments',
                desc: 'Diagnostic quizzes score your answers into Beginner, Intermediate, and Advanced tiers with visual charts.',
              },
              {
                icon: BarChart3,
                title: 'Skill Gap Intelligence',
                desc: 'Compare your current profile against target role requirements and learn exactly why top gaps matter.',
              },
              {
                icon: Map,
                title: '12-Week AI Roadmap',
                desc: 'Weekly & monthly milestones paced to your schedule—with topics, resources, exercises, and mini-projects.',
              },
              {
                icon: FolderKanban,
                title: 'Linked Portfolio Projects',
                desc: 'Difficulty-tiered projects connected straight to the roadmap week where you gain those skills.',
              },
              {
                icon: Bot,
                title: 'Personal AI Career Mentor',
                desc: 'Context-aware AI mentor ready to unblock study weeks, explain concepts, and prep interviews.',
              },
            ].map((feat) => (
              <div key={feat.title} className="glass-card-hover p-5">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-ember-500/15 text-ember-400">
                  <feat.icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-white">{feat.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{feat.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  const filteredSkills = COMMON_SKILLS.filter((s) =>
    s.toLowerCase().includes(skillFilter.trim().toLowerCase())
  );

  return (
    <div className="min-h-screen bg-navy-950 bg-hero-grid px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-3xl">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <button
            onClick={() => setMode('landing')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Overview
          </button>
          <span className="text-xs text-slate-400">Personalized Setup</span>
        </div>

        {/* Stepper Card */}
        <div className="glass-card p-6 sm:p-8">
          <div className="mb-6 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-ember-400">
                Onboarding · Step {step} of 3
              </p>
              <h2 className="mt-1 text-2xl font-bold text-white">
                {step === 1 && 'Tell us about your learning profile'}
                {step === 2 && 'Choose your career interests'}
                {step === 3 && 'Current skills & career goals'}
              </h2>
            </div>
            <div className="flex gap-1.5">
              {[1, 2, 3].map((s) => (
                <div
                  key={s}
                  className={`h-2 w-8 rounded-full transition-all ${
                    s <= step ? 'bg-ember-500' : 'bg-navy-800'
                  }`}
                />
              ))}
            </div>
          </div>

          {error && (
            <div className="mb-5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
              {error}
            </div>
          )}

          {step === 1 && (
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Alex Rivera"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                    Email (Optional)
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="alex@university.edu"
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-300">
                  Current Education / Background
                </label>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {EDUCATION_LEVELS.map((lvl) => (
                    <button
                      type="button"
                      key={lvl}
                      onClick={() => setEducationLevel(lvl)}
                      className={`rounded-xl border px-3 py-2.5 text-left text-xs font-medium transition ${
                        educationLevel === lvl
                          ? 'border-ember-500 bg-ember-500/15 text-white'
                          : 'border-white/10 bg-navy-900/70 text-slate-300 hover:border-white/20'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-300">
                  Weekly Learning Availability
                </label>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {HOURS_OPTIONS.map((opt) => (
                    <button
                      type="button"
                      key={opt.value}
                      onClick={() => setWeeklyHours(opt.value)}
                      className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left transition ${
                        weeklyHours === opt.value
                          ? 'border-ember-500 bg-ember-500/15 text-white'
                          : 'border-white/10 bg-navy-900/70 text-slate-300 hover:border-white/20'
                      }`}
                    >
                      <div>
                        <p className="text-sm font-semibold">{opt.label}</p>
                        <p className="text-xs text-slate-400">{opt.desc}</p>
                      </div>
                      {weeklyHours === opt.value && <Check className="h-4 w-4 text-ember-400" />}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button type="button" onClick={handleNextStep} className="btn-primary">
                  Continue to Interests
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <p className="text-sm text-slate-400">
                Select one or more fields that excite you. We’ll personalize career recommendations
                and assessments around your choices.
              </p>

              <div className="grid gap-3 sm:grid-cols-2">
                {INTEREST_OPTIONS.map((opt) => {
                  const selected = interests.includes(opt.label);
                  return (
                    <button
                      type="button"
                      key={opt.label}
                      onClick={() => toggleInterest(opt.label)}
                      className={`flex items-start gap-3 rounded-xl border p-4 text-left transition ${
                        selected
                          ? 'border-ember-500 bg-ember-500/15'
                          : 'border-white/10 bg-navy-900/70 hover:border-white/20'
                      }`}
                    >
                      <div
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                          selected
                            ? 'border-ember-500 bg-ember-500 text-white'
                            : 'border-white/20 bg-navy-950'
                        }`}
                      >
                        {selected && <Check className="h-3.5 w-3.5" />}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-white">{opt.label}</p>
                        <p className="mt-0.5 text-xs text-slate-400">{opt.description}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between pt-2">
                <button type="button" onClick={() => setStep(1)} className="btn-secondary">
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </button>
                <button type="button" onClick={handleNextStep} className="btn-primary">
                  Continue to Skills
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <form onSubmit={handleFinish} className="space-y-5">
              <div>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-semibold text-slate-300">
                    Select Your Existing Skills (Optional · {skills.length} selected)
                  </label>
                  <input
                    type="text"
                    value={skillFilter}
                    onChange={(e) => setSkillFilter(e.target.value)}
                    placeholder="Search or add custom skill..."
                    className="w-56 rounded-lg border border-white/10 bg-navy-900 px-2.5 py-1 text-xs text-slate-200 placeholder-slate-500 focus:border-ember-500 focus:outline-none"
                  />
                </div>

                <div className="flex max-h-52 flex-wrap gap-2 overflow-y-auto rounded-xl border border-white/[0.07] bg-navy-900/60 p-3">
                  {filteredSkills.map((skillName) => {
                    const active = skills.some((s) => s.name === skillName);
                    return (
                      <button
                        type="button"
                        key={skillName}
                        onClick={() => toggleSkill(skillName)}
                        className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                          active
                            ? 'border-ember-500 bg-ember-500/20 text-ember-200'
                            : 'border-white/10 bg-navy-850 text-slate-300 hover:border-white/25'
                        }`}
                      >
                        {active ? '✓ ' : '+ '}
                        {skillName}
                      </button>
                    );
                  })}
                  {skillFilter.trim() &&
                    !COMMON_SKILLS.some(
                      (s) => s.toLowerCase() === skillFilter.trim().toLowerCase()
                    ) &&
                    !skills.some(
                      (s) => s.name.toLowerCase() === skillFilter.trim().toLowerCase()
                    ) && (
                      <button
                        type="button"
                        onClick={() => {
                          toggleSkill(skillFilter.trim());
                          setSkillFilter('');
                        }}
                        className="rounded-lg border border-dashed border-ember-500/60 bg-ember-500/10 px-2.5 py-1 text-xs font-semibold text-ember-300 hover:bg-ember-500/20"
                      >
                        + Add &ldquo;{skillFilter.trim()}&rdquo;
                      </button>
                    )}
                </div>
              </div>

              {skills.length > 0 && (
                <div className="space-y-2.5 rounded-xl border border-white/[0.07] bg-navy-900/50 p-4">
                  <p className="text-xs font-semibold text-slate-300">
                    Rate Your Current Comfort Level
                  </p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {skills.map((skill) => (
                      <div key={skill.name} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="truncate font-medium text-slate-200">{skill.name}</span>
                          <span className="font-mono text-ember-300">{skill.level}%</span>
                        </div>
                        <input
                          type="range"
                          min={10}
                          max={95}
                          step={5}
                          value={skill.level}
                          onChange={(e) => updateSkillLevel(skill.name, Number(e.target.value))}
                          className="h-1.5 w-full cursor-pointer accent-ember-500"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                  Your Primary Career Goal *
                </label>
                <textarea
                  rows={3}
                  value={careerGoals}
                  onChange={(e) => setCareerGoals(e.target.value)}
                  placeholder="e.g., Land an AI Engineering internship and build 3 practical ML/LLM portfolio projects in 12 weeks."
                  className="input-field resize-none"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <button type="button" onClick={() => setStep(2)} className="btn-secondary">
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </button>
                <button type="submit" className="btn-primary px-6">
                  Complete Setup & Open Dashboard
                  <Sparkles className="h-4 w-4" />
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
