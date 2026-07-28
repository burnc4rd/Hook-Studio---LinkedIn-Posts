import React, { useState } from 'react';
import { 
  Boxes, 
  Sparkles, 
  Search, 
  Filter, 
  Layers, 
  TrendingUp, 
  Clock, 
  MessageSquareText, 
  Download,
  Share2
} from 'lucide-react';
import { PostItem, ApiConfig } from '../types';
import { PostCard } from './PostCard';

interface OutputPanelProps {
  posts: PostItem[];
  onUpdatePost: (updated: PostItem) => void;
  onDeletePost: (id: string) => void;
  onGenerateImage: (id: string, visualPrompt: string) => void;
  onOpenExport: () => void;
  onLoadSample: () => void;
  isGenerating: boolean;
  apiConfig?: ApiConfig;
}

export const OutputPanel: React.FC<OutputPanelProps> = ({
  posts,
  onUpdatePost,
  onDeletePost,
  onGenerateImage,
  onOpenExport,
  onLoadSample,
  isGenerating,
  apiConfig,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredPosts = posts.filter((p) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const activeHook = p.hooks[p.activeHookIndex] || '';
    return (
      activeHook.toLowerCase().includes(q) ||
      (p.summary && p.summary.toLowerCase().includes(q)) ||
      (p.soWhat && p.soWhat.toLowerCase().includes(q)) ||
      (p.visualPrompt && p.visualPrompt.toLowerCase().includes(q)) ||
      p.hashtags.some((h) => h.toLowerCase().includes(q))
    );
  });

  const totalHooks = posts.reduce((acc, p) => acc + (p.hooks.length || 0), 0);

  return (
    <div className="flex-1 flex flex-col h-full bg-white/5 p-4 lg:p-6 overflow-y-auto custom-scrollbar backdrop-blur-xl space-y-5">
      {/* Top Output Stats & Controls Header */}
      <div className="flex items-center justify-between flex-wrap gap-4 pb-2 border-b border-white/10">
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
            Output & Batch Editor Workspace
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 font-bold border border-indigo-400/20 shadow-sm">
              {posts.length} {posts.length === 1 ? 'Post' : 'Posts'} Ready
            </span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Select 3 scroll-stopping hooks, copy hashtags & @spatialnomadsllc, and grab creative AI visual prompts
          </p>
        </div>

        {posts.length > 0 && (
          <div className="flex items-center gap-2">
            <button
              onClick={onOpenExport}
              className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-200 text-xs font-semibold border border-white/10 flex items-center gap-1.5 transition-all backdrop-blur-md"
            >
              <Download className="w-3.5 h-3.5 text-indigo-300" />
              Batch Export
            </button>
          </div>
        )}
      </div>

      {/* Stats Bar if posts exist */}
      {posts.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md flex items-center gap-3">
            <div className="p-2 rounded-xl bg-indigo-500/15 text-indigo-300 border border-indigo-400/20">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-400">Generated Items</div>
              <div className="text-base font-bold text-white">{posts.length} Posts</div>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md flex items-center gap-3">
            <div className="p-2 rounded-xl bg-purple-500/15 text-purple-300 border border-purple-400/20">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-400">Hook Variations</div>
              <div className="text-base font-bold text-purple-200">{totalHooks} Options</div>
            </div>
          </div>

          <div className="hidden sm:flex p-3.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md items-center gap-3">
            <div className="p-2 rounded-xl bg-emerald-500/15 text-emerald-300 border border-emerald-400/20">
              <TrendingUp className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-400">Dwell-Time Boost</div>
              <div className="text-base font-bold text-emerald-300">+3.4x High Retention</div>
            </div>
          </div>
        </div>
      )}

      {/* Filter / Search Bar */}
      {posts.length > 0 && (
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search generated posts by keyword or hashtag..."
            className="w-full bg-white/5 border border-white/10 focus:border-indigo-400/80 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-400 outline-none transition-all backdrop-blur-md shadow-inner"
          />
        </div>
      )}

      {/* Main Post Cards List or Empty Placeholder */}
      {isGenerating ? (
        <div className="py-20 flex flex-col items-center justify-center space-y-4 text-center">
          <div className="relative w-12 h-12">
            <div className="absolute inset-0 rounded-full border-4 border-indigo-500/20 border-t-indigo-400 animate-spin" />
            <Boxes className="w-6 h-6 text-indigo-300 absolute inset-0 m-auto animate-pulse" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Synthesizing Spatial Nomad Content...</h3>
            <p className="text-xs text-slate-400 max-w-sm mt-1">
              Constructing scroll-stopping hooks, extracting key takeaways, and crafting custom Midjourney visual prompts.
            </p>
          </div>
        </div>
      ) : posts.length === 0 ? (
        <div className="py-16 px-6 rounded-3xl bg-white/5 border border-dashed border-white/10 backdrop-blur-md text-center flex flex-col items-center justify-center space-y-4 my-auto shadow-2xl">
          <div className="w-16 h-16 rounded-2xl bg-indigo-500/15 border border-indigo-400/20 flex items-center justify-center text-indigo-300 shadow-xl shadow-indigo-500/10">
            <Boxes className="w-8 h-8" />
          </div>
          <div className="max-w-md space-y-1">
            <h3 className="text-base font-bold text-white">Your Workspace is Ready</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Paste your raw newsfeed text on the left panel or click below to try our curated sample brief.
            </p>
          </div>
          <button
            onClick={onLoadSample}
            className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-400 hover:to-purple-400 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-indigo-500/25 transition-all"
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            Load Sample Spatial News Feed
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredPosts.map((post, idx) => (
            <PostCard
              key={post.id}
              post={post}
              index={idx}
              onUpdatePost={onUpdatePost}
              onDeletePost={onDeletePost}
              onGenerateImage={onGenerateImage}
              apiConfig={apiConfig}
            />
          ))}
        </div>
      )}
    </div>
  );
};
