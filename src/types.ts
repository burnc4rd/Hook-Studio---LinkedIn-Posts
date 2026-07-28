export interface PostItem {
  id: string;
  title: string;
  hooks: string[];
  activeHookIndex: number;
  summary: string;
  soWhat: string;
  sourceLink: string;
  hashtags: string[];
  visualPrompt: string;
  generatedImage?: string;
  isGeneratingImage?: boolean;
  isEditing?: boolean;
  createdAt: string;
}

export type ToneType = 'visionary' | 'technical' | 'signal' | 'hot-take';

export type VisualStyleType = 
  | 'industrial-ar-field'
  | 'digital-twin-command'
  | 'edge-ai-diagram'
  | 'temporal-evolution-split'
  | 'spatial-3dgs-lab'
  | 'spatial-3d' 
  | 'isometric-vector' 
  | 'photorealistic-lab' 
  | 'lidar-pointcloud';

export type BatchMode = 'auto-batch' | 'single-article';

export interface GenerationOptions {
  tone: ToneType;
  visualStyle: VisualStyleType;
  mode: BatchMode;
}

export interface LinkedInPostAnalytics {
  id: string;
  postTitle: string;
  hookText: string;
  publishDate: string;
  impressions: number;
  engagements: number;
  reactions: number;
  comments: number;
  reposts: number;
  clicks: number;
  engagementRate: number; // e.g. 4.85 for 4.85%
  postUrl?: string;
  contentType?: 'article' | 'text' | 'image' | 'video';
}

export interface ApiConfig {
  provider: 'gemini-server' | 'openrouter' | 'openai';
  customApiKey?: string;
  model?: string;
}
