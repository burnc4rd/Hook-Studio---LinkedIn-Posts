import React from 'react';
import { 
  Wand2, 
  Sparkles, 
  Layers, 
  FileText, 
  Zap, 
  Flame, 
  Code2, 
  Palette, 
  Sliders,
  Box,
  Cpu,
  Eye,
  Activity,
  Maximize2
} from 'lucide-react';
import { GenerationOptions, ToneType, VisualStyleType, BatchMode } from '../types';
import { TONE_LABELS, VISUAL_STYLE_LABELS } from '../data/samples';

interface InputPanelProps {
  input: string;
  setInput: (val: string) => void;
  options: GenerationOptions;
  setOptions: React.Dispatch<React.SetStateAction<GenerationOptions>>;
  onGenerate: () => void;
  isGenerating: boolean;
  onLoadSample: () => void;
}

export const InputPanel: React.FC<InputPanelProps> = ({
  input,
  setInput,
  options,
  setOptions,
  onGenerate,
  isGenerating,
  onLoadSample,
}) => {
  const wordCount = input.trim() ? input.trim().split(/\s+/).length : 0;
  const charCount = input.length;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      if (!isGenerating && input.trim()) {
        onGenerate();
      }
    }
  };

  return (
    <div className="flex flex-col h-full bg-white/5 border-r border-white/10 p-4 lg:p-6 space-y-5 overflow-y-auto custom-scrollbar backdrop-blur-xl">
      {/* Input Header & Controls */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-indigo-400 animate-ping" />
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
            1. Source Content Feed
          </h2>
        </div>
        <div className="flex items-center gap-3">
          {input.trim().length > 0 && (
            <button
              type="button"
              onClick={() => setInput('')}
              className="text-xs text-red-400 hover:text-red-300 font-semibold flex items-center gap-1 hover:underline transition-all"
              title="Clear source text input"
            >
              Clear Text
            </button>
          )}
          <button
            onClick={onLoadSample}
            className="text-xs text-indigo-300 hover:text-indigo-200 font-semibold flex items-center gap-1 hover:underline transition-all"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            Load Spatial Sample
          </button>
        </div>
      </div>

      {/* Main Source Textarea */}
      <div className="relative flex-1 min-h-[220px] flex flex-col">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Paste raw newsfeed text, spatial computing press releases, OpenUSD updates, LiDAR release notes, or newsletter briefs here...&#10;&#10;Shortcut: Press Ctrl+Enter (or ⌘+Enter) to generate!"
          className="w-full flex-1 bg-white/5 border border-white/10 focus:border-indigo-400/80 rounded-2xl p-4 text-sm text-slate-100 placeholder-slate-400 outline-none resize-none transition-all custom-scrollbar leading-relaxed backdrop-blur-md shadow-inner"
        />
        <div className="absolute bottom-3 right-3 flex items-center gap-3 text-[11px] text-slate-400 bg-slate-950/80 px-2.5 py-1 rounded-xl border border-white/10 backdrop-blur-md shadow-sm">
          <span>{wordCount} words</span>
          <span>•</span>
          <span>{charCount} chars</span>
        </div>
      </div>

      {/* Generation Settings Controls */}
      <div className="space-y-4 pt-2 border-t border-white/10">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200 flex items-center gap-1.5">
            <Sliders className="w-3.5 h-3.5 text-indigo-400" />
            2. Strategy & Style Tuning
          </h3>
        </div>

        {/* Batch Mode Selector */}
        <div>
          <label className="block text-[11px] font-medium text-slate-400 uppercase tracking-wider mb-2">
            Parser Mode
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setOptions((prev) => ({ ...prev, mode: 'auto-batch' }))}
              className={`flex items-center gap-2 p-3 rounded-2xl border text-xs font-medium transition-all backdrop-blur-md ${
                options.mode === 'auto-batch'
                  ? 'bg-gradient-to-r from-indigo-500/25 to-purple-500/25 border-indigo-400/80 text-white shadow-lg shadow-indigo-500/15'
                  : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
              }`}
            >
              <Layers className="w-4 h-4 shrink-0 text-indigo-300" />
              <div className="text-left">
                <div className="font-semibold">Auto-Detect Batch</div>
                <div className="text-[10px] text-slate-400">1 post per news story</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setOptions((prev) => ({ ...prev, mode: 'single-article' }))}
              className={`flex items-center gap-2 p-3 rounded-2xl border text-xs font-medium transition-all backdrop-blur-md ${
                options.mode === 'single-article'
                  ? 'bg-gradient-to-r from-indigo-500/25 to-purple-500/25 border-indigo-400/80 text-white shadow-lg shadow-indigo-500/15'
                  : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
              }`}
            >
              <FileText className="w-4 h-4 shrink-0 text-indigo-300" />
              <div className="text-left">
                <div className="font-semibold">Single Article</div>
                <div className="text-[10px] text-slate-400">1 deep post with 3 hooks</div>
              </div>
            </button>
          </div>
        </div>

        {/* Tone Selector */}
        <div>
          <label className="block text-[11px] font-medium text-slate-400 uppercase tracking-wider mb-2">
            LinkedIn Post Tone
          </label>
          <div className="grid grid-cols-2 gap-2">
            {(Object.keys(TONE_LABELS) as ToneType[]).map((tKey) => {
              const item = TONE_LABELS[tKey];
              const isSelected = options.tone === tKey;
              return (
                <button
                  key={tKey}
                  type="button"
                  onClick={() => setOptions((prev) => ({ ...prev, tone: tKey }))}
                  className={`p-2.5 rounded-2xl border text-left transition-all backdrop-blur-md ${
                    isSelected
                      ? 'bg-gradient-to-r from-indigo-500/25 to-purple-500/25 border-indigo-400/80 text-white shadow-lg shadow-indigo-500/15'
                      : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <div className="text-xs font-semibold flex items-center justify-between">
                    <span>{item.label}</span>
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5 line-clamp-1">{item.description}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Visual Prompt Aesthetic Preset */}
        <div>
          <label className="block text-[11px] font-medium text-slate-400 uppercase tracking-wider mb-2 flex items-center justify-between">
            <span>AI Visual Concept Style</span>
            <span className="text-[10px] text-indigo-300 font-semibold">Midjourney / DALL-E</span>
          </label>
          <select
            value={options.visualStyle}
            onChange={(e) => setOptions((prev) => ({ ...prev, visualStyle: e.target.value as VisualStyleType }))}
            className="w-full bg-slate-900/80 border border-white/10 focus:border-indigo-400/80 rounded-2xl px-3.5 py-2.5 text-xs text-slate-100 outline-none transition-all cursor-pointer backdrop-blur-md shadow-sm"
          >
            {(Object.keys(VISUAL_STYLE_LABELS) as VisualStyleType[]).map((vKey) => (
              <option key={vKey} value={vKey} className="bg-slate-900 text-slate-100">
                {VISUAL_STYLE_LABELS[vKey].label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Primary Action Button */}
      <div className="pt-2">
        <button
          onClick={onGenerate}
          disabled={isGenerating || !input.trim()}
          className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-600 hover:from-indigo-400 hover:to-purple-400 text-white font-bold text-sm shadow-xl shadow-indigo-500/25 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2.5 transition-all transform active:scale-[0.99]"
        >
          {isGenerating ? (
            <>
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>Analyzing & Batch Generating Posts...</span>
            </>
          ) : (
            <>
              <Wand2 className="w-4 h-4 text-indigo-200" />
              <span>Generate Batch Posts</span>
              <kbd className="hidden sm:inline-block text-[10px] bg-slate-950/40 px-2 py-0.5 rounded-lg text-indigo-200 font-mono border border-white/10">
                Ctrl + Enter
              </kbd>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
