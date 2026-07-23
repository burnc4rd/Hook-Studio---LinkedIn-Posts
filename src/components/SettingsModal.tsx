import React, { useState } from 'react';
import { X, Key, ShieldCheck, Cpu, Check, Info } from 'lucide-react';
import { ApiConfig } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  apiConfig: ApiConfig;
  onSaveConfig: (config: ApiConfig) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  apiConfig,
  onSaveConfig,
}) => {
  const [provider, setProvider] = useState<'gemini-server' | 'openrouter' | 'openai'>(apiConfig.provider);
  const [customApiKey, setCustomApiKey] = useState(apiConfig.customApiKey || '');
  const [savedSuccess, setSavedSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSave = () => {
    onSaveConfig({
      provider,
      customApiKey,
    });
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xl flex items-center justify-center p-4">
      <div className="bg-slate-900/80 border border-white/10 rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden backdrop-blur-2xl animate-in fade-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="p-5 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-500/15 text-indigo-300 border border-indigo-400/20">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-white">LLM Provider & API Configuration</h3>
              <p className="text-xs text-slate-400">Configure key storage and AI execution engine</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5">
          {/* Provider Selection */}
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-3">
              Execution Engine
            </label>
            <div className="grid grid-cols-1 gap-2.5">
              {/* Option 1: Server Gemini */}
              <label
                onClick={() => setProvider('gemini-server')}
                className={`flex items-start gap-3 p-3.5 rounded-2xl border cursor-pointer transition-all backdrop-blur-md ${
                  provider === 'gemini-server'
                    ? 'bg-gradient-to-r from-indigo-500/25 to-purple-500/25 border-indigo-400/80 text-white shadow-lg shadow-indigo-500/20'
                    : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                }`}
              >
                <input
                  type="radio"
                  name="provider"
                  checked={provider === 'gemini-server'}
                  onChange={() => setProvider('gemini-server')}
                  className="mt-1 accent-indigo-400"
                />
                <div>
                  <div className="flex items-center gap-2 font-semibold text-sm text-indigo-300">
                    Gemini 3.6 Flash (Built-in Server Key)
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-bold uppercase border border-indigo-400/20">
                      Recommended
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Uses AI Studio server environment credentials. Zero client-side API key configuration needed.
                  </p>
                </div>
              </label>

              {/* Option 2: OpenRouter */}
              <label
                onClick={() => setProvider('openrouter')}
                className={`flex items-start gap-3 p-3.5 rounded-2xl border cursor-pointer transition-all backdrop-blur-md ${
                  provider === 'openrouter'
                    ? 'bg-gradient-to-r from-indigo-500/25 to-purple-500/25 border-indigo-400/80 text-white shadow-lg shadow-indigo-500/20'
                    : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                }`}
              >
                <input
                  type="radio"
                  name="provider"
                  checked={provider === 'openrouter'}
                  onChange={() => setProvider('openrouter')}
                  className="mt-1 accent-indigo-400"
                />
                <div>
                  <div className="font-semibold text-sm text-slate-200">OpenRouter API</div>
                  <p className="text-xs text-slate-400 mt-0.5">Bring your own OpenRouter API Key stored strictly in local browser storage.</p>
                </div>
              </label>

              {/* Option 3: OpenAI */}
              <label
                onClick={() => setProvider('openai')}
                className={`flex items-start gap-3 p-3.5 rounded-2xl border cursor-pointer transition-all backdrop-blur-md ${
                  provider === 'openai'
                    ? 'bg-gradient-to-r from-indigo-500/25 to-purple-500/25 border-indigo-400/80 text-white shadow-lg shadow-indigo-500/20'
                    : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                }`}
              >
                <input
                  type="radio"
                  name="provider"
                  checked={provider === 'openai'}
                  onChange={() => setProvider('openai')}
                  className="mt-1 accent-indigo-400"
                />
                <div>
                  <div className="font-semibold text-sm text-slate-200">OpenAI API (GPT-4o)</div>
                  <p className="text-xs text-slate-400 mt-0.5">Direct OpenAI API integration using your secret key.</p>
                </div>
              </label>
            </div>
          </div>

          {/* Custom API Key Input if not gemini-server */}
          {provider !== 'gemini-server' && (
            <div className="space-y-1.5 animate-in fade-in duration-150">
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                {provider === 'openrouter' ? 'OpenRouter API Key' : 'OpenAI API Key'}
              </label>
              <div className="relative">
                <Key className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="password"
                  value={customApiKey}
                  onChange={(e) => setCustomApiKey(e.target.value)}
                  placeholder={`sk-${provider === 'openrouter' ? 'or-v1-...' : '...'}`}
                  className="w-full bg-white/5 border border-white/10 focus:border-indigo-400/80 rounded-2xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition-all backdrop-blur-md"
                />
              </div>
              <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                Keys are cached strictly in your browser's <code className="text-indigo-300">localStorage</code>.
              </p>
            </div>
          )}

          {/* Local Storage Privacy Note */}
          <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 flex items-start gap-2.5 text-xs text-slate-300 backdrop-blur-md">
            <Info className="w-4 h-4 text-indigo-300 shrink-0 mt-0.5" />
            <span>
              Hook Studio operates in browser memory and local storage. No user post drafts, keys, or custom hooks are saved to external databases.
            </span>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-950/80 border-t border-white/10 flex items-center justify-end gap-3 backdrop-blur-md">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-white transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-5 py-2.5 text-xs font-bold rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-400 hover:to-purple-400 text-white flex items-center gap-1.5 shadow-lg shadow-indigo-500/25 transition-all"
          >
            {savedSuccess ? (
              <>
                <Check className="w-4 h-4 text-emerald-300" />
                Saved!
              </>
            ) : (
              'Save & Apply'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
