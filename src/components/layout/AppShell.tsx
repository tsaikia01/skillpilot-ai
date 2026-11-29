import React, { useState } from 'react';
import {
  Award,
  BarChart3,
  Bot,
  Compass,
  FolderKanban,
  LayoutDashboard,
  Link2,
  Map,
  Menu,
  Rocket,
  Settings,
  Target,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { NavSection } from '../../types';
import { calculateRoadmapProgress } from '../../utils/calculations';

const NAV_ITEMS: { id: NavSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'careers', label: 'Explore Careers', icon: Compass },
  { id: 'assessment', label: 'Skill Assessment', icon: Award },
  { id: 'skill-gap', label: 'Skill Gap Analysis', icon: BarChart3 },
  { id: 'roadmap', label: 'My Roadmap', icon: Map },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'mentor', label: 'AI Career Mentor', icon: Bot },
  { id: 'settings', label: 'Profile and Settings', icon: Settings },
];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    state,
    targetCareer,
    setActiveNav,
    setShowLanding,
    getPersonalShareLink,
    notify,
  } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleCopyPersonalLink = async () => {
    try {
      const link = await getPersonalShareLink();
      await navigator.clipboard.writeText(link);
      notify(
        'success',
        'Personal workspace link copied!',
        'Opening this link on any browser or device loads your personal data.'
      );
    } catch {
      notify('info', 'View link in Settings', 'Open Profile & Settings to copy your personal link.');
      setActiveNav('settings');
    }
  };

  const roadmapProgress = calculateRoadmapProgress(state.roadmap);

  const handleNavClick = (id: NavSection) => {
    setActiveNav(id);
    setMobileOpen(false);
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between border-r border-white/[0.07] bg-navy-900/95 px-3.5 py-5">
      <div>
        {/* Brand */}
        <button
          onClick={() => setShowLanding(true)}
          className="group mb-6 flex w-full items-center gap-3 rounded-xl px-2 py-1.5 text-left transition hover:bg-white/[0.04]"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-ember-400 to-ember-600 text-white shadow-glow">
            <Rocket className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-base font-bold tracking-tight text-white">SkillPilot</span>
              <span className="rounded bg-ember-500/20 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-ember-400">
                AI
              </span>
            </div>
            <p className="text-[11px] text-slate-400">Personal Career Mentor</p>
          </div>
        </button>

        {/* Active Target Career Pill */}
        <div className="mb-5 rounded-xl border border-white/[0.07] bg-navy-850/90 p-3">
          <div className="flex items-center justify-between text-[11px] font-medium uppercase tracking-wider text-slate-400">
            <span className="flex items-center gap-1">
              <Target className="h-3.5 w-3.5 text-ember-400" /> Target Role
            </span>
            <button
              onClick={() => handleNavClick('careers')}
              className="text-ember-400 hover:text-ember-300"
            >
              Switch
            </button>
          </div>
          <p className="mt-1 truncate text-sm font-semibold text-white">{targetCareer.title}</p>
          {state.roadmap && (
            <div className="mt-2.5">
              <div className="mb-1 flex justify-between text-[11px] text-slate-400">
                <span>Roadmap</span>
                <span className="font-mono text-ember-300">{roadmapProgress.percentage}%</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-navy-950">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-ember-500 to-ember-400 transition-all duration-500"
                  style={{ width: `${roadmapProgress.percentage}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="space-y-1" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = state.activeNav === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                  active
                    ? 'bg-gradient-to-r from-ember-500/20 to-ember-500/5 text-white ring-1 ring-ember-500/35'
                    : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-100'
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-ember-400' : 'text-slate-400'}`} />
                <span className="truncate">{item.label}</span>
                {item.id === 'mentor' && (
                  <span className="ml-auto rounded-full bg-ember-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-ember-300">
                    AI
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom User Card */}
      <div className="mt-6 border-t border-white/[0.07] pt-4">
        <div className="flex items-center gap-3 rounded-xl bg-navy-850/80 px-3 py-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-sky-500/30 to-ember-500/30 text-xs font-bold text-white ring-1 ring-white/10">
            {(state.profile.name || 'SP').slice(0, 2).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-white">
              {state.profile.name || 'Student Explorer'}
            </p>
            <p className="truncate text-[11px] text-slate-400">
              {state.profile.educationLevel} · {state.profile.weeklyHours}h/wk
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-navy-950 text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:sticky lg:top-0 lg:block lg:h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-50 h-full w-72 max-w-[85vw]">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
              aria-label="Close navigation"
            >
              <X className="h-5 w-5" />
            </button>
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/[0.06] bg-navy-950/85 px-4 py-3 backdrop-blur-xl sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-xl border border-white/10 bg-navy-850 p-2 text-slate-300 hover:text-white lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-base font-bold text-white sm:text-lg">
                {NAV_ITEMS.find((n) => n.id === state.activeNav)?.label || 'Dashboard'}
              </h1>
              <p className="hidden text-xs text-slate-400 sm:block">
                Target Path: <span className="text-slate-200">{targetCareer.title}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={handleCopyPersonalLink}
              title="Copy your personal link to open your data on any device"
              className="inline-flex items-center gap-1.5 rounded-xl border border-ember-500/35 bg-ember-500/10 px-3 py-1.5 text-xs font-medium text-ember-300 transition hover:bg-ember-500/20"
            >
              <Link2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">My Personal Link</span>
            </button>
            <button
              onClick={() => setActiveNav('mentor')}
              className="hidden items-center gap-1.5 rounded-xl border border-white/10 bg-navy-850 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-ember-500/40 hover:text-white sm:inline-flex"
            >
              <Bot className="h-3.5 w-3.5 text-ember-400" />
              Ask Mentor
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="animate-fade-in">{children}</div>
        </main>
      </div>
    </div>
  );
};
