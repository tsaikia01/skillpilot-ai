import React from 'react';
import { Sparkles, Cpu } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const AiModeBadge: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { aiHealth, setActiveNav } = useApp();
  const isGemini = aiHealth.aiMode === 'gemini';

  return (
    <button
      onClick={() => setActiveNav('settings')}
      title={
        isGemini
          ? `Connected to ${aiHealth.model} via secure backend proxy`
          : 'Running in Demo AI Mode (no GEMINI_API_KEY in .env). Click to view setup.'
      }
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition ${
        isGemini
          ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20'
          : 'border-ember-500/35 bg-ember-500/10 text-ember-300 hover:bg-ember-500/20'
      }`}
    >
      {isGemini ? <Sparkles className="h-3.5 w-3.5" /> : <Cpu className="h-3.5 w-3.5" />}
      <span>{isGemini ? (compact ? 'Gemini Live' : `Gemini Live · ${aiHealth.model}`) : 'Demo AI Mode'}</span>
    </button>
  );
};
