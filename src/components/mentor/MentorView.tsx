import React, { useMemo, useRef, useState } from 'react';
import { Bot, Cpu, Loader2, Send, Sparkles, User } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { sendMentorQuestion } from '../../services/aiService';
import { calculateRoadmapProgress, calculateSkillGaps } from '../../utils/calculations';

const SUGGESTED_PROMPTS = [
  'What should I focus on this week?',
  'Explain why my top skill gap matters most',
  'Which project should I build first for my portfolio?',
  'How do I prepare for beginner internships in this field?',
];

export const MentorView: React.FC = () => {
  const { state, targetCareer, appendMentorMessages, notify } = useApp();
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const gaps = useMemo(
    () => calculateSkillGaps(targetCareer, state.profile),
    [targetCareer, state.profile]
  );
  const roadmapProgress = useMemo(() => calculateRoadmapProgress(state.roadmap), [state.roadmap]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || sending) return;

    const userMsg = {
      id: `user-${Date.now()}`,
      role: 'user' as const,
      content: trimmed,
      timestamp: new Date().toISOString(),
    };

    appendMentorMessages([userMsg]);
    setInput('');
    setSending(true);

    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 40);

    try {
      const res = await sendMentorQuestion({
        message: trimmed,
        history: [...state.mentorMessages, userMsg],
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
        {
          id: `ai-${Date.now()}`,
          role: 'assistant',
          content: res.reply,
          timestamp: new Date().toISOString(),
          mode: res.mode,
        },
      ]);
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 60);
    } catch (err) {
      notify('error', 'Mentor response failed', (err as Error).message);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Context Sidebar */}
      <div className="space-y-4 lg:col-span-4">
        <div className="glass-card p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-ember-400 to-ember-600 text-white shadow-glow">
              <Bot className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">SkillPilot AI Mentor</h2>
              <p className="text-xs text-slate-400">Context-aware career coaching</p>
            </div>
          </div>

          <div className="mt-4 space-y-2.5 rounded-xl border border-white/[0.06] bg-navy-900/75 p-3.5 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400">Target Role</span>
              <span className="font-semibold text-white">{targetCareer.title}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Roadmap Progress</span>
              <span className="font-mono text-ember-300">
                {roadmapProgress.completed}/{roadmapProgress.total || 12} weeks
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Top Gap</span>
              <span className="font-semibold text-rose-300">{gaps[0]?.skill || 'None'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Weekly Pace</span>
              <span className="text-slate-200">{state.profile.weeklyHours} hrs/week</span>
            </div>
          </div>
        </div>

        <div className="glass-card p-5">
          <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
            Suggested Questions
          </h3>
          <div className="space-y-2">
            {SUGGESTED_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                onClick={() => sendMessage(prompt)}
                disabled={sending}
                className="w-full rounded-xl border border-white/10 bg-navy-900/70 px-3 py-2.5 text-left text-xs text-slate-200 transition hover:border-ember-500/40 hover:bg-navy-800 hover:text-white disabled:opacity-50"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Chat Panel */}
      <div className="glass-card flex h-[640px] flex-col overflow-hidden lg:col-span-8">
        <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-3.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <Sparkles className="h-4 w-4 text-ember-400" />
            Live Career Mentoring Session
          </div>
          <span className="text-xs text-slate-400">
            Personalized to {state.profile.name || 'your profile'}
          </span>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {state.mentorMessages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}
              >
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                    isUser
                      ? 'bg-sky-500/20 text-sky-300'
                      : 'bg-ember-500/20 text-ember-400'
                  }`}
                >
                  {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                </div>

                <div
                  className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    isUser
                      ? 'bg-sky-500/15 text-slate-100 ring-1 ring-sky-500/30'
                      : 'border border-white/[0.07] bg-navy-900/85 text-slate-200'
                  }`}
                >
                  <div className="whitespace-pre-wrap">{msg.content}</div>
                  {!isUser && msg.mode && (
                    <div className="mt-2 flex items-center gap-1 text-[10px] text-slate-500">
                      {msg.mode === 'gemini' ? (
                        <>
                          <Sparkles className="h-3 w-3 text-emerald-400" /> Gemini Live
                        </>
                      ) : (
                        <>
                          <Cpu className="h-3 w-3 text-ember-400" /> Demo AI Mode
                        </>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {sending && (
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-ember-500/20 text-ember-400">
                <Loader2 className="h-4 w-4 animate-spin" />
              </div>
              <div className="rounded-2xl border border-white/[0.07] bg-navy-900/80 px-4 py-2.5 text-xs text-slate-400">
                SkillPilot Mentor is analyzing your roadmap & gaps...
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-2.5 border-t border-white/[0.07] bg-navy-900/70 p-4"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about your roadmap, skill gaps, study strategy, or interview prep..."
            className="input-field flex-1"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="btn-primary shrink-0 px-4 py-2.5"
          >
            <Send className="h-4 w-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </div>
    </div>
  );
};
