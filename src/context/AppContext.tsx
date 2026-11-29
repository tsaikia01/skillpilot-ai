import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  buildPersonalizedProjectsForCareer,
  CAREER_CATALOG,
} from '../data/catalog';
import { AiHealthStatus, fetchAiHealth } from '../services/aiService';
import {
  AppState,
  AssessmentResult,
  CareerPath,
  LearningRoadmap,
  MentorMessage,
  NavSection,
  ProjectRecommendation,
  RoadmapMilestone,
  ToastNotification,
  UserProfile,
} from '../types';

const STORAGE_KEY = 'skillpilot_ai_state_v2';

const DEFAULT_PROFILE: UserProfile = {
  name: '',
  email: '',
  educationLevel: 'Undergraduate',
  weeklyHours: 10,
  interests: [],
  careerGoals: '',
  skills: [],
  onboardingCompleted: false,
};

function createInitialState(): AppState {
  return {
    showLanding: true,
    activeNav: 'dashboard',
    profile: DEFAULT_PROFILE,
    targetCareerId: 'ai-ml-engineer',
    careerAiSummary: '',
    careerAiRecommendations: {},
    assessmentHistory: [],
    gapAiInsight: null,
    roadmap: null,
    projects: [],
    mentorMessages: [],
  };
}

interface AppContextValue {
  state: AppState;
  aiHealth: AiHealthStatus;
  targetCareer: CareerPath;
  toasts: ToastNotification[];
  notify: (type: ToastNotification['type'], title: string, message?: string) => void;
  dismissToast: (id: string) => void;
  setActiveNav: (nav: NavSection) => void;
  setShowLanding: (show: boolean) => void;
  completeOnboarding: (profile: UserProfile, suggestedCareerId?: string) => void;
  updateProfile: (partial: Partial<UserProfile>) => void;
  setTargetCareer: (careerId: string) => void;
  setCareerAiResults: (summary: string, recommendations: AppState['careerAiRecommendations']) => void;
  recordAssessment: (result: AssessmentResult) => void;
  setGapAiInsight: (insight: AppState['gapAiInsight']) => void;
  setRoadmap: (roadmap: LearningRoadmap) => void;
  toggleMilestoneStatus: (week: number) => void;
  addProjects: (projects: ProjectRecommendation[]) => void;
  updateProjectStatus: (projectId: string, status: ProjectRecommendation['status']) => void;
  appendMentorMessages: (messages: MentorMessage[]) => void;
  updateMentorMessage: (id: string, content: string, mode?: 'gemini' | 'demo') => void;
  resetAllData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<AppState>;
        return {
          ...createInitialState(),
          ...parsed,
        };
      }
    } catch {
      // Ignore corrupt localStorage and start fresh
    }
    return createInitialState();
  });

  const [aiHealth, setAiHealth] = useState<AiHealthStatus>({
    status: 'checking',
    aiMode: 'demo',
    model: 'gemini-2.5-flash',
  });

  const [toasts, setToasts] = useState<ToastNotification[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    fetchAiHealth().then(setAiHealth);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (type: ToastNotification['type'], title: string, message?: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, type, title, message }]);
      setTimeout(() => {
        dismissToast(id);
      }, 4200);
    },
    [dismissToast]
  );

  const targetCareer = useMemo(
    () => CAREER_CATALOG.find((c) => c.id === state.targetCareerId) || CAREER_CATALOG[0],
    [state.targetCareerId]
  );

  const setActiveNav = useCallback((nav: NavSection) => {
    setState((prev) => ({ ...prev, activeNav: nav, showLanding: false }));
  }, []);

  const setShowLanding = useCallback((show: boolean) => {
    setState((prev) => ({ ...prev, showLanding: show }));
  }, []);

  const completeOnboarding = useCallback(
    (profile: UserProfile, suggestedCareerId?: string) => {
      const chosenId = suggestedCareerId || CAREER_CATALOG[0].id;
      const chosenCareer = CAREER_CATALOG.find((c) => c.id === chosenId) || CAREER_CATALOG[0];
      const completedProfile: UserProfile = { ...profile, onboardingCompleted: true };
      const personalizedProjects = buildPersonalizedProjectsForCareer(chosenCareer, completedProfile);

      setState((prev) => ({
        ...prev,
        showLanding: false,
        activeNav: 'dashboard',
        profile: completedProfile,
        targetCareerId: chosenCareer.id,
        gapAiInsight: null,
        roadmap: null,
        projects: personalizedProjects,
        mentorMessages: [
          {
            id: `mentor-welcome-${Date.now()}`,
            role: 'assistant',
            content: `Welcome, **${completedProfile.name}**! Based on your interests (${completedProfile.interests.join(', ')}) and **${completedProfile.weeklyHours} hrs/week** availability, your workspace is personalized for **${chosenCareer.title}**.\n\nNext recommended step: take a **Skill Assessment** to benchmark your exact proficiency, or generate your **12-Week Personalized Roadmap**!`,
            timestamp: new Date().toISOString(),
          },
        ],
      }));
      notify('success', 'Profile personalized!', `Workspace tailored for ${chosenCareer.title}.`);
    },
    [notify]
  );

  const updateProfile = useCallback(
    (partial: Partial<UserProfile>) => {
      setState((prev) => ({
        ...prev,
        profile: { ...prev.profile, ...partial },
      }));
      notify('success', 'Profile saved', 'Recommendations and skill gap metrics updated.');
    },
    [notify]
  );

  const setTargetCareer = useCallback(
    (careerId: string) => {
      const career = CAREER_CATALOG.find((c) => c.id === careerId);
      setState((prev) => {
        const hasCareerProjects = prev.projects.some((p) => p.careerId === careerId);
        const nextProjects =
          career && !hasCareerProjects
            ? [...buildPersonalizedProjectsForCareer(career, prev.profile), ...prev.projects]
            : prev.projects;
        return {
          ...prev,
          targetCareerId: careerId,
          gapAiInsight: null,
          projects: nextProjects,
        };
      });
      notify('success', 'Target career updated', career ? `Now targeting ${career.title}` : undefined);
    },
    [notify]
  );

  const setCareerAiResults = useCallback(
    (summary: string, recommendations: AppState['careerAiRecommendations']) => {
      setState((prev) => ({
        ...prev,
        careerAiSummary: summary,
        careerAiRecommendations: recommendations,
      }));
    },
    []
  );

  const recordAssessment = useCallback(
    (result: AssessmentResult) => {
      setState((prev) => {
        const updatedSkills = [...prev.profile.skills];
        for (const item of result.breakdown) {
          const idx = updatedSkills.findIndex((s) => s.name.toLowerCase() === item.skill.toLowerCase());
          const blended = item.score;
          if (idx >= 0) {
            updatedSkills[idx] = {
              ...updatedSkills[idx],
              level: blended,
              source: 'assessment',
            };
          } else {
            updatedSkills.push({ name: item.skill, level: blended, source: 'assessment' });
          }
        }
        return {
          ...prev,
          profile: { ...prev.profile, skills: updatedSkills },
          assessmentHistory: [result, ...prev.assessmentHistory],
          gapAiInsight: null,
        };
      });
      notify(
        'success',
        `Assessment complete: ${result.overallScore}% (${result.overallTier})`,
        'Your verified skill proficiency and gap analysis have been updated.'
      );
    },
    [notify]
  );

  const setGapAiInsight = useCallback((insight: AppState['gapAiInsight']) => {
    setState((prev) => ({ ...prev, gapAiInsight: insight }));
  }, []);

  const setRoadmap = useCallback(
    (roadmap: LearningRoadmap) => {
      setState((prev) => ({ ...prev, roadmap }));
      notify('success', '12-Week Roadmap Generated!', `Built for ${roadmap.careerTitle}`);
    },
    [notify]
  );

  const toggleMilestoneStatus = useCallback(
    (week: number) => {
      setState((prev) => {
        if (!prev.roadmap) return prev;

        const targetMilestone = prev.roadmap.milestones.find((m) => m.week === week);
        const nextStatus: RoadmapMilestone['status'] =
          targetMilestone?.status === 'completed' ? 'pending' : 'completed';

        const milestones = prev.roadmap.milestones.map((m) =>
          m.week === week ? { ...m, status: nextStatus } : m
        );

        const updatedSkills = [...prev.profile.skills];
        if (nextStatus === 'completed' && targetMilestone?.focusSkill) {
          const idx = updatedSkills.findIndex(
            (s) => s.name.toLowerCase() === targetMilestone.focusSkill.toLowerCase()
          );
          if (idx >= 0) {
            updatedSkills[idx] = {
              ...updatedSkills[idx],
              level: Math.min(95, updatedSkills[idx].level + 6),
              source: 'roadmap',
            };
          } else {
            updatedSkills.push({
              name: targetMilestone.focusSkill,
              level: 35,
              source: 'roadmap',
            });
          }
        }

        return {
          ...prev,
          profile: { ...prev.profile, skills: updatedSkills },
          roadmap: { ...prev.roadmap, milestones },
        };
      });
      notify('success', `Week ${week} milestone updated`, 'Dashboard progress and skill readiness refreshed.');
    },
    [notify]
  );

  const addProjects = useCallback(
    (newProjects: ProjectRecommendation[]) => {
      setState((prev) => ({
        ...prev,
        projects: [...newProjects, ...prev.projects],
      }));
      notify('success', 'New AI projects added', `${newProjects.length} tailored projects added to your board.`);
    },
    [notify]
  );

  const updateProjectStatus = useCallback(
    (projectId: string, status: ProjectRecommendation['status']) => {
      setState((prev) => ({
        ...prev,
        projects: prev.projects.map((p) => (p.id === projectId ? { ...p, status } : p)),
      }));
      notify('info', 'Project status updated');
    },
    [notify]
  );

  const appendMentorMessages = useCallback((messages: MentorMessage[]) => {
    setState((prev) => ({
      ...prev,
      mentorMessages: [...prev.mentorMessages, ...messages],
    }));
  }, []);

  const updateMentorMessage = useCallback(
    (id: string, content: string, mode?: 'gemini' | 'demo') => {
      setState((prev) => ({
        ...prev,
        mentorMessages: prev.mentorMessages.map((m) =>
          m.id === id ? { ...m, content, ...(mode ? { mode } : {}) } : m
        ),
      }));
    },
    []
  );

  const resetAllData = useCallback(() => {
    const fresh = createInitialState();
    setState(fresh);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    notify('info', 'Workspace reset', 'Ready to start a fresh personalized onboarding.');
  }, [notify]);

  const value = useMemo<AppContextValue>(
    () => ({
      state,
      aiHealth,
      targetCareer,
      toasts,
      notify,
      dismissToast,
      setActiveNav,
      setShowLanding,
      completeOnboarding,
      updateProfile,
      setTargetCareer,
      setCareerAiResults,
      recordAssessment,
      setGapAiInsight,
      setRoadmap,
      toggleMilestoneStatus,
      addProjects,
      updateProjectStatus,
      appendMentorMessages,
      updateMentorMessage,
      resetAllData,
    }),
    [
      state,
      aiHealth,
      targetCareer,
      toasts,
      notify,
      dismissToast,
      setActiveNav,
      setShowLanding,
      completeOnboarding,
      updateProfile,
      setTargetCareer,
      setCareerAiResults,
      recordAssessment,
      setGapAiInsight,
      setRoadmap,
      toggleMilestoneStatus,
      addProjects,
      updateProjectStatus,
      appendMentorMessages,
      updateMentorMessage,
      resetAllData,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
