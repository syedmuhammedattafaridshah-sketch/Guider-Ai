import React, { useState, useEffect, useCallback } from 'react';
import { useAppStore } from '../store/useAppStore';
import { Search, Sparkles, TrendingUp, ArrowRight, Loader2, X } from 'lucide-react';
import { generateToolAnalysis, generateSearchSuggestions } from '../lib/gemini';
import { motion, AnimatePresence } from 'motion/react';
import { ToolCard } from './ToolCard';
import { cn } from '../lib/utils';

export const SearchSection: React.FC = () => {
  const { mode, language, setIsThinking } = useAppStore();
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Debounced suggestions
  useEffect(() => {
    const timer = setTimeout(async () => {
      if (query.length > 2) {
        const data = await generateSearchSuggestions(query);
        setSuggestions(data);
        setShowSuggestions(true);
      } else {
        setSuggestions([]);
        setShowSuggestions(false);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [query]);

  const handleSearch = async (searchQuery: string = query) => {
    if (!searchQuery.trim()) return;
    setQuery(searchQuery);
    setShowSuggestions(false);
    setLoading(true);
    setIsThinking(true);
    try {
      const data = await generateToolAnalysis(searchQuery, mode as any, language);
      setResults(Array.isArray(data) ? data : (data.trendingTools || [data]));
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
      setIsThinking(false);
    }
  };

  const categories = [
    { id: 'productivity', label: 'Productivity' },
    { id: 'coding', label: 'Coding' },
    { id: 'design', label: 'Design' },
    { id: 'research', label: 'Research' },
    { id: 'video', label: 'Video' },
  ];

  const placeholders = {
    'problem-solver': language === 'en' ? 'Describe your challenge...' : 'اپنا مسئلہ بیان کریں...',
    'deep-dive': language === 'en' ? 'Enter tool name or URL...' : 'ٹول کا نام یا یو آر ایل درج کریں...',
    'trend-analyst': language === 'en' ? 'Enter category or topic...' : 'زمرہ یا موضوع درج کریں...',
  };

  const modeIcons = {
    'problem-solver': Search,
    'deep-dive': Sparkles,
    'trend-analyst': TrendingUp,
  };

  const Icon = modeIcons[mode as keyof typeof modeIcons] || Search;

  return (
    <section className="w-full max-w-5xl mx-auto mt-20 px-6 relative">
      {/* Oracle Background Elements */}
      <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
        <motion.div
          animate={{ 
            scale: [1, 1.2, 1],
            opacity: [0.1, 0.2, 0.1],
            x: [0, 50, 0],
            y: [0, -30, 0]
          }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-[-10%] left-[-10%] w-[40%] aspect-square bg-gold/20 blur-[120px] rounded-full"
        />
        <motion.div
          animate={{ 
            scale: [1.2, 1, 1.2],
            opacity: [0.05, 0.15, 0.05],
            x: [0, -40, 0],
            y: [0, 60, 0]
          }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-[-20%] right-[-10%] w-[50%] aspect-square bg-gold/10 blur-[150px] rounded-full"
        />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 40 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="text-center mb-16"
      >
        <div className="inline-block mb-6 px-4 py-1.5 rounded-full bg-gold/5 border border-gold/20 backdrop-blur-sm">
          <span className="text-[10px] font-bold text-gold uppercase tracking-[0.3em]">
            {language === 'en' ? 'The Ultimate Intelligence' : 'حتمی ذہانت'}
          </span>
        </div>
        <h1 className="text-6xl md:text-8xl font-black tracking-tighter mb-6 leading-[0.85] bg-gradient-to-b from-white via-white to-white/20 bg-clip-text text-transparent">
          {language === 'en' ? 'The Digital Oracle' : 'ڈیجیٹل اوریکل'}
        </h1>
        <p className="text-white/40 text-lg md:text-xl max-w-2xl mx-auto font-medium tracking-tight">
          {language === 'en' 
            ? 'Hyper-intelligent AI discovery and analysis, powered by Gemini 3.1 Pro.' 
            : 'Gemini 3.1 Pro کے ذریعے چلنے والی، انتہائی ذہین AI دریافت اور تجزیہ۔'}
        </p>
      </motion.div>

      <div className="relative group max-w-3xl mx-auto">
        <div className="absolute -inset-1 bg-gradient-to-r from-gold/20 via-gold/40 to-gold/20 rounded-[2rem] blur-xl opacity-0 group-focus-within:opacity-100 transition-opacity duration-500" />
        <form onSubmit={(e) => { e.preventDefault(); handleSearch(); }} className="relative">
          <div className="absolute inset-y-0 left-6 flex items-center pointer-events-none">
            <Icon className="w-7 h-7 text-gold/40 group-focus-within:text-gold transition-all duration-300 group-focus-within:scale-110" />
          </div>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => query.length > 2 && setShowSuggestions(true)}
            placeholder={placeholders[mode as keyof typeof placeholders]}
            className="w-full bg-obsidian/40 border-2 border-white/5 rounded-[1.8rem] py-7 pl-16 pr-40 text-xl md:text-2xl focus:outline-none focus:border-gold/40 focus:bg-obsidian/60 transition-all shadow-2xl backdrop-blur-2xl text-white placeholder:text-white/20"
          />
          <button
            type="submit"
            disabled={loading}
            className="absolute right-3 top-3 bottom-3 gold-button flex items-center gap-3 px-10 rounded-2xl group/btn"
          >
            {loading ? (
              <Loader2 className="w-6 h-6 animate-spin" />
            ) : (
              <ArrowRight className="w-6 h-6 group-hover/btn:translate-x-1 transition-transform" />
            )}
            <span className="font-bold text-sm uppercase tracking-widest hidden md:inline">
              {language === 'en' ? 'Explore' : 'دریافت کریں'}
            </span>
          </button>
        </form>

        {/* Suggestions Dropdown */}
        <AnimatePresence>
          {showSuggestions && suggestions.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute top-full left-0 right-0 mt-2 glass-card z-50 overflow-hidden"
            >
              {suggestions.map((s, i) => (
                <button
                  key={i}
                  onClick={() => handleSearch(s)}
                  className="w-full text-left px-6 py-4 hover:bg-gold/10 transition-colors flex items-center gap-3 border-b border-white/5 last:border-0"
                >
                  <Search className="w-4 h-4 text-gold/40" />
                  <span className="text-sm text-white/80">{s}</span>
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-6 flex flex-wrap gap-2 justify-center">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => handleSearch(cat.label)}
            className="px-4 py-2 rounded-full bg-white/5 border border-white/10 text-xs font-medium text-white/60 hover:border-gold/30 hover:text-gold transition-all"
          >
            {cat.label}
          </button>
        ))}
      </div>

      <div className="mt-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence mode="popLayout">
          {results.map((tool, idx) => (
            <motion.div
              key={tool.id || idx}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ delay: idx * 0.1 }}
            >
              <ToolCard tool={tool} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </section>
  );
};
