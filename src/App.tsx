import React, { useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { ParticleBackground } from './components/ParticleBackground';
import { SearchSection } from './components/SearchSection';
import { PromptLab } from './components/PromptLab';
import { SharedPrompt } from './components/SharedPrompt';
import { useAppStore } from './store/useAppStore';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, incrementVisitorCount } from './lib/firebase';
import { motion, AnimatePresence } from 'motion/react';
import { subscribeToGlobalStats } from './lib/promptService';
import { Zap, Users } from 'lucide-react';

export default function App() {
  const { mode, language, setUser } = useAppStore();
  const [shareId, setShareId] = React.useState<string | null>(null);
  const [totalUsage, setTotalUsage] = React.useState(0);
  const [visitorCount, setVisitorCount] = React.useState(0);

  useEffect(() => {
    // Subscribe to global stats
    const unsubscribeStats = subscribeToGlobalStats((stats) => {
      setTotalUsage(stats.totalUsage);
      setVisitorCount(stats.visitorCount);
    });

    // Increment visitor count once per session
    const hasVisited = sessionStorage.getItem('hasVisited');
    if (!hasVisited) {
      incrementVisitorCount();
      sessionStorage.setItem('hasVisited', 'true');
    }

    const path = window.location.pathname;
    if (path.startsWith('/share/')) {
      setShareId(path.split('/share/')[1]);
    }

    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUser({
          uid: user.uid,
          email: user.email || '',
          displayName: user.displayName || 'User',
          photoURL: user.photoURL || undefined,
          favorites: [],
          language: 'en',
        });
      } else {
        setUser(null);
      }
    });

    return () => {
      unsubscribeStats();
      unsubscribeAuth();
    };
  }, [setUser]);

  return (
    <div className="min-h-screen pb-20 relative overflow-hidden" lang={language}>
      {/* Global Atmospheric Background */}
      <div className="fixed inset-0 -z-10 pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_0%,rgba(212,175,55,0.05)_0%,transparent_50%)]" />
        <div className="absolute bottom-0 right-0 w-full h-full bg-[radial-gradient(circle_at_100%_100%,rgba(212,175,55,0.03)_0%,transparent_50%)]" />
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-[0.03] mix-blend-overlay" />
      </div>
      <ParticleBackground />
      {shareId ? (
        <SharedPrompt promptId={shareId} />
      ) : (
        <>
          <Navbar />
          <main className="pt-32">
            <AnimatePresence mode="wait">
              {mode === 'prompt-lab' ? (
                <motion.div
                  key="prompt-lab"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <PromptLab />
                </motion.div>
              ) : (
                <motion.div
                  key="search-section"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <SearchSection />
                </motion.div>
              )}
            </AnimatePresence>
          </main>
        </>
      )}

      {/* Footer Stats */}
      <footer className="fixed bottom-0 left-0 right-0 py-6 px-8 flex flex-col md:flex-row justify-between items-center text-[10px] text-white/20 font-mono uppercase tracking-[0.2em] bg-obsidian/90 backdrop-blur-xl border-t border-white/5 gap-4">
        <div className="flex flex-col md:flex-row gap-6 items-center">
          <span className="flex items-center gap-2">
            <Zap className="w-3 h-3 text-gold/40" />
            {totalUsage.toLocaleString()} PROMPTS GENERATED
          </span>
          <span className="flex items-center gap-2">
            <Users className="w-3 h-3 text-gold/40" />
            {visitorCount.toLocaleString()} TOTAL VISITORS
          </span>
        </div>
        
        <div className="flex flex-col items-center md:items-end gap-1.5">
          <span className="text-gold/60 font-bold tracking-[0.3em]">A Advanced Ai prompt Generator</span>
          <span className="text-white/40 tracking-[0.15em]">Create By Syed Muhammad Atta Farid</span>
          <span className="text-white/10">© 2026 ALL RIGHTS RESERVED</span>
        </div>
      </footer>
    </div>
  );
}
