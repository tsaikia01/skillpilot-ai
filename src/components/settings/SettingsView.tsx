import React, { useState } from 'react';
import {
  Check,
  Copy,
  Link2,
  RotateCcw,
  Save,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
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
    savedProfiles,
    updateProfile,
    setShowLanding,
    switchUserProfile,
    startNewUserProfile,
    deleteUserProfile,
    getPersonalShareLink,
    notify,
    resetAllData,
  } = useApp();

  const [name, setName] = useState(state.profile.name);
  const [email, setEmail] = useState(state.profile.email);
  const [educationLevel, setEducationLevel] = useState<EducationLevel>(state.profile.educationLevel);
  const [weeklyHours, setWeeklyHours] = useState(state.profile.weeklyHours);
  const [interests, setInterests] = useState<string[]>(state.profile.interests);
  const [careerGoals, setCareerGoals] = useState(state.profile.careerGoals);
  const [skills, setSkills] = useState<UserSkill[]>(state.profile.skills);
  const [generatedLink, setGeneratedLink] = useState('');
  const [copying, setCopying] = useState(false);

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

  const handleGenerateAndCopyLink = async () => {
    setCopying(true);
    try {
      const link = await getPersonalShareLink();
      setGeneratedLink(link);
      await navigator.clipboard.writeText(link);
      notify(
        'success',
        'Personal link copied!',
        'Open this link on any browser or device to load your exact personalized workspace.'
      );
    } catch {
      notify('info', 'Personal link generated', 'Copy the URL shown in the box below.');
    } finally {
      setCopying(false);
    }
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
              placeholder="Your full name"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-field"
              placeholder="you@university.edu"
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
          <div className="flex max-h-40 flex-wrap gap-1.5 overflow-y-auto rounded-xl border border-white/[0.06] bg-navy-900/70 p-3">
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

      {/* Personal Link, Multi-User Switcher & Workspace Controls */}
      <div className="space-y-6 lg:col-span-5">
        {/* Personal Portable Link */}
        <div className="glass-card space-y-3 p-6">
          <div className="flex items-center gap-2.5">
            <Link2 className="h-5 w-5 text-ember-400" />
            <h3 className="text-base font-bold text-white">Your Personal Workspace Link</h3>
          </div>
          <p className="text-xs leading-relaxed text-slate-400">
            Anyone opening the main site URL gets their own separate data. Bookmark or copy your
            personal link below to open <strong className="text-slate-200">your exact profile, skills, and roadmap</strong> on any browser or device.
          </p>

          <button
            type="button"
            onClick={handleGenerateAndCopyLink}
            disabled={copying}
            className="btn-primary w-full text-xs"
          >
            <Copy className="h-3.5 w-3.5" />
            {copying ? 'Generating Link...' : 'Copy My Personal Link'}
          </button>

          {generatedLink && (
            <input
              type="text"
              readOnly
              value={generatedLink}
              onFocus={(e) => e.target.select()}
              className="input-field font-mono text-[11px] text-ember-200"
            />
          )}
        </div>

        {/* Multi-User Profile Switcher */}
        <div className="glass-card space-y-3 p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-sky-400" />
              <h3 className="text-base font-bold text-white">User Profiles</h3>
            </div>
            <button
              type="button"
              onClick={startNewUserProfile}
              className="inline-flex items-center gap-1 rounded-lg border border-sky-500/35 bg-sky-500/10 px-2.5 py-1 text-xs font-semibold text-sky-300 hover:bg-sky-500/20"
            >
              <UserPlus className="h-3.5 w-3.5" />
              New User
            </button>
          </div>

          <p className="text-xs text-slate-400">
            Each profile keeps isolated assessments, roadmaps, and mentor history.
          </p>

          <div className="space-y-2">
            {savedProfiles.map((prof) => {
              const isCurrent = prof.userId === state.profile.userId;
              return (
                <div
                  key={prof.userId}
                  className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-xs ${
                    isCurrent
                      ? 'border-ember-500/45 bg-ember-500/10'
                      : 'border-white/[0.07] bg-navy-900/70'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => !isCurrent && switchUserProfile(prof.userId)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <p className="truncate font-semibold text-white">
                      {prof.name} {isCurrent && <span className="text-ember-400">(Active)</span>}
                    </p>
                    <p className="truncate text-[11px] text-slate-400">
                      {prof.targetCareerTitle}
                    </p>
                  </button>
                  {savedProfiles.length > 1 && (
                    <button
                      type="button"
                      onClick={() => deleteUserProfile(prof.userId)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/15 hover:text-rose-300"
                      title="Delete profile"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Workspace Controls */}
        <div className="glass-card space-y-3 p-6">
          <h3 className="text-base font-bold text-white">Workspace Controls</h3>
          <button onClick={() => setShowLanding(true)} className="btn-secondary w-full text-xs">
            View Landing Page & Onboarding Wizard
          </button>

          <button
            onClick={resetAllData}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/20"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Delete Current Profile Data
          </button>
        </div>
      </div>
    </div>
  );
};
