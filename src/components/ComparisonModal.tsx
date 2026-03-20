import React from 'react';
import { X, Check, Minus } from 'lucide-react';
import { motion } from 'motion/react';
import { useAppStore } from '../store/useAppStore';

export const ComparisonModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { comparisonQueue, removeFromComparison, language } = useAppStore();

  const features = [
    { key: 'pricing', label: 'Pricing' },
    { key: 'rating', label: 'Rating' },
    { key: 'category', label: 'Category' },
    { key: 'confidenceScore', label: 'Confidence' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-obsidian/95 backdrop-blur-sm p-6"
    >
      <div className="w-full max-w-6xl glass-card flex flex-col overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <h2 className="text-2xl font-bold text-gold">
            {language === 'en' ? 'Tool Comparison' : 'ٹول کا موازنہ'}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="overflow-x-auto p-6">
          <table className="w-full border-collapse">
            <thead>
              <tr>
                <th className="p-4 text-left text-white/40 text-xs uppercase tracking-widest border-b border-white/10">Feature</th>
                {comparisonQueue.map((tool) => (
                  <th key={tool.name} className="p-4 text-left border-b border-white/10 min-w-[200px]">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-gold">{tool.name}</span>
                      <button 
                        onClick={() => removeFromComparison(tool.name)}
                        className="text-white/20 hover:text-red-400"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {features.map((feature) => (
                <tr key={feature.key} className="border-b border-white/5 last:border-0">
                  <td className="p-4 font-medium text-white/60">{feature.label}</td>
                  {comparisonQueue.map((tool) => (
                    <td key={tool.name} className="p-4 text-sm text-white/80">
                      {tool[feature.key] || 'N/A'}
                      {feature.key === 'confidenceScore' && tool[feature.key] && '%'}
                    </td>
                  ))}
                </tr>
              ))}
              <tr>
                <td className="p-4 font-medium text-white/60">Description</td>
                {comparisonQueue.map((tool) => (
                  <td key={tool.name} className="p-4 text-xs text-white/40 leading-relaxed">
                    {tool.description || tool.explanation}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>

        {comparisonQueue.length === 0 && (
          <div className="p-20 text-center text-white/20 italic">
            {language === 'en' ? 'Add tools to compare' : 'موازنہ کرنے کے لیے ٹولز شامل کریں'}
          </div>
        )}
      </div>
    </motion.div>
  );
};
