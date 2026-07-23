import React, { useState } from 'react';
import { 
  Copy, 
  Check, 
  Sparkles, 
  ExternalLink, 
  Trash2, 
  Download, 
  Image as ImageIcon, 
  Edit3, 
  Eye, 
  RefreshCw,
  Hash,
  Lightbulb,
  FileText,
  MessageSquare,
  Wand2,
  Sliders,
  ShieldCheck
} from 'lucide-react';
import { PostItem, VisualStyleType, ApiConfig } from '../types';
import { VISUAL_STYLE_LABELS } from '../data/samples';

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
  const [copiedPost, setCopiedPost] = useState(false);
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isEditingPrompt, setIsEditingPrompt] = useState(false);
  const [selectedStyle, setSelectedStyle] = useState<VisualStyleType>('industrial-ar-field');
  const [isRegeneratingPrompt, setIsRegeneratingPrompt] = useState(false);

  const activeHook = post.hooks[post.activeHookIndex] || post.hooks[0] || '';

  // Handle regenerating ONLY the visual prompt
  const handleRegeneratePrompt = async () => {
    try {
      setIsRegeneratingPrompt(true);
      const res = await fetch('/api/regenerate-visual-prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: post.title,
          summary: post.summary,
          soWhat: post.soWhat,
          visualStyle: selectedStyle,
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

  // Format full LinkedIn post string (Hook FIRST, then Title, then Summary, So What, Source, Hashtags, and @spatialnomadsllc tag)
  const formatLinkedInPost = () => {
    const hashtagsStr = post.hashtags.map((h) => (h.startsWith('#') ? h : `#${h}`)).join(' ');
    const titleHeader = post.title ? `📌 ${post.title}\n\n` : '';
    
    return `${activeHook}

${titleHeader}SUMMARY & KEY UPDATES:
${post.summary}

💡 SO WHAT FOR SPATIAL LEADERS:
${post.soWhat}

${post.sourceLink ? `🔗 Source: ${post.sourceLink}\n\n` : ''}${hashtagsStr}

@spatialnomadsllc`;
  };

  const handleCopyPost = () => {
    const text = formatLinkedInPost();
    navigator.clipboard.writeText(text);
    setCopiedPost(true);
    setTimeout(() => setCopiedPost(false), 2000);
  };

  const handleCopyPrompt = () => {
    navigator.clipboard.writeText(post.visualPrompt);
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 2000);
  };

  const handleDownloadSingle = () => {
    const content = `# ${post.title || `LinkedIn Post #${index + 1}`}\n\n## Selected Hook\n${activeHook}\n\n## All Hook Options\n${post.hooks.map((h, i) => `${i + 1}. ${h}`).join('\n')}\n\n## Summary\n${post.summary}\n\n## So What\n${post.soWhat}\n\n## Source Link\n${post.sourceLink}\n\n## Hashtags\n${post.hashtags.join(' ')}\n\n## AI Visual Prompt\n${post.visualPrompt}\n`;
    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(post.title || `spatial-post-${index + 1}`).toLowerCase().replace(/[^a-z0-9]+/g, '-')}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-3xl p-5 lg:p-6 space-y-5 shadow-2xl backdrop-blur-md transition-all hover:border-white/20 group">
      {/* Post Header Bar */}
      <div className="flex items-center justify-between pb-3 border-b border-white/10 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded-xl bg-indigo-500/15 border border-indigo-400/20 text-indigo-300 font-mono text-xs font-bold flex items-center justify-center">
            #{index + 1}
          </span>
          <span className="text-xs font-semibold text-slate-200">LinkedIn Post Batch Item</span>
          <span className="text-[10px] text-slate-400">{post.createdAt}</span>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setIsEditing(!isEditing)}
            className={`px-2.5 py-1 rounded-xl text-xs font-semibold border flex items-center gap-1 transition-all backdrop-blur-md ${
              isEditing
                ? 'bg-amber-500/20 border-amber-400/40 text-amber-200'
                : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            <Edit3 className="w-3.5 h-3.5" />
            {isEditing ? 'Done' : 'Edit'}
          </button>

          <button
            onClick={handleDownloadSingle}
            className="p-1.5 rounded-xl bg-white/5 border border-white/10 text-slate-300 hover:text-white hover:bg-white/10 transition-all backdrop-blur-md"
            title="Download Post .md"
          >
            <Download className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => onDeletePost(post.id)}
            className="p-1.5 rounded-xl bg-white/5 border border-white/10 text-red-400 hover:bg-red-500/20 hover:text-red-300 transition-all backdrop-blur-md"
            title="Delete Post"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={handleCopyPost}
            className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-400 hover:to-purple-400 text-white font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-indigo-500/20 transition-all ml-1"
          >
            {copiedPost ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-300" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy Post
              </>
            )}
          </button>
        </div>
      </div>

      {/* 1. Hook Switcher Tabs (Opening Line FIRST) */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold uppercase tracking-wider text-indigo-300 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            Hook (Opening Line - Scroll Stopper)
          </label>
          <span className="text-[11px] text-slate-400">Select opening line style:</span>
        </div>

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
                    Hook #{hIdx + 1}: {labels[hIdx] || 'Variant'}
                  </span>
                  {isSelected && <Check className="w-3 h-3 text-indigo-300" />}
                </div>
                <div className="text-xs font-medium line-clamp-2 leading-relaxed text-slate-200">
                  "{hookText}"
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Hook Edit Input */}
        {isEditing ? (
          <textarea
            value={activeHook}
            onChange={(e) => {
              const newHooks = [...post.hooks];
              newHooks[post.activeHookIndex] = e.target.value;
              onUpdatePost({ ...post, hooks: newHooks });
            }}
            className="w-full mt-2 bg-slate-950/80 border border-white/10 focus:border-indigo-400 rounded-2xl p-3 text-sm text-indigo-200 font-medium outline-none"
            rows={2}
          />
        ) : (
          <div className="p-3.5 rounded-2xl bg-indigo-500/15 border border-indigo-400/30 text-sm font-semibold text-indigo-100 leading-relaxed shadow-inner mt-2 backdrop-blur-md">
            "{activeHook}"
          </div>
        )}
      </div>

      {/* 2. Feed Headline / Post Title (SECOND) */}
      <div className="space-y-1 pt-1">
        <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
          <MessageSquare className="w-3 h-3 text-indigo-300" />
          Feed Headline / Post Title
        </label>
        {isEditing ? (
          <input
            type="text"
            value={post.title || ''}
            onChange={(e) => onUpdatePost({ ...post, title: e.target.value })}
            placeholder="Headline or Title..."
            className="w-full bg-slate-950/80 border border-white/10 focus:border-indigo-400 rounded-2xl px-3.5 py-2 text-sm text-white font-bold outline-none"
          />
        ) : (
          <h3 className="text-base font-bold text-white tracking-tight leading-snug">
            📌 {post.title || 'Untitled News Feed Item'}
          </h3>
        )}
      </div>

      {/* Summary Section */}
      <div className="space-y-1.5">
        <label className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
          <FileText className="w-3.5 h-3.5 text-indigo-300" />
          Summary & Key Technical Updates
        </label>
        {isEditing ? (
          <textarea
            value={post.summary}
            onChange={(e) => onUpdatePost({ ...post, summary: e.target.value })}
            className="w-full bg-slate-950/80 border border-white/10 focus:border-indigo-400 rounded-2xl p-3 text-xs text-slate-200 leading-relaxed outline-none"
            rows={3}
          />
        ) : (
          <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 text-xs text-slate-200 leading-relaxed whitespace-pre-wrap backdrop-blur-md">
            {post.summary}
          </div>
        )}
      </div>

      {/* So What Takeaway for Spatial Nomads */}
      <div className="space-y-1.5">
        <label className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
          <Lightbulb className="w-3.5 h-3.5 text-amber-300" />
          So What? (Leadership Takeaway)
        </label>
        {isEditing ? (
          <textarea
            value={post.soWhat}
            onChange={(e) => onUpdatePost({ ...post, soWhat: e.target.value })}
            className="w-full bg-slate-950/80 border border-white/10 focus:border-indigo-400 rounded-2xl p-3 text-xs text-amber-200 leading-relaxed outline-none"
            rows={2}
          />
        ) : (
          <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-400/20 text-xs text-amber-200/90 leading-relaxed font-medium backdrop-blur-md">
            💡 {post.soWhat}
          </div>
        )}
      </div>

      {/* Source Link & Hashtags */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
        {/* Source Link */}
        <div className="space-y-1">
          <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1">
            <ExternalLink className="w-3 h-3 text-slate-400" />
            Source Link
          </label>
          {isEditing ? (
            <input
              type="text"
              value={post.sourceLink}
              onChange={(e) => onUpdatePost({ ...post, sourceLink: e.target.value })}
              className="w-full bg-slate-950/80 border border-white/10 rounded-xl px-2.5 py-1.5 text-xs text-slate-200 outline-none"
            />
          ) : (
            <div className="text-xs text-indigo-300 truncate hover:underline cursor-pointer">
              {post.sourceLink ? (
                <a href={post.sourceLink} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1">
                  {post.sourceLink}
                  <ExternalLink className="w-3 h-3" />
                </a>
              ) : (
                <span className="text-slate-400 italic">No URL source link</span>
              )}
            </div>
          )}
        </div>

        {/* Hashtags & Mandatory Handle */}
        <div className="space-y-1">
          <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1">
            <Hash className="w-3 h-3 text-slate-400" />
            Hashtags & Tag
          </label>
          <div className="flex flex-wrap gap-1.5 items-center">
            {post.hashtags.map((tag, tIdx) => (
              <span
                key={tIdx}
                className="text-[11px] font-semibold px-2.5 py-0.5 rounded-lg bg-white/5 border border-white/10 text-indigo-300"
              >
                {tag.startsWith('#') ? tag : `#${tag}`}
              </span>
            ))}
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-lg bg-indigo-500/20 border border-indigo-400/30 text-indigo-200">
              @spatialnomadsllc
            </span>
          </div>
        </div>
      </div>

      {/* AI Visual Generation Callout & Preview */}
      <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3.5 backdrop-blur-md">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-purple-300" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-200">
              Creative AI Visual Prompt
            </span>
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-300 border border-purple-400/20">
              Midjourney / DALL-E 3
            </span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setIsEditingPrompt(!isEditingPrompt)}
              className={`px-2.5 py-1 rounded-xl text-xs font-semibold border flex items-center gap-1 transition-all backdrop-blur-md ${
                isEditingPrompt
                  ? 'bg-purple-500/25 border-purple-400/50 text-purple-200'
                  : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Edit3 className="w-3 h-3" />
              {isEditingPrompt ? 'Done Editing' : 'Edit Prompt'}
            </button>

            <button
              onClick={handleCopyPrompt}
              className="px-2.5 py-1 rounded-xl bg-white/5 hover:bg-white/10 text-slate-200 text-xs font-semibold border border-white/10 flex items-center gap-1 transition-all backdrop-blur-md"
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
          </div>
        </div>

        {/* Visual Style Preset Swapper & Single Prompt Regeneration */}
        <div className="p-3 rounded-xl bg-slate-950/60 border border-white/10 flex items-center justify-between flex-wrap gap-2.5">
          <div className="flex items-center gap-2 flex-1 min-w-[240px]">
            <Sliders className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
            <select
              value={selectedStyle}
              onChange={(e) => setSelectedStyle(e.target.value as VisualStyleType)}
              className="flex-1 bg-slate-900 border border-white/10 focus:border-indigo-400/80 rounded-xl px-2.5 py-1.5 text-xs text-slate-100 outline-none cursor-pointer"
            >
              {(Object.keys(VISUAL_STYLE_LABELS) as VisualStyleType[]).map((vKey) => (
                <option key={vKey} value={vKey} className="bg-slate-900 text-slate-100">
                  {VISUAL_STYLE_LABELS[vKey].label}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={handleRegeneratePrompt}
            disabled={isRegeneratingPrompt}
            className="px-3 py-1.5 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-200 border border-indigo-400/30 text-xs font-semibold flex items-center gap-1.5 transition-all disabled:opacity-50"
          >
            {isRegeneratingPrompt ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-indigo-300" />
                <span>Generating Prompt...</span>
              </>
            ) : (
              <>
                <Wand2 className="w-3.5 h-3.5 text-indigo-300" />
                <span>Regenerate Visual Prompt</span>
              </>
            )}
          </button>
        </div>

        {/* Prompt Content Display or Textarea */}
        {isEditingPrompt ? (
          <div className="space-y-1.5">
            <textarea
              value={post.visualPrompt}
              onChange={(e) => onUpdatePost({ ...post, visualPrompt: e.target.value })}
              rows={3}
              className="w-full bg-slate-950/90 border border-purple-400/50 rounded-xl p-3 text-xs font-mono text-purple-200 outline-none resize-none focus:ring-1 focus:ring-purple-400"
            />
            <div className="text-[10px] text-slate-400 flex items-center justify-between">
              <span>Manually adjust terms, cameras, or lighting.</span>
              <button
                onClick={() => setIsEditingPrompt(false)}
                className="text-purple-300 hover:underline font-semibold"
              >
                Save Changes
              </button>
            </div>
          </div>
        ) : (
          <div className="p-3 rounded-xl bg-slate-950/80 border border-white/10 text-xs font-mono text-purple-200/90 leading-relaxed overflow-x-auto relative group/prompt">
            {post.visualPrompt}
          </div>
        )}

        {/* Branding Watermark Badge */}
        <div className="flex items-center gap-1.5 text-[10px] text-cyan-300/80 font-medium bg-cyan-950/40 px-2.5 py-1 rounded-xl border border-cyan-500/20">
          <ShieldCheck className="w-3 h-3 text-cyan-400 shrink-0" />
          <span>Includes Signature Watermark: <strong className="text-cyan-200 font-mono">SPATIAL FEATURE BY SPATIALNOMADS.COM</strong></span>
        </div>

        {/* Generated Image Preview Card */}

        {/* Generated Image Preview Card */}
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
                Rendered Concept Preview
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
