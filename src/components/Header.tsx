import React from 'react';
import { 
  Boxes, 
  Settings, 
  Download, 
  Trash2, 
  Sparkles, 
  Key, 
  Sun, 
  Moon,
  Layers,
  FileSpreadsheet
} from 'lucide-react';
import { ApiConfig } from '../types';

interface HeaderProps {
  apiConfig: ApiConfig;
  onOpenSettings: () => void;
  onOpenExport: () => void;
  onLoadSample: () => void;
  onClearAll: () => void;
  postCount: number;
  theme: 'dark' | 'light' | 'spatial';
  setTheme: (theme: 'dark' | 'light' | 'spatial') => void;
}

export const Header: React.FC<HeaderProps> = ({
  apiConfig,
  onOpenSettings,
  onOpenExport,
  onLoadSample,
  onClearAll,
  postCount,
  theme,
  setTheme,
}) => {
  return (
    <header className="border-b border-white/10 bg-white/5 backdrop-blur-xl sticky top-0 z-30 px-4 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4 shadow-xl">
      {/* Brand & Subtitle */}
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-indigo-400 p-0.5 shadow-lg shadow-indigo-500/25">
          <div className="w-full h-full bg-slate-950/80 rounded-[10px] flex items-center justify-center backdrop-blur-md">
            <Boxes className="w-5 h-5 text-indigo-300 animate-pulse" />
          </div>
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-bold tracking-tight text-white flex items-center gap-2">
              Hook Studio
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-400/20 uppercase tracking-widest shadow-sm">
                Spatial Nomad Edition
              </span>
            </h1>
          </div>
          <p className="text-xs text-slate-400">
            Batch LinkedIn post builder for 3D, Spatial Computing & Digital Twin leaders
          </p>
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center flex-wrap gap-2">
        {/* Status Badge */}
        <button
          onClick={onOpenSettings}
          className="hidden sm:flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 transition-all backdrop-blur-md"
          title="Configure API Provider"
        >
          <Key className="w-3.5 h-3.5 text-indigo-400" />
          <span className="text-slate-400">Provider:</span>
          <span className="font-semibold text-indigo-300">
            {apiConfig.provider === 'gemini-server' ? 'Gemini (Built-in)' : apiConfig.provider}
          </span>
        </button>

        {/* Load Sample Button */}
        <button
          onClick={onLoadSample}
          className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 transition-all backdrop-blur-md"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          Load Sample
        </button>

        {/* Export Button */}
        <button
          onClick={onOpenExport}
          disabled={postCount === 0}
          className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-400 hover:to-purple-400 text-white disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-lg shadow-indigo-500/20"
        >
          <Download className="w-3.5 h-3.5" />
          Export All ({postCount})
        </button>

        {/* Clear All */}
        {postCount > 0 && (
          <button
            onClick={onClearAll}
            className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-xl bg-white/5 text-red-400 hover:bg-red-500/20 hover:text-red-300 border border-white/10 transition-colors backdrop-blur-md"
            title="Clear Workspace"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}

        {/* Settings Toggle */}
        <button
          onClick={onOpenSettings}
          className="p-1.5 rounded-xl bg-white/5 text-slate-300 hover:text-white border border-white/10 hover:bg-white/10 transition-colors backdrop-blur-md"
          title="Settings & API Key"
        >
          <Settings className="w-4 h-4" />
        </button>

        {/* Theme Switcher */}
        <button
          onClick={() => setTheme(theme === 'dark' ? 'spatial' : theme === 'spatial' ? 'light' : 'dark')}
          className="p-1.5 rounded-xl bg-white/5 text-slate-300 hover:text-white border border-white/10 hover:bg-white/10 transition-colors backdrop-blur-md"
          title={`Switch Theme (Current: ${theme})`}
        >
          {theme === 'light' ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-indigo-300" />}
        </button>
      </div>
    </header>
  );
};
