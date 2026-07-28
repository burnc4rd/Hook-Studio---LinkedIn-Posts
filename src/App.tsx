import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { InputPanel } from './components/InputPanel';
import { OutputPanel } from './components/OutputPanel';
import { LinkedInAnalytics } from './components/LinkedInAnalytics';
import { SettingsModal } from './components/SettingsModal';
import { ExportModal } from './components/ExportModal';
import { PostItem, GenerationOptions, ApiConfig } from './types';
import { SAMPLE_SPATIAL_NEWSFEED } from './data/samples';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

export default function App() {
  // Navigation View State
  const [activeView, setActiveView] = useState<'workspace' | 'analytics'>('workspace');

  // Local Storage state hooks
  const [posts, setPosts] = useState<PostItem[]>(() => {
    try {
      const saved = localStorage.getItem('hook_studio_posts');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  const [apiConfig, setApiConfig] = useState<ApiConfig>(() => {
    try {
      const saved = localStorage.getItem('hook_studio_config');
      return saved ? JSON.parse(saved) : { provider: 'gemini-server' };
    } catch (e) {
      return { provider: 'gemini-server' };
    }
  });

  const [input, setInput] = useState<string>(() => {
    try {
      return localStorage.getItem('hook_studio_input') || '';
    } catch (e) {
      return '';
    }
  });

  const [options, setOptions] = useState<GenerationOptions>({
    tone: 'visionary',
    visualStyle: 'spatial-3d',
    mode: 'auto-batch',
  });

  const [theme, setTheme] = useState<'dark' | 'light' | 'spatial'>('dark');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [errorToast, setErrorToast] = useState<string | null>(null);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  // Sync state to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem('hook_studio_posts', JSON.stringify(posts));
    } catch (e) {
      console.error('LocalStorage save failed', e);
    }
  }, [posts]);

  useEffect(() => {
    try {
      localStorage.setItem('hook_studio_config', JSON.stringify(apiConfig));
    } catch (e) {
      console.error('LocalStorage config save failed', e);
    }
  }, [apiConfig]);

  useEffect(() => {
    try {
      localStorage.setItem('hook_studio_input', input);
    } catch (e) {
      console.error('LocalStorage input save failed', e);
    }
  }, [input]);

  const showToast = (msg: string, isError = false) => {
    if (isError) {
      setErrorToast(msg);
      setTimeout(() => setErrorToast(null), 4500);
    } else {
      setSuccessToast(msg);
      setTimeout(() => setSuccessToast(null), 3000);
    }
  };

  const handleLoadSample = () => {
    setInput(SAMPLE_SPATIAL_NEWSFEED);
    showToast('Loaded Sample Spatial Computing Brief!');
  };

  const handleClearAll = () => {
    setPosts([]);
    showToast('Cleared all workspace posts.');
  };

  // Main LLM Batch Post Generation
  const handleGeneratePosts = async () => {
    if (!input.trim()) return;

    setIsGenerating(true);
    try {
      const res = await fetch('/api/generate-posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          input,
          tone: options.tone,
          visualStyle: options.visualStyle,
          mode: options.mode,
          customApiKey: apiConfig.customApiKey,
          customProvider: apiConfig.provider,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `HTTP Error ${res.status}`);
      }

      const data = await res.json();
      if (!data.posts || !Array.isArray(data.posts) || data.posts.length === 0) {
        throw new Error('No post items returned by generation engine.');
      }

      const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const newItems: PostItem[] = data.posts.map((p: any, idx: number) => ({
        id: `post-${Date.now()}-${idx}`,
        title: p.title || `Spatial Computing Item #${idx + 1}`,
        hooks: p.hooks || ['Default Hook'],
        activeHookIndex: 0,
        summary: p.summary || '',
        soWhat: p.soWhat || '',
        sourceLink: p.sourceLink || '',
        hashtags: p.hashtags || ['#SpatialComputing'],
        visualPrompt: p.visualPrompt || '',
        createdAt: now,
      }));

      setPosts((prev) => [...newItems, ...prev]);
      showToast(`Successfully batch generated ${newItems.length} LinkedIn post(s)!`);
    } catch (err: any) {
      console.error('Post generation failed:', err);
      showToast(`Generation failed: ${err.message}`, true);
    } finally {
      setIsGenerating(false);
    }
  };

  // Single Image Concept Generation
  const handleGenerateImage = async (id: string, visualPrompt: string) => {
    setPosts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, isGeneratingImage: true } : p))
    );

    try {
      const res = await fetch('/api/generate-visual', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ visualPrompt }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `Image HTTP Error ${res.status}`);
      }

      const data = await res.json();
      if (!data.imageUrl) {
        throw new Error('Image URL was missing in API response.');
      }

      setPosts((prev) =>
        prev.map((p) =>
          p.id === id ? { ...p, generatedImage: data.imageUrl, isGeneratingImage: false } : p
        )
      );
      showToast('Rendered AI Visual Concept!');
    } catch (err: any) {
      console.error('Image rendering failed:', err);
      showToast(`Image generation failed: ${err.message}`, true);
      setPosts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, isGeneratingImage: false } : p))
      );
    }
  };

  const handleUpdatePost = (updated: PostItem) => {
    setPosts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
  };

  const handleDeletePost = (id: string) => {
    setPosts((prev) => prev.filter((p) => p.id !== id));
    showToast('Post removed.');
  };

  return (
    <div
      className={`min-h-screen flex flex-col font-sans antialiased text-slate-100 relative overflow-x-hidden ${
        theme === 'light'
          ? 'bg-slate-100 text-slate-900'
          : theme === 'spatial'
          ? 'bg-[#0b1329] text-cyan-50'
          : 'bg-[#0f172a] text-slate-100'
      }`}
    >
      {/* Frosted Glass Mesh Gradient Background Orbs */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-purple-900/25 rounded-full blur-[140px] animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[55%] h-[55%] bg-indigo-900/30 rounded-full blur-[140px]" />
        <div className="absolute top-[25%] right-[10%] w-[35%] h-[40%] bg-blue-900/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-[20%] left-[15%] w-[30%] h-[35%] bg-cyan-900/15 rounded-full blur-[100px]" />
      </div>

      {/* Toast Notifications */}
      {errorToast && (
        <div className="fixed top-4 right-4 z-50 bg-red-950/90 border border-red-500/40 backdrop-blur-xl text-red-200 px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-2.5 text-xs font-semibold animate-in slide-in-from-top-3 duration-200">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
          <span>{errorToast}</span>
        </div>
      )}

      {successToast && (
        <div className="fixed top-4 right-4 z-50 bg-emerald-950/90 border border-emerald-500/40 backdrop-blur-xl text-emerald-200 px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-2.5 text-xs font-semibold animate-in slide-in-from-top-3 duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{successToast}</span>
        </div>
      )}

      {/* Header */}
      <Header
        apiConfig={apiConfig}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenExport={() => setIsExportOpen(true)}
        onLoadSample={handleLoadSample}
        onClearAll={handleClearAll}
        postCount={posts.length}
        theme={theme}
        setTheme={setTheme}
        activeView={activeView}
        onViewChange={setActiveView}
      />

      {/* Main Container */}
      <main className="relative z-10 flex-1 min-h-[calc(100vh-61px)]">
        {activeView === 'workspace' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[calc(100vh-61px)] overflow-hidden">
            {/* Left Pane: Input & Controls (5 Cols on LG) */}
            <div className="lg:col-span-5 h-[calc(100vh-61px)]">
              <InputPanel
                input={input}
                setInput={setInput}
                options={options}
                setOptions={setOptions}
                onGenerate={handleGeneratePosts}
                isGenerating={isGenerating}
                onLoadSample={handleLoadSample}
              />
            </div>

            {/* Right Pane: Output & Batch Editor (7 Cols on LG) */}
            <div className="lg:col-span-7 h-[calc(100vh-61px)]">
              <OutputPanel
                posts={posts}
                onUpdatePost={handleUpdatePost}
                onDeletePost={handleDeletePost}
                onGenerateImage={handleGenerateImage}
                onOpenExport={() => setIsExportOpen(true)}
                onLoadSample={handleLoadSample}
                isGenerating={isGenerating}
                apiConfig={apiConfig}
              />
            </div>
          </div>
        ) : (
          <div className="max-w-7xl mx-auto px-4 py-8">
            <LinkedInAnalytics
              showToast={showToast}
              onUseHookAsTemplate={(hookText) => {
                setInput((prev) => `SOURCE TOP PERFORMING HOOK FOCUS:\n${hookText}\n\n${prev}`);
                setActiveView('workspace');
                showToast('Applied hook structure to input feed!');
              }}
            />
          </div>
        )}
      </main>

      {/* Modals */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        apiConfig={apiConfig}
        onSaveConfig={(cfg) => {
          setApiConfig(cfg);
          showToast('Updated LLM API Settings!');
        }}
      />

      <ExportModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        posts={posts}
      />
    </div>
  );
}
