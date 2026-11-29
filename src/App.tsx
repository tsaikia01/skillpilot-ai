import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { AppShell } from './components/layout/AppShell';
import { LandingAndOnboarding } from './components/onboarding/LandingAndOnboarding';
import { DashboardView } from './components/dashboard/DashboardView';
import { CareersView } from './components/careers/CareersView';
import { AssessmentView } from './components/assessment/AssessmentView';
import { SkillGapView } from './components/skillgap/SkillGapView';
import { RoadmapView } from './components/roadmap/RoadmapView';
import { ProjectsView } from './components/projects/ProjectsView';
import { MentorView } from './components/mentor/MentorView';
import { SettingsView } from './components/settings/SettingsView';
import { ToastContainer } from './components/ui/ToastContainer';
import { ErrorBoundary } from './components/ui/ErrorBoundary';

const MainWorkspace: React.FC = () => {
  const { state } = useApp();

  if (state.showLanding || !state.profile.onboardingCompleted) {
    return <LandingAndOnboarding />;
  }

  const renderSection = () => {
    switch (state.activeNav) {
      case 'dashboard':
        return <DashboardView />;
      case 'careers':
        return <CareersView />;
      case 'assessment':
        return <AssessmentView />;
      case 'skill-gap':
        return <SkillGapView />;
      case 'roadmap':
        return <RoadmapView />;
      case 'projects':
        return <ProjectsView />;
      case 'mentor':
        return <MentorView />;
      case 'settings':
        return <SettingsView />;
      default:
        return <DashboardView />;
    }
  };

  return <AppShell>{renderSection()}</AppShell>;
};

export function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <MainWorkspace />
        <ToastContainer />
      </AppProvider>
    </ErrorBoundary>
  );
}

export default App;
