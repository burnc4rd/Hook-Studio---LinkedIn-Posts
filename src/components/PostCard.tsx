import React, { useState } from 'react';
import { 
  Copy, 
  Check, 
  Sparkles, 
  Trash2, 
  Download, 
  Image as ImageIcon, 
  Edit3, 
  RefreshCw,
  Hash,
  Wand2
} from 'lucide-react';
import { PostItem, ApiConfig } from '../types';

interface PostCardProps {
  post: PostItem;
  index: number;
  onUpdatePost: (updated: PostItem) => void;
  onDeletePost: (id: string) => void;
  onGenerateImage: (id: string, visualPrompt: string) => void;
  apiConfig?: ApiConfig;
}

export const PostCard: React.FC<PostCardProps> = ({
  post,
  index,
  onUpdatePost,
  onDeletePost,
  onGenerateImage,
  apiConfig,
}) => {
  const [copiedAll, setCopiedAll] = useState(false);
  const [copiedHook, setCopiedHook] = useState(false);
  const [copiedHashtags, setCopiedHashtags] = useState(false);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  const [isEditingHook, setIsEditingHook] = useState(false);
  const [isEditingPrompt, setIsEditingPrompt] = useState(false);
  const [isEditingHashtags, setIsEditingHashtags] = useState(false);

  const [isRegeneratingPrompt, setIsRegeneratingPrompt] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const activeHook = post.hooks[post.activeHookIndex] || post.hooks[0] || '';

  // Get formatted hashtags text including @spatialnomadsllc
  const getHashtagsText = () => {
    let tags = post.hashtags || [];
    let hasTag = tags.some(t => t.includes('@spatialnomadsllc'));
    let cleanTags = tags.map(h => (h.startsWith('#') || h.startsWith('@') ? h : `#${h}`));
    if (!hasTag) {
      cleanTags.push('@spatialnomadsllc');
    }
    return cleanTags.join(' ');
  };

  const hashtagsText = getHashtagsText();

  // Handle regenerating ONLY the visual prompt directly from context
  const handleRegeneratePrompt = async () => {
    try {
      setIsRegeneratingPrompt(true);
      const res = await fetch('/api/regenerate-visual-prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contextText: `${activeHook}\n${hashtagsText}`,
          customApiKey: apiConfig?.customApiKey,
          customProvider: apiConfig?.provider,
        }),
      });

      if (!res.ok) {
        throw new Error('Failed to regenerate visual prompt');
      }

      const data = await res.json();
      if (data.visualPrompt) {
        onUpdatePost({
          ...post,
          visualPrompt: data.visualPrompt,
        });
      }
    } catch (err) {
      console.error('Error regenerating prompt:', err);
    } finally {
      setIsRegeneratingPrompt(false);
    }
  };

  const handleCopyAll = () => {
    const text = `${activeHook}\n\n${hashtagsText}`;
    navigator.clipboard.writeText(text);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2000);
  };

  const handleCopyHook = () => {
    navigator.clipboard.writeText(activeHook);
    setCopiedHook(true);
    setTimeout(() => setCopiedHook(false), 2000);
  };

  const handleCopyHashtags = () => {
    navigator.clipboard.writeText(hashtagsText);
    setCopiedHashtags(true);
    setTimeout(() => setCopiedHashtags(false), 2000);
  };

  const handleCopyPrompt = () => {
    navigator.clipboard.writeText(post.visualPrompt);
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 2000);
  };

  const handleDownloadSingle = () => {
    const content = `# LinkedIn Post Output #${index + 1}\n\n## Selected Hook\n${activeHook}\n\n## All Hook Options\n${post.hooks.map((h, i) => `${i + 1}. ${h}`).join('\n')}\n\n## Hashtags\n${hashtagsText}\n\n## Creative AI Visual Prompt\n${post.visualPrompt}\n`;
    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `spatial-post-${index + 1}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleUpdateHashtags = (rawText: string) => {
    const list = rawText.split(/\s+/).filter(Boolean);
    onUpdatePost({
      ...post,
      hashtags: list,
    });
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-3xl p-5 lg:p-6 space-y-6 shadow-2xl backdrop-blur-md transition-all hover:border-white/20 group">
      {/* Top Header Bar */}
      <div className="flex items-center justify-between pb-3 border-b border-white/10 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded-xl bg-indigo-500/15 border border-indigo-400/20 text-indigo-300 font-mono text-xs font-bold flex items-center justify-center">
            #{index + 1}
          </span>
          <span className="text-xs font-semibold text-slate-200">Post Generator Item</span>
          <span className="text-[10px] text-slate-400">{post.createdAt}</span>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleDownloadSingle}
            className="p-1.5 rounded-xl bg-white/5 border border-white/10 text-slate-300 hover:text-white hover:bg-white/10 transition-all backdrop-blur-md"
            title="Download Post .md"
          >
            <Download className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (confirmDelete) {
                onDeletePost(post.id);
              } else {
                setConfirmDelete(true);
                setTimeout(() => setConfirmDelete(false), 3000);
              }
            }}
            className={`px-2.5 py-1 rounded-xl border text-xs font-semibold flex items-center gap-1 transition-all backdrop-blur-md ${
              confirmDelete
                ? 'bg-red-500/30 text-red-200 border-red-400/50 font-bold'
                : 'bg-white/5 border-white/10 text-red-400 hover:bg-red-500/20 hover:text-red-300'
            }`}
            title={confirmDelete ? 'Click again to confirm deletion' : 'Delete Post'}
          >
            <Trash2 className="w-3.5 h-3.5" />
            {confirmDelete ? <span>Delete?</span> : null}
          </button>

          <button
            onClick={handleCopyAll}
            className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-400 hover:to-purple-400 text-white font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-indigo-500/20 transition-all"
          >
            {copiedAll ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-300" />
                Copied Hook & Tags!
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy Output
              </>
            )}
          </button>
        </div>
      </div>

      {/* 1. HOOKS SECTION (3 Hook Ideas related to Content Feed) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <label className="text-xs font-bold uppercase tracking-wider text-indigo-300 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            Hooks — 3 Ideas for your Content Feed
          </label>
          
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsEditingHook(!isEditingHook)}
              className="px-2.5 py-1 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-semibold border border-white/10 flex items-center gap-1 transition-all"
            >
              <Edit3 className="w-3 h-3" />
              {isEditingHook ? 'Done' : 'Edit Hook'}
            </button>

            <button
              onClick={handleCopyHook}
              className="px-2.5 py-1 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-200 border border-indigo-400/30 text-xs font-semibold flex items-center gap-1 transition-all"
            >
              {copiedHook ? (
                <>
                  <Check className="w-3 h-3 text-emerald-400" />
                  Hook Copied!
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  Copy Hook
                </>
              )}
            </button>
          </div>
        </div>

        {/* 3 Hook Idea Selector Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {post.hooks.map((hookText, hIdx) => {
            const isSelected = post.activeHookIndex === hIdx;
            const labels = ['Bold Claim', 'Counter-Intuitive', 'Direct Question'];
            return (
              <button
                key={hIdx}
                type="button"
                onClick={() => onUpdatePost({ ...post, activeHookIndex: hIdx })}
                className={`p-3 rounded-2xl border text-left transition-all backdrop-blur-md ${
                  isSelected
                    ? 'bg-gradient-to-r from-indigo-500/25 to-purple-500/25 border-indigo-400/80 text-white shadow-lg shadow-indigo-500/20 ring-1 ring-indigo-400/50'
                    : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                }`}
              >
                <div className="flex items-center justify-between text-[10px] uppercase font-bold text-indigo-300 mb-1">
                  <span>
                    Hook #{hIdx + 1}: {labels[hIdx] || 'Option'}
                  </span>
                  {isSelected && <Check className="w-3 h-3 text-indigo-300" />}
                </div>
                <div className="text-xs font-medium line-clamp-3 leading-relaxed text-slate-200">
                  "{hookText}"
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Selected Hook Display / Edit Area */}
        {isEditingHook ? (
          <textarea
            value={activeHook}
            onChange={(e) => {
              const newHooks = [...post.hooks];
              newHooks[post.activeHookIndex] = e.target.value;
              onUpdatePost({ ...post, hooks: newHooks });
            }}
            className="w-full mt-2 bg-slate-950/90 border border-indigo-400/50 rounded-2xl p-3 text-sm text-indigo-100 font-medium outline-none focus:ring-1 focus:ring-indigo-400"
            rows={2}
          />
        ) : (
          <div className="p-4 rounded-2xl bg-indigo-500/15 border border-indigo-400/30 text-sm font-semibold text-indigo-100 leading-relaxed shadow-inner backdrop-blur-md">
            "{activeHook}"
          </div>
        )}
      </div>

      {/* 2. HASHTAGS SECTION (Text box with copy button) */}
      <div className="space-y-2 pt-2 border-t border-white/10">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-200 flex items-center gap-1.5">
            <Hash className="w-3.5 h-3.5 text-indigo-300" />
            Hashtags & Tag (@spatialnomadsllc)
          </label>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsEditingHashtags(!isEditingHashtags)}
              className="px-2.5 py-1 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-semibold border border-white/10 flex items-center gap-1 transition-all"
            >
              <Edit3 className="w-3 h-3" />
              {isEditingHashtags ? 'Done' : 'Edit Tags'}
            </button>

            <button
              onClick={handleCopyHashtags}
              className="px-3 py-1 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-200 border border-indigo-400/30 text-xs font-semibold flex items-center gap-1 transition-all"
            >
              {copiedHashtags ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  Hashtags Copied!
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copy Hashtags
                </>
              )}
            </button>
          </div>
        </div>

        {/* Copyable & Editable Hashtags Text Box */}
        {isEditingHashtags ? (
          <textarea
            value={hashtagsText}
            onChange={(e) => handleUpdateHashtags(e.target.value)}
            className="w-full bg-slate-950/90 border border-white/20 focus:border-indigo-400 rounded-2xl p-3 text-xs font-mono text-indigo-200 outline-none leading-relaxed"
            rows={2}
          />
        ) : (
          <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-white/10 flex items-center justify-between gap-3 text-xs font-mono text-indigo-200 leading-relaxed backdrop-blur-md shadow-inner select-all">
            <span className="break-all">{hashtagsText}</span>
          </div>
        )}
      </div>

      {/* 3. CREATIVE AI VISUAL PROMPT SECTION */}
      <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3.5 backdrop-blur-md">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-purple-300" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-200">
              Creative AI Visual Prompt
            </span>
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-300 border border-purple-400/20">
              Midjourney / DALL-E Context Prompt
            </span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setIsEditingPrompt(!isEditingPrompt)}
              className="px-2.5 py-1 rounded-xl text-xs font-semibold border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white flex items-center gap-1 transition-all"
            >
              <Edit3 className="w-3 h-3" />
              {isEditingPrompt ? 'Done Editing' : 'Edit Prompt'}
            </button>

            <button
              onClick={handleCopyPrompt}
              className="px-2.5 py-1 rounded-xl bg-white/5 hover:bg-white/10 text-slate-200 text-xs font-semibold border border-white/10 flex items-center gap-1 transition-all"
            >
              {copiedPrompt ? (
                <>
                  <Check className="w-3 h-3 text-emerald-400" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  Copy Prompt
                </>
              )}
            </button>

            <button
              onClick={handleRegeneratePrompt}
              disabled={isRegeneratingPrompt}
              className="px-2.5 py-1 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-200 border border-indigo-400/30 text-xs font-semibold flex items-center gap-1 transition-all disabled:opacity-50"
            >
              {isRegeneratingPrompt ? (
                <RefreshCw className="w-3 h-3 animate-spin text-indigo-300" />
              ) : (
                <Wand2 className="w-3 h-3 text-indigo-300" />
              )}
              <span>Regenerate Prompt</span>
            </button>

            <button
              onClick={() => onGenerateImage(post.id, post.visualPrompt)}
              disabled={post.isGeneratingImage}
              className="px-2.5 py-1 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 text-purple-200 border border-purple-400/30 text-xs font-semibold flex items-center gap-1 transition-all disabled:opacity-50"
            >
              {post.isGeneratingImage ? (
                <RefreshCw className="w-3 h-3 animate-spin text-purple-300" />
              ) : (
                <Sparkles className="w-3 h-3 text-amber-300" />
              )}
              <span>{post.isGeneratingImage ? 'Rendering...' : 'Render AI Concept'}</span>
            </button>
          </div>
        </div>

        {/* Visual Prompt Textarea / Display */}
        {isEditingPrompt ? (
          <div className="space-y-1.5">
            <textarea
              value={post.visualPrompt}
              onChange={(e) => onUpdatePost({ ...post, visualPrompt: e.target.value })}
              rows={3}
              className="w-full bg-slate-950/90 border border-purple-400/50 rounded-xl p-3 text-xs font-mono text-purple-200 outline-none resize-none focus:ring-1 focus:ring-purple-400"
            />
          </div>
        ) : (
          <div className="p-3.5 rounded-xl bg-slate-950/80 border border-white/10 text-xs font-mono text-purple-200/90 leading-relaxed overflow-x-auto select-all">
            {post.visualPrompt}
          </div>
        )}

        {/* Rendered Image Preview if user clicked "Render AI Concept" */}
        {post.generatedImage && (
          <div className="relative mt-3 rounded-2xl overflow-hidden border border-indigo-400/30 group/img shadow-2xl">
            <img
              src={post.generatedImage}
              alt="AI Generated Visual Concept"
              className="w-full h-auto object-cover max-h-[360px] transition-transform duration-300 group-hover/img:scale-[1.01]"
            />
            <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-slate-950 via-slate-950/80 to-transparent p-3 text-[11px] text-slate-300 flex items-center justify-between">
              <span className="font-semibold text-indigo-300 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-300" />
                Rendered Visual Concept Preview
              </span>
              <a
                href={post.generatedImage}
                download="spatial-concept.png"
                className="text-indigo-300 hover:underline flex items-center gap-1 font-semibold"
              >
                Save Image
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
