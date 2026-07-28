import React, { useState } from 'react';
import { X, Copy, Check, Download, FileText, Code2, Layers } from 'lucide-react';
import { PostItem } from '../types';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  posts: PostItem[];
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  posts,
}) => {
  const [copied, setCopied] = useState(false);
  const [exportType, setExportType] = useState<'markdown' | 'json' | 'clipboard-batch'>('markdown');

  if (!isOpen) return null;

  const generateMarkdown = () => {
    let md = `# Hook Studio Workspace - Batch Content Export\n`;
    md += `*Generated for Spatial Nomads on ${new Date().toLocaleDateString()}*\n\n---\n\n`;

    posts.forEach((p, idx) => {
      const activeHook = p.hooks[p.activeHookIndex] || p.hooks[0] || '';
      let tags = p.hashtags || [];
      if (!tags.some((t) => t.includes('@spatialnomadsllc'))) {
        tags = [...tags, '@spatialnomadsllc'];
      }
      const hashtagsStr = tags.map((h) => (h.startsWith('#') || h.startsWith('@') ? h : `#${h}`)).join(' ');

      md += `## Post #${idx + 1}\n\n`;
      md += `### Selected Hook\n> ${activeHook}\n\n`;
      md += `### All Hook Alternatives\n`;
      p.hooks.forEach((h, hIdx) => {
        md += `${hIdx + 1}. "${h}"\n`;
      });
      md += `\n**Hashtags & Tag:** ${hashtagsStr}\n\n`;
      md += `### Creative AI Visual Prompt\n\`\`\`\n${p.visualPrompt}\n\`\`\`\n\n---\n\n`;
    });

    return md;
  };

  const generateJson = () => {
    return JSON.stringify(posts, null, 2);
  };

  const generateClipboardBatch = () => {
    return posts
      .map((p, idx) => {
        const activeHook = p.hooks[p.activeHookIndex] || p.hooks[0] || '';
        let tags = p.hashtags || [];
        if (!tags.some((t) => t.includes('@spatialnomadsllc'))) {
          tags = [...tags, '@spatialnomadsllc'];
        }
        const hashtagsStr = tags.map((h) => (h.startsWith('#') || h.startsWith('@') ? h : `#${h}`)).join(' ');

        return `--- ITEM #${idx + 1} ---
${activeHook}

${hashtagsStr}

Creative AI Visual Prompt:
${p.visualPrompt}`;
      })
      .join('\n\n========================================\n\n');
  };

  const exportText =
    exportType === 'markdown'
      ? generateMarkdown()
      : exportType === 'json'
      ? generateJson()
      : generateClipboardBatch();

  const handleCopy = () => {
    navigator.clipboard.writeText(exportText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadFile = () => {
    const ext = exportType === 'json' ? 'json' : 'md';
    const blob = new Blob([exportText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `spatial-hook-studio-batch.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xl flex items-center justify-center p-4">
      <div className="bg-slate-900/80 border border-white/10 rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] backdrop-blur-2xl animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-5 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-500/15 text-indigo-300 border border-indigo-400/20">
              <Download className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-white">Batch Export Workspace ({posts.length} Posts)</h3>
              <p className="text-xs text-slate-400">Save as Markdown file, JSON schema, or copy formatted text</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Export Type Tabs */}
        <div className="px-6 pt-4 flex gap-2 border-b border-white/10 bg-white/5 backdrop-blur-md">
          <button
            onClick={() => setExportType('markdown')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-t-xl border-b-2 transition-all flex items-center gap-1.5 ${
              exportType === 'markdown'
                ? 'border-indigo-400 text-indigo-300 bg-white/10'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            Markdown Document (.md)
          </button>

          <button
            onClick={() => setExportType('clipboard-batch')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-t-xl border-b-2 transition-all flex items-center gap-1.5 ${
              exportType === 'clipboard-batch'
                ? 'border-indigo-400 text-indigo-300 bg-white/10'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            LinkedIn Batch Format
          </button>

          <button
            onClick={() => setExportType('json')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-t-xl border-b-2 transition-all flex items-center gap-1.5 ${
              exportType === 'json'
                ? 'border-indigo-400 text-indigo-300 bg-white/10'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            JSON Output
          </button>
        </div>

        {/* Text Preview Box */}
        <div className="p-6 flex-1 overflow-y-auto">
          <pre className="w-full h-full bg-slate-950/80 border border-white/10 rounded-2xl p-4 text-xs font-mono text-slate-200 leading-relaxed whitespace-pre-wrap overflow-x-auto select-all backdrop-blur-md shadow-inner">
            {exportText}
          </pre>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-950/80 border-t border-white/10 flex items-center justify-between backdrop-blur-md">
          <span className="text-xs text-slate-400">{posts.length} items ready for publication</span>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="px-4 py-2 rounded-2xl bg-white/5 hover:bg-white/10 text-slate-200 font-semibold text-xs border border-white/10 flex items-center gap-1.5 transition-all"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  Copied to Clipboard!
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copy Text
                </>
              )}
            </button>

            {exportType !== 'clipboard-batch' && (
              <button
                onClick={handleDownloadFile}
                className="px-4 py-2 rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-400 hover:to-purple-400 text-white font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-indigo-500/25 transition-all"
              >
                <Download className="w-3.5 h-3.5" />
                Download File
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
