import React from 'react';
import { useAppStore } from '../store/useAppStore';
import { Globe } from 'lucide-react';

export const LanguageToggle: React.FC = () => {
  const { language, setLanguage } = useAppStore();

  const toggle = () => {
    setLanguage(language === 'en' ? 'ur' : 'en');
  };

  return (
    <button
      onClick={toggle}
      className="flex items-center gap-2 px-3 py-1.5 glass-card hover:border-gold/50 text-xs font-medium"
    >
      <Globe className="w-3.5 h-3.5 text-gold" />
      {language === 'en' ? 'EN' : 'اردو'}
    </button>
  );
};
