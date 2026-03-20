import React, { useEffect, useState } from 'react';
import { getPromptById, incrementPromptUsage } from '../lib/promptService';
import { Prompt } from '../types';
import { Copy, Loader2, Sparkles, FlaskConical } from 'lucide-react';
import { motion } from 'motion/react';

interface SharedPromptProps {
  promptId: string;
}

export const SharedPrompt: React.FC<SharedPromptProps> = ({ promptId }) => {
  const [prompt, setPrompt] = useState<Prompt | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchPrompt = async () => {
      try {
        const data = await getPromptById(promptId);
        setPrompt(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchPrompt();
  }, [promptId]);

  const copyToClipboard = async () => {
    if (prompt) {
      navigator.clipboard.writeText(prompt.content);
      setCopied(true);
      try {
        await incrementPromptUsage(promptId);
      } catch (error) {
        console.error('Failed to increment usage:', error);
      }
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-gold animate-spin" />
      </div>
    );
  }

  if (!prompt) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-center px-6">
        <FlaskConical className="w-16 h-16 text-white/10 mb-6" />
        <h2 className="text-2xl font-bold mb-2">Prompt Not Found</h2>
        <p className="text-white/40">This shared link may have expired or the prompt was deleted.</p>
        <a href="/" className="mt-8 gold-button px-8 py-3">Go Home</a>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-20 px-6 max-w-4xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-10 relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
          <Sparkles className="w-32 h-32 text-gold" />
        </div>

        <div className="flex items-center gap-4 mb-8">
          <span className="text-[10px] font-bold text-gold uppercase tracking-widest bg-gold/10 px-3 py-1 rounded-full border border-gold/20">
            {prompt.category}
          </span>
          <span className="text-[10px] text-white/40 uppercase tracking-widest">
            Shared via Guider AI
          </span>
        </div>

        <h1 className="text-4xl font-bold tracking-tighter mb-6 text-white/90 leading-tight">
          {prompt.title}
        </h1>

        <div className="bg-obsidian/60 border border-white/5 rounded-2xl p-8 mb-8 text-white/80 font-mono text-lg leading-relaxed whitespace-pre-wrap relative group">
          {prompt.content.split(/(\[.*?\])/).map((part, i) => 
            part.startsWith('[') && part.endsWith(']') ? (
              <span key={i} className="text-gold font-bold bg-gold/10 px-1 rounded">{part}</span>
            ) : (
              <span key={i}>{part}</span>
            )
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <button
            onClick={copyToClipboard}
            className="flex-grow gold-button py-4 flex items-center justify-center gap-3 text-lg"
          >
            {copied ? (
              <>
                <Sparkles className="w-5 h-5" />
                Copied to Clipboard!
              </>
            ) : (
              <>
                <Copy className="w-5 h-5" />
                Copy Master Prompt
              </>
            )}
          </button>
          <a
            href="/"
            className="glass-card px-8 py-4 flex items-center justify-center gap-2 hover:border-gold/50 transition-all text-white/60 hover:text-white"
          >
            Create Your Own
          </a>
        </div>
      </motion.div>
    </div>
  );
};
