export type AppMode = 'problem-solver' | 'deep-dive' | 'trend-analyst' | 'prompt-lab';
export type PromptLabTab = 'generator' | 'enhancer' | 'library' | 'image-to-prompt';
export type Language = 'en' | 'ur';

export interface AITool {
  id: string;
  name: string;
  url: string;
  description: string;
  category: string;
  tags: string[];
  pricing: 'free' | 'freemium' | 'paid';
  rating: number;
  reviewsCount: number;
  architecture?: string;
  useCases?: string[];
  technicalSpecs?: Record<string, any>;
  sentiment?: string;
  lastUpdated: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  favorites: string[];
  language: Language;
}

export interface Prompt {
  id: string;
  title: string;
  content: string;
  category: string;
  authorId: string;
  createdAt: string;
  usageCount: number;
}
