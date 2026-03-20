import React, { useState, useEffect } from 'react';
import { useAppStore } from '../store/useAppStore';
import { signInWithGoogle, logout } from '../lib/firebase';
import { LanguageToggle } from './LanguageToggle';
import { User, Users, LogOut, Sparkles, Search, TrendingUp, FlaskConical, Layers, Menu, X, Wand2, PenTool, Image as ImageIcon, BookOpen, BrainCircuit, Zap, ChevronDown } from 'lucide-react';
import { cn } from '../lib/utils';
import { ComparisonModal } from './ComparisonModal';
import { motion, AnimatePresence } from 'motion/react';
import { subscribeToGlobalStats } from '../lib/promptService';

export const Navbar: React.FC = () => {
  const { user, setUser, mode, setMode, language, comparisonQueue, setPromptLabTab, promptLabTab, isThinking } = useAppStore();
  const [showComparison, setShowComparison] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isPromptLabMenuOpen, setIsPromptLabMenuOpen] = useState(false);
  const [totalUsage, setTotalUsage] = useState(0);
  const [visitorCount, setVisitorCount] = useState(0);

  useEffect(() => {
    const unsubscribe = subscribeToGlobalStats((stats) => {
      setTotalUsage(stats.totalUsage);
      setVisitorCount(stats.visitorCount);
    });
    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    try {
      const user = await signInWithGoogle();
      if (user) {
        setUser({
          uid: user.uid,
          email: user.email || '',
          displayName: user.displayName || 'User',
          photoURL: user.photoURL || undefined,
          favorites: [],
          language: 'en',
        });
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleLogout = async () => {
    await logout();
    setUser(null);
  };

  const navItems = [
    { id: 'problem-solver', label: language === 'en' ? 'Problem Solver' : 'مسئلہ حل کرنے والا', icon: Search },
    { id: 'deep-dive', label: language === 'en' ? 'Deep Dive' : 'گہرائی میں مطالعہ', icon: Sparkles },
    { id: 'trend-analyst', label: language === 'en' ? 'Trend Analyst' : 'رجحان تجزیہ کار', icon: TrendingUp },
    { id: 'prompt-lab', label: language === 'en' ? 'Prompt Lab' : 'پرامپٹ لیب', icon: FlaskConical },
  ];

  const promptLabSubItems = [
    { id: 'enhancer', label: 'Prompt Enhancer', icon: PenTool },
    { id: 'generator', label: 'Prompt Generator', icon: Wand2 },
    { id: 'image-to-prompt', label: 'Image to Prompt', icon: ImageIcon },
    { id: 'library', label: 'My Library', icon: BookOpen },
  ];

  return (
    <>
      {/* Top Visitor Bar */}
      <div className="fixed top-0 left-0 right-0 z-[60] bg-obsidian/90 backdrop-blur-md border-b border-gold/20 py-1.5 px-6 flex justify-center items-center">
        <div className="flex items-center gap-3 px-4 py-0.5 bg-gold/5 border border-gold/30 rounded-full shadow-[0_0_15px_rgba(212,175,55,0.1)]">
          <Users className="w-3.5 h-3.5 text-gold animate-pulse" />
          <span className="text-[10px] font-black text-gold uppercase tracking-[0.4em]">
            Total Visitors: <span className="text-white ml-1">{visitorCount.toLocaleString()}</span>
          </span>
        </div>
      </div>

      <nav className="fixed top-[33px] left-0 right-0 z-50 px-6 py-4 flex items-center justify-between glass-card rounded-none border-t-0 border-x-0 bg-obsidian/80 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-gold rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(212,175,55,0.3)]">
            <Sparkles className="text-obsidian w-6 h-6" />
          </div>
          <span className="text-2xl font-bold tracking-tighter text-gold">GUIDER AI</span>
        </div>

        <div className="hidden md:flex items-center gap-8">
          {navItems.map((item) => (
            <div key={item.id} className="relative group">
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setMode(item.id as any)}
                  className={cn(
                    "flex items-center gap-2 text-sm font-medium transition-colors hover:text-gold",
                    mode === item.id ? "text-gold" : "text-white/60"
                  )}
                >
                  <item.icon className="w-4 h-4" />
                  {item.label}
                </button>
                
                {item.id === 'prompt-lab' && (
                  <button
                    onClick={() => setIsPromptLabMenuOpen(!isPromptLabMenuOpen)}
                    className={cn(
                      "p-1 rounded-md hover:bg-white/5 transition-all",
                      isPromptLabMenuOpen ? "text-gold bg-gold/5" : "text-white/40"
                    )}
                  >
                    <Menu className="w-4 h-4" />
                  </button>
                )}
              </div>

              {item.id === 'prompt-lab' && (
                <AnimatePresence>
                  {isPromptLabMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute top-full left-0 mt-4 w-56 glass-card p-2 z-50 shadow-2xl border-gold/20"
                    >
                      <div className="px-3 py-2 border-b border-white/5 mb-1">
                        <span className="text-[10px] font-bold text-white/30 uppercase tracking-widest">Lab Modes</span>
                      </div>
                      {promptLabSubItems.map((sub) => (
                        <button
                          key={sub.id}
                          onClick={() => {
                            setMode('prompt-lab');
                            setPromptLabTab(sub.id as any);
                            setIsPromptLabMenuOpen(false);
                          }}
                          className={cn(
                            "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-all",
                            promptLabTab === sub.id && mode === 'prompt-lab'
                              ? "bg-gold/10 text-gold" 
                              : "text-white/60 hover:bg-white/5 hover:text-white"
                          )}
                        >
                          <sub.icon className="w-4 h-4" />
                          {sub.label}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              )}
            </div>
          ))}
        </div>

        <div className="flex items-center gap-4">
          {isThinking && (
            <motion.div
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="flex items-center gap-2 text-gold px-3 py-1 bg-gold/5 rounded-full border border-gold/20"
            >
              <BrainCircuit className="w-4 h-4 animate-pulse" />
              <span className="text-[10px] font-bold uppercase tracking-widest hidden lg:block">Thinking...</span>
            </motion.div>
          )}

          <div className="hidden lg:flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1 bg-white/5 border border-white/10 rounded-full">
              <Zap className="w-3 h-3 text-gold" />
              <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">
                {totalUsage} PROMPTS
              </span>
            </div>
          </div>

          <button 
            onClick={() => setShowComparison(true)}
            className="relative p-2 glass-card hover:border-gold/50 transition-all"
          >
            <Layers className="w-5 h-5 text-gold" />
            {comparisonQueue.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-gold text-obsidian text-[10px] font-bold rounded-full flex items-center justify-center">
                {comparisonQueue.length}
              </span>
            )}
          </button>
          
          <div className="hidden md:block">
            <LanguageToggle />
          </div>
          
          {user ? (
            <div className="hidden md:flex items-center gap-3">
              <div className="flex flex-col items-end">
                <span className="text-xs font-medium text-white/80">{user.displayName}</span>
                <button onClick={handleLogout} className="text-[10px] text-white/40 hover:text-red-400 flex items-center gap-1">
                  <LogOut className="w-3 h-3" /> Logout
                </button>
              </div>
              <img src={user.photoURL} alt={user.displayName} className="w-10 h-10 rounded-full border border-gold/30" />
            </div>
          ) : (
            <button onClick={handleLogin} className="hidden md:flex gold-button items-center gap-2">
              <User className="w-4 h-4" />
              {language === 'en' ? 'Sign In' : 'سائن ان کریں'}
            </button>
          )}

          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-2 glass-card text-gold"
          >
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            className="fixed inset-0 z-40 bg-obsidian pt-32 px-6 md:hidden"
          >
            <div className="flex flex-col gap-6">
              {navItems.map((item) => (
                <div key={item.id} className="space-y-4">
                  <button
                    onClick={() => {
                      setMode(item.id as any);
                      if (item.id !== 'prompt-lab') setIsMenuOpen(false);
                    }}
                    className={cn(
                      "flex items-center gap-4 text-xl font-bold transition-colors",
                      mode === item.id ? "text-gold" : "text-white/60"
                    )}
                  >
                    <item.icon className="w-6 h-6" />
                    {item.label}
                  </button>

                  {item.id === 'prompt-lab' && mode === 'prompt-lab' && (
                    <div className="pl-10 flex flex-col gap-4 border-l border-gold/20">
                      {promptLabSubItems.map((sub) => (
                        <button
                          key={sub.id}
                          onClick={() => {
                            setPromptLabTab(sub.id as any);
                            setIsMenuOpen(false);
                          }}
                          className="flex items-center gap-3 text-sm text-white/40 hover:text-gold transition-colors"
                        >
                          <sub.icon className="w-4 h-4" />
                          {sub.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              <div className="mt-8 pt-8 border-t border-white/10 space-y-6">
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between px-4 py-2 bg-white/5 rounded-xl border border-white/10">
                    <div className="flex items-center gap-2">
                      <Zap className="w-4 h-4 text-gold" />
                      <span className="text-xs font-bold text-white/40 uppercase tracking-widest">Prompts Generated</span>
                    </div>
                    <span className="text-sm font-bold text-gold">{totalUsage}</span>
                  </div>
                  <div className="flex items-center justify-between px-4 py-2 bg-gold/5 rounded-xl border border-gold/20">
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-gold" />
                      <span className="text-xs font-bold text-gold uppercase tracking-widest">Total Visitors</span>
                    </div>
                    <span className="text-sm font-bold text-gold">{visitorCount}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-white/60 font-medium">Language</span>
                  <LanguageToggle />
                </div>

                {user ? (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <img src={user.photoURL} alt={user.displayName} className="w-10 h-10 rounded-full border border-gold/30" />
                      <span className="text-white/80 font-medium">{user.displayName}</span>
                    </div>
                    <button onClick={handleLogout} className="text-red-400 font-medium">Logout</button>
                  </div>
                ) : (
                  <button onClick={handleLogin} className="w-full gold-button py-4">Sign In</button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showComparison && (
          <ComparisonModal onClose={() => setShowComparison(false)} />
        )}
      </AnimatePresence>
    </>
  );
};
