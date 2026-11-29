import React, { useState } from 'react';
import {
  Check,
  RotateCcw,
  Save,
  UserCheck,
} from 'lucide-react';
import { COMMON_SKILLS, INTEREST_OPTIONS } from '../../data/catalog';
import { useApp } from '../../context/AppContext';
import { EducationLevel, UserSkill } from '../../types';

const EDUCATION_LEVELS: EducationLevel[] = [
  'High School',
  'Undergraduate',
  'Graduate',
  'Bootcamp / Self-Taught',
  'Career Switcher',
];

export const SettingsView: React.FC = () => {
  const {
    state,
    updateProfile,
    setShowLanding,
    resetAllData,
  } = useApp();

  const [name, setName] = useState(state.profile.name);
  const [email, setEmail] = useState(state.profile.email);
  const [educationLevel, setEducationLevel] = useState<EducationLevel>(state.profile.educationLevel);
  const [weeklyHours, setWeeklyHours] = useState(state.profile.weeklyHours);
  const [interests, setInterests] = useState<string[]>(state.profile.interests);
  const [careerGoals, setCareerGoals] = useState(state.profile.careerGoals);
  const [skills, setSkills] = useState<UserSkill[]>(state.profile.skills);

  const toggleInterest = (label: string) => {
    setInterests((prev) =>
      prev.includes(label) ? prev.filter((i) => i !== label) : [...prev, label]
    );
  };

  const toggleSkill = (skillName: string) => {
    setSkills((prev) => {
      if (prev.some((s) => s.name === skillName)) {
        return prev.filter((s) => s.name !== skillName);
      }
      return [...prev, { name: skillName, level: 40, source: 'onboarding' }];
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name: name.trim() || 'Student Explorer',
      email: email.trim(),
      educationLevel,
      weeklyHours: Number(weeklyHours) || 10,
      interests: interests.length > 0 ? interests : ['AI & Machine Learning'],
      careerGoals: careerGoals.trim(),
      skills,
    });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Profile Form */}
      <form onSubmit={handleSave} className="glass-card space-y-5 p-6 lg:col-span-7">
        <div className="flex items-center gap-2.5">
          <UserCheck className="h-5 w-5 text-ember-400" />
          <h2 className="text-lg font-bold text-white">Profile & Learning Preferences</h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-field"
              placeholder="Alex Rivera"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-field"
              placeholder="alex@university.edu"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
              Education Level
            </label>
            <select
              value={educationLevel}
              onChange={(e) => setEducationLevel(e.target.value as EducationLevel)}
              className="input-field"
            >
              {EDUCATION_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
              Weekly Learning Hours ({weeklyHours} hrs/wk)
            </label>
            <input
              type="range"
              min={3}
              max={35}
              step={1}
              value={weeklyHours}
              onChange={(e) => setWeeklyHours(Number(e.target.value))}
              className="mt-3 h-2 w-full cursor-pointer accent-ember-500"
            />
          </div>
        </div>

        <div>
          <label className="mb-2 block text-xs font-semibold text-slate-300">
            Career Interests (Multi-Select)
          </label>
          <div className="flex flex-wrap gap-2">
            {INTEREST_OPTIONS.map((opt) => {
              const active = interests.includes(opt.label);
              return (
                <button
                  type="button"
                  key={opt.label}
                  onClick={() => toggleInterest(opt.label)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                    active
                      ? 'border-ember-500 bg-ember-500/20 text-white'
                      : 'border-white/10 bg-navy-900 text-slate-300 hover:border-white/20'
                  }`}
                >
                  {active && <Check className="h-3 w-3 text-ember-400" />}
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="mb-2 block text-xs font-semibold text-slate-300">
            Tracked Skills
          </label>
          <div className="flex max-h-36 flex-wrap gap-1.5 overflow-y-auto rounded-xl border border-white/[0.06] bg-navy-900/70 p-3">
            {COMMON_SKILLS.map((sk) => {
              const active = skills.some((s) => s.name === sk);
              return (
                <button
                  type="button"
                  key={sk}
                  onClick={() => toggleSkill(sk)}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
                    active
                      ? 'border-ember-500 bg-ember-500/20 text-ember-200'
                      : 'border-white/10 bg-navy-850 text-slate-400 hover:text-white'
                  }`}
                >
                  {active ? '✓ ' : '+ '}
                  {sk}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-300">Career Goals</label>
          <textarea
            rows={3}
            value={careerGoals}
            onChange={(e) => setCareerGoals(e.target.value)}
            className="input-field resize-none"
            placeholder="Describe your target role and timeline..."
          />
        </div>

        <button type="submit" className="btn-primary">
          <Save className="h-4 w-4" />
          Save Profile Changes
        </button>
      </form>

      {/* Workspace Controls */}
      <div className="space-y-6 lg:col-span-5">
        <div className="glass-card space-y-3 p-6">
          <h3 className="text-base font-bold text-white">Workspace Controls</h3>
          <p className="text-xs text-slate-400">
            Re-run your guided onboarding wizard or clear saved local progress to start fresh.
          </p>

          <button onClick={() => setShowLanding(true)} className="btn-secondary w-full text-xs">
            View Landing Page & Onboarding Wizard
          </button>

          <button
            onClick={resetAllData}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/20"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset All Progress
          </button>
        </div>
      </div>
    </div>
  );
};
