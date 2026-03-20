import { create } from 'zustand';
import { AppMode, Language, UserProfile, PromptLabTab } from '../types';

interface AppState {
  mode: AppMode;
  language: Language;
  user: UserProfile | null;
  comparisonQueue: any[];
  promptLabTab: PromptLabTab;
  isThinking: boolean;
  setMode: (mode: AppMode) => void;
  setLanguage: (lang: Language) => void;
  setUser: (user: UserProfile | null) => void;
  setPromptLabTab: (tab: PromptLabTab) => void;
  setIsThinking: (isThinking: boolean) => void;
  addToComparison: (tool: any) => void;
  removeFromComparison: (toolId: string) => void;
  clearComparison: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  mode: 'problem-solver',
  language: 'en',
  user: null,
  comparisonQueue: [],
  promptLabTab: 'enhancer',
  isThinking: false,
  setMode: (mode) => set({ mode }),
  setLanguage: (language) => set({ language }),
  setUser: (user) => set({ user }),
  setPromptLabTab: (promptLabTab) => set({ promptLabTab }),
  setIsThinking: (isThinking) => set({ isThinking }),
  addToComparison: (tool) => set((state) => ({ 
    comparisonQueue: state.comparisonQueue.length < 5 
      ? [...state.comparisonQueue, tool] 
      : state.comparisonQueue 
  })),
  removeFromComparison: (toolId) => set((state) => ({ 
    comparisonQueue: state.comparisonQueue.filter(t => t.id !== toolId) 
  })),
  clearComparison: () => set({ comparisonQueue: [] }),
}));
