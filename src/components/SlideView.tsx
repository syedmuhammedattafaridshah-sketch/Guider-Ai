import React, { useState } from 'react';
import { X, ChevronLeft, ChevronRight, Download, Share2, ExternalLink } from 'lucide-react';
import { motion } from 'motion/react';
import { useAppStore } from '../store/useAppStore';

export const SlideView: React.FC<{ tool: any; onClose: () => void }> = ({ tool, onClose }) => {
  const { language } = useAppStore();
  const [currentSlide, setCurrentSlide] = useState(0);

  // Mock slides if not provided
  const slides = tool.slides || [
    { title: 'Overview', content: tool.description },
    { title: 'Architecture', content: tool.architecture || 'Modern Transformer-based architecture with multi-modal capabilities.' },
    { title: 'Use Cases', content: (tool.useCases || ['Research', 'Content Creation']).join(', ') },
    { title: 'Pricing', content: `Tiered pricing starting from ${tool.pricing || 'Free'}.` },
    { title: 'Sentiment', content: tool.sentiment || 'Highly positive user feedback across platforms.' },
  ];

  const next = () => setCurrentSlide((s) => (s + 1) % slides.length);
  const prev = () => setCurrentSlide((s) => (s - 1 + slides.length) % slides.length);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-obsidian/95 backdrop-blur-sm p-6"
    >
      <div className="w-full max-w-5xl h-[80vh] glass-card flex flex-col overflow-hidden relative">
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <div className="flex items-center gap-4">
            <h2 className="text-2xl font-bold text-gold">{tool.name}</h2>
            <span className="px-3 py-1 bg-gold/10 rounded-full text-[10px] text-gold font-bold uppercase tracking-widest">
              Deep Dive Analysis
            </span>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-grow flex items-center justify-center p-12 relative overflow-hidden">
          <motion.div
            key={currentSlide}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-center max-w-2xl"
          >
            <span className="text-gold/40 text-sm font-mono mb-4 block">SECTION {currentSlide + 1} / {slides.length}</span>
            <h3 className="text-4xl font-bold mb-8">{slides[currentSlide].title}</h3>
            <p className="text-xl text-white/70 leading-relaxed">
              {slides[currentSlide].content}
            </p>
          </motion.div>

          <button onClick={prev} className="absolute left-6 p-4 hover:text-gold transition-colors">
            <ChevronLeft className="w-10 h-10" />
          </button>
          <button onClick={next} className="absolute right-6 p-4 hover:text-gold transition-colors">
            <ChevronRight className="w-10 h-10" />
          </button>
        </div>

        <div className="p-6 border-t border-white/10 flex items-center justify-between bg-white/5">
          <div className="flex gap-4">
            <button className="flex items-center gap-2 text-xs font-bold text-white/60 hover:text-gold">
              <Share2 className="w-4 h-4" /> {language === 'en' ? 'Share' : 'شیئر کریں'}
            </button>
            <button className="flex items-center gap-2 text-xs font-bold text-white/60 hover:text-gold">
              <Download className="w-4 h-4" /> {language === 'en' ? 'Export PDF' : 'پی ڈی ایف ایکسپورٹ'}
            </button>
          </div>
          <a
            href={tool.url}
            target="_blank"
            rel="noopener noreferrer"
            className="gold-button flex items-center gap-2 text-sm"
          >
            {language === 'en' ? 'Visit Official Site' : 'آفیشل سائٹ وزٹ کریں'}
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>

        {/* Progress Bar */}
        <div className="absolute bottom-0 left-0 h-1 bg-gold transition-all duration-500" style={{ width: `${((currentSlide + 1) / slides.length) * 100}%` }} />
      </div>
    </motion.div>
  );
};
