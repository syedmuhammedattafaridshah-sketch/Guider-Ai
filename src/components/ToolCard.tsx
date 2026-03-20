import React, { useState } from 'react';
import { ExternalLink, Star, Info, Zap, DollarSign, Plus, Check, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAppStore } from '../store/useAppStore';
import { SlideView } from './SlideView';
import { cn } from '../lib/utils';

export const ToolCard: React.FC<{ tool: any }> = ({ tool }) => {
  const { language, comparisonQueue, addToComparison, removeFromComparison } = useAppStore();
  const [showDetails, setShowDetails] = useState(false);

  if (!tool) return null;

  const isComparing = comparisonQueue.some(t => t.name === tool.name);

  const toggleComparison = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isComparing) {
      removeFromComparison(tool.name);
    } else {
      addToComparison(tool);
    }
  };

  return (
    <>
      <motion.div 
        whileHover={{ y: -5 }}
        className="glass-card p-6 h-full flex flex-col group cursor-pointer relative overflow-hidden" 
        onClick={() => setShowDetails(true)}
      >
        {/* Hover Glow Effect */}
        <div className="absolute inset-0 bg-gradient-to-br from-gold/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        
        <button
          onClick={toggleComparison}
          className={cn(
            "absolute top-4 right-4 w-10 h-10 rounded-xl border flex items-center justify-center transition-all z-10",
            isComparing 
              ? "bg-gold border-gold text-obsidian shadow-[0_0_15px_rgba(212,175,55,0.4)]" 
              : "bg-white/5 border-white/10 text-white/40 hover:border-gold/50 hover:text-gold hover:bg-gold/5"
          )}
        >
          {isComparing ? <Check className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
        </button>

        <div className="flex justify-between items-start mb-6">
          <div className="w-14 h-14 bg-white/5 rounded-2xl border border-white/10 flex items-center justify-center group-hover:border-gold/40 transition-all duration-300 group-hover:scale-110 group-hover:bg-gold/5">
            <Zap className="w-7 h-7 text-gold" />
          </div>
          <div className="flex items-center gap-1.5 text-gold text-sm font-bold mr-12 bg-gold/5 px-3 py-1 rounded-full border border-gold/10">
            <Star className="w-4 h-4 fill-gold" />
            {tool.rating || '4.8'}
          </div>
        </div>

        <h3 className="text-2xl font-bold mb-3 group-hover:text-gold transition-colors tracking-tight">{tool.name || 'AI Tool'}</h3>
        <p className="text-white/40 text-sm line-clamp-3 mb-8 flex-grow leading-relaxed">
          {tool.description || tool.explanation || 'Advanced AI capabilities for modern research and development.'}
        </p>

        {tool.confidenceScore && (
          <div className="mb-6">
            <div className="flex justify-between text-[10px] font-black text-white/30 uppercase tracking-widest mb-2">
              <span>Oracle Confidence</span>
              <span className="text-gold">{tool.confidenceScore}%</span>
            </div>
            <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${tool.confidenceScore}%` }}
                className="h-full bg-gradient-to-r from-gold/40 to-gold shadow-[0_0_10px_rgba(212,175,55,0.5)]" 
              />
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-2 mb-8">
          {(tool.tags || ['AI', 'Research']).map((tag: string) => (
            <span key={tag} className="px-3 py-1 bg-white/5 rounded-lg text-[9px] font-black uppercase tracking-[0.15em] text-white/30 border border-white/5 group-hover:border-gold/20 group-hover:text-white/60 transition-colors">
              {tag}
            </span>
          ))}
        </div>

        <div className="flex items-center justify-between pt-6 border-t border-white/5">
          <div className="flex items-center gap-2 text-[10px] font-bold text-white/30 uppercase tracking-widest">
            <DollarSign className="w-3.5 h-3.5 text-gold/60" />
            {tool.pricing || 'Freemium'}
          </div>
          <button className="text-gold text-[10px] font-black uppercase tracking-[0.2em] flex items-center gap-2 hover:gap-3 transition-all group/view">
            {language === 'en' ? 'Quick View' : 'فوری دیکھیں'}
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </motion.div>

      <AnimatePresence>
        {showDetails && (
          <SlideView tool={tool} onClose={() => setShowDetails(false)} />
        )}
      </AnimatePresence>
    </>
  );
};
