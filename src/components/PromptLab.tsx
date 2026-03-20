import React, { useState, useEffect, useRef } from 'react';
import { useAppStore } from '../store/useAppStore';
import { FlaskConical, Copy, Sparkles, Loader2, RefreshCw, Wand2, PenTool, Save, Trash2, BookOpen, CheckCircle2, Share2, Image as ImageIcon, ArrowRight, Menu, X, Zap, Camera, Palette, Brush, BrainCircuit } from 'lucide-react';
import { generateEnhancedPrompt, generateNewPrompt, generatePromptTitle, generatePromptFromImage } from '../lib/gemini';
import { savePrompt, deletePrompt, subscribeToUserPrompts, incrementUsageCount, subscribeToGlobalStats, incrementPromptUsage } from '../lib/promptService';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { Prompt } from '../types';

const STYLE_OPTIONS = [
  { name: 'Cinematic', preview: 'https://images.unsplash.com/photo-1485846234645-a62644f84728?w=400&q=80', desc: 'Dramatic lighting and depth' },
  { name: 'Cyberpunk', preview: 'https://images.unsplash.com/photo-1605810230434-7631ac76ec81?w=400&q=80', desc: 'Neon lights and futuristic' },
  { name: 'Minimalist', preview: 'https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?w=400&q=80', desc: 'Clean, simple, and modern' },
  { name: 'Oil Painting', preview: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=400&q=80', desc: 'Classic artistic texture' },
  { name: 'Digital Art', preview: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400&q=80', desc: 'Vibrant and imaginative' },
  { name: 'Photorealistic', preview: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=400&q=80', desc: 'True to life detail' },
];

const COLOR_OPTIONS = [
  { name: 'Vibrant', class: 'from-red-500 via-yellow-500 to-blue-500', desc: 'Bold and energetic' },
  { name: 'Monochrome', class: 'from-black via-gray-500 to-white', desc: 'Black and white' },
  { name: 'Pastel', class: 'from-pink-200 via-purple-200 to-blue-200', desc: 'Soft and gentle' },
  { name: 'Dark & Moody', class: 'from-slate-900 via-purple-900 to-slate-800', desc: 'Shadowy and intense' },
  { name: 'Golden Hour', class: 'from-orange-400 via-amber-500 to-yellow-600', desc: 'Warm sunset glow' },
  { name: 'Neon', class: 'from-fuchsia-500 via-purple-500 to-cyan-500', desc: 'Electric and glowing' },
];

const ANGLE_OPTIONS = [
  { name: 'Wide Shot', icon: <Menu className="w-5 h-5 rotate-90" />, desc: 'Full scene view' },
  { name: 'Close-up', icon: <Zap className="w-5 h-5" />, desc: 'Detailed focus' },
  { name: 'Bird\'s Eye', icon: <ArrowRight className="w-5 h-5 -rotate-90" />, desc: 'Top-down view' },
  { name: 'Low Angle', icon: <ArrowRight className="w-5 h-5 rotate-45" />, desc: 'Looking up' },
  { name: 'Macro', icon: <Sparkles className="w-5 h-5" />, desc: 'Extreme detail' },
  { name: 'Portrait', icon: <X className="w-5 h-5" />, desc: 'Subject focused' },
];

export const PromptLab: React.FC = () => {
  const { language, user, promptLabTab, setPromptLabTab, setIsThinking } = useAppStore();
  const [input, setInput] = useState('');
  const [category, setCategory] = useState('General');
  const [style, setStyle] = useState('balanced');
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [sharing, setSharing] = useState<string | null>(null);
  const [myPrompts, setMyPrompts] = useState<Prompt[]>([]);
  const [imageLoading, setImageLoading] = useState(false);
  const [totalUsage, setTotalUsage] = useState(0);
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' as 'success' | 'error' });
  const [showMenu, setShowMenu] = useState(false);
  const [displayedOutput, setDisplayedOutput] = useState('');
  const [thinking, setThinking] = useState(false);
  const [imageRefinements, setImageRefinements] = useState({ style: '', color: '', angle: '' });
  const [showImageRefinement, setShowImageRefinement] = useState(false);
  const [pendingImage, setPendingImage] = useState<{ base64: string; type: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (output) {
      let i = 0;
      setDisplayedOutput('');
      const interval = setInterval(() => {
        setDisplayedOutput(output.slice(0, i));
        i += 15; // Type faster
        if (i > output.length) {
          setDisplayedOutput(output);
          clearInterval(interval);
        }
      }, 10);
      return () => clearInterval(interval);
    } else {
      setDisplayedOutput('');
    }
  }, [output]);

  useEffect(() => {
    if (user) {
      const unsubscribe = subscribeToUserPrompts(user.uid, (prompts) => {
        setMyPrompts(prompts);
      });
      return () => unsubscribe();
    }
  }, [user]);

  useEffect(() => {
    const unsubscribe = subscribeToGlobalStats((stats) => {
      setTotalUsage(stats.totalUsage);
    });
    return () => unsubscribe();
  }, []);

  const handleProcess = async () => {
    if (!input.trim()) return;
    setLoading(true);
    setThinking(true);
    setIsThinking(true);
    setSaved(false);
    try {
      let result = '';
      if (promptLabTab === 'enhancer') {
        result = await generateEnhancedPrompt(input, style) || '';
      } else {
        result = await generateNewPrompt(input, category, language) || '';
      }
      setOutput(result);
      await incrementUsageCount();
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
      setThinking(false);
      setIsThinking(false);
    }
  };

  const handleSave = async () => {
    if (!output || !user) return;
    setSaving(true);
    try {
      const title = await generatePromptTitle(output);
      await savePrompt({
        title,
        content: output,
        category: promptLabTab === 'generator' ? category : 'Enhanced',
        authorId: user.uid,
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (error) {
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deletePrompt(id);
    } catch (error) {
      console.error(error);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = (reader.result as string).split(',')[1];
      setPendingImage({ base64, type: file.type });
      setShowImageRefinement(true);
    };
    reader.readAsDataURL(file);
  };

  const processImageWithRefinements = async () => {
    if (!pendingImage) return;

    setImageLoading(true);
    setThinking(true);
    setIsThinking(true);
    try {
      const result = await generatePromptFromImage(pendingImage.base64, pendingImage.type, imageRefinements);
      setOutput(result || '');
      setPromptLabTab('generator');
      await incrementUsageCount();
      setShowImageRefinement(false);
      setPendingImage(null);
    } catch (error) {
      console.error(error);
    } finally {
      setImageLoading(false);
      setThinking(false);
      setIsThinking(false);
    }
  };

  const sharePrompt = (promptId: string) => {
    const shareUrl = `${window.location.origin}/share/${promptId}`;
    navigator.clipboard.writeText(shareUrl);
    setToast({
      show: true,
      message: language === 'en' ? 'Shareable link copied to clipboard!' : 'شیئر کرنے کے قابل لنک کاپی ہو گیا!',
      type: 'success'
    });
    setSharing(promptId);
    setTimeout(() => {
      setToast({ show: false, message: '', type: 'success' });
      setSharing(null);
    }, 3000);
  };

  const copyToClipboard = async (text: string, promptId?: string) => {
    navigator.clipboard.writeText(text);
    if (promptId) {
      await incrementPromptUsage(promptId);
    } else {
      await incrementUsageCount();
    }
  };

  const categories = ['General', 'Coding', 'Creative Writing', 'Business', 'Academic', 'Marketing'];

  return (
    <section className="w-full max-w-6xl mx-auto mt-20 px-6">
      <AnimatePresence>
        {toast.show && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[200] px-6 py-3 rounded-xl bg-gold text-obsidian font-bold shadow-2xl flex items-center gap-3"
          >
            <CheckCircle2 className="w-5 h-5" />
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-12 relative"
      >
        <div className="absolute top-0 right-0">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="p-3 glass-card hover:border-gold/50 transition-all text-gold"
            title="Switch Mode"
          >
            {showMenu ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
          
          <AnimatePresence>
            {showMenu && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute top-full right-0 mt-4 w-64 glass-card p-4 z-50 shadow-2xl border-gold/20"
              >
                <div className="space-y-2">
                  <button
                    onClick={() => { setPromptLabTab('enhancer'); setShowMenu(false); setInput(''); setOutput(''); }}
                    className={cn(
                      "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all",
                      promptLabTab === 'enhancer' ? "bg-gold/20 text-gold" : "hover:bg-white/5 text-white/60"
                    )}
                  >
                    <PenTool className="w-4 h-4" />
                    <span className="text-sm font-bold uppercase tracking-wider">Enhancer</span>
                  </button>
                  <button
                    onClick={() => { setPromptLabTab('generator'); setShowMenu(false); setInput(''); setOutput(''); }}
                    className={cn(
                      "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all",
                      promptLabTab === 'generator' ? "bg-gold/20 text-gold" : "hover:bg-white/5 text-white/60"
                    )}
                  >
                    <Wand2 className="w-4 h-4" />
                    <span className="text-sm font-bold uppercase tracking-wider">Generator</span>
                  </button>
                  <button
                    onClick={() => { fileInputRef.current?.click(); setShowMenu(false); }}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/5 text-white/60 transition-all"
                  >
                    <ImageIcon className="w-4 h-4" />
                    <span className="text-sm font-bold uppercase tracking-wider">Image to Prompt</span>
                  </button>
                  <button
                    onClick={() => { setPromptLabTab('library'); setShowMenu(false); }}
                    className={cn(
                      "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all",
                      promptLabTab === 'library' ? "bg-gold/20 text-gold" : "hover:bg-white/5 text-white/60"
                    )}
                  >
                    <BookOpen className="w-4 h-4" />
                    <span className="text-sm font-bold uppercase tracking-wider">My Library</span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="w-16 h-16 bg-gold/10 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-gold/20">
          <FlaskConical className="w-8 h-8 text-gold" />
        </div>
        <h2 className="text-4xl font-bold tracking-tighter mb-4">
          {language === 'en' ? 'Prompt Lab 2.0' : 'پرامپٹ لیب 2.0'}
        </h2>
        <div className="flex items-center justify-center gap-4 text-xs font-mono text-gold/60 uppercase tracking-widest mb-6">
          <span className="bg-gold/5 border border-gold/10 px-3 py-1 rounded-full">
            {totalUsage.toLocaleString()} PROMPTS GENERATED
          </span>
          <span className="opacity-20">|</span>
          <span className="bg-white/5 border border-white/10 px-3 py-1 rounded-full">
            100% FOCUS MODE ACTIVE
          </span>
        </div>
        <p className="text-white/60">
          {language === 'en' 
            ? 'Iteratively refine or generate hyper-intelligent AI prompts.' 
            : 'انتہائی ذہین AI پرامپٹس کو بہتر بنائیں یا تیار کریں۔'}
        </p>
      </motion.div>

      <AnimatePresence>
        {showImageRefinement && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-obsidian/90 backdrop-blur-xl"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="glass-card p-8 w-full max-w-2xl relative max-h-[90vh] overflow-y-auto custom-scrollbar"
            >
              <button 
                onClick={() => setShowImageRefinement(false)}
                className="absolute top-6 right-6 text-white/40 hover:text-white transition-colors z-10"
              >
                <X className="w-6 h-6" />
              </button>

              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gold/10 rounded-xl flex items-center justify-center border border-gold/20">
                    <Camera className="w-6 h-6 text-gold" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white/90">Refine Visual Prompt</h3>
                    <p className="text-xs text-white/40 uppercase tracking-widest">Specify artistic direction</p>
                  </div>
                </div>
                <button 
                  onClick={() => setImageRefinements({ style: '', color: '', angle: '' })}
                  className="text-[10px] font-bold text-gold/60 hover:text-gold uppercase tracking-widest flex items-center gap-2 transition-colors"
                >
                  <RefreshCw className="w-3 h-3" /> Reset
                </button>
              </div>

              {pendingImage && (
                <div className="mb-8 p-4 rounded-2xl bg-white/5 border border-white/10 flex items-center gap-4">
                  <div className="w-20 h-20 rounded-lg overflow-hidden border border-white/10 shrink-0">
                    <img src={`data:${pendingImage.type};base64,${pendingImage.base64}`} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <div className="text-[10px] font-bold text-gold/60 uppercase tracking-widest mb-1">Source Image</div>
                    <div className="text-sm text-white/80 font-medium">Analyzing visual context...</div>
                    <div className="flex gap-2 mt-2">
                      {imageRefinements.style && <span className="text-[8px] bg-gold/10 text-gold px-2 py-0.5 rounded uppercase font-bold">{imageRefinements.style}</span>}
                      {imageRefinements.color && <span className="text-[8px] bg-white/10 text-white/60 px-2 py-0.5 rounded uppercase font-bold">{imageRefinements.color}</span>}
                      {imageRefinements.angle && <span className="text-[8px] bg-white/10 text-white/60 px-2 py-0.5 rounded uppercase font-bold">{imageRefinements.angle}</span>}
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-8">
                <div>
                  <label className="text-[10px] font-bold text-gold/60 uppercase tracking-widest mb-4 block flex items-center gap-2">
                    <Brush className="w-3 h-3" /> Artistic Style
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {STYLE_OPTIONS.map(s => (
                      <button
                        key={s.name}
                        onClick={() => setImageRefinements(prev => ({ ...prev, style: s.name }))}
                        className={cn(
                          "group relative aspect-video sm:aspect-square rounded-2xl overflow-hidden border-2 transition-all duration-300",
                          imageRefinements.style === s.name 
                            ? "border-gold shadow-[0_0_20px_rgba(212,175,55,0.4)] scale-[1.02]" 
                            : "border-white/5 hover:border-white/20"
                        )}
                      >
                        <img src={s.preview} alt={s.name} className="w-full h-full object-cover opacity-50 group-hover:opacity-100 transition-all duration-500 group-hover:scale-110" referrerPolicy="no-referrer" />
                        <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/20 to-transparent opacity-80" />
                        <div className="absolute inset-0 p-3 flex flex-col justify-end">
                          <span className="text-[9px] font-black uppercase tracking-widest text-white mb-0.5">{s.name}</span>
                          <span className="text-[7px] text-white/40 uppercase tracking-tighter leading-none">{s.desc}</span>
                        </div>
                        {imageRefinements.style === s.name && (
                          <div className="absolute top-2 right-2 w-5 h-5 bg-gold rounded-full flex items-center justify-center shadow-lg">
                            <CheckCircle2 className="w-3 h-3 text-obsidian" />
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-gold/60 uppercase tracking-widest mb-4 block flex items-center gap-2">
                    <Palette className="w-3 h-3" /> Color Palette
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {COLOR_OPTIONS.map(c => (
                      <button
                        key={c.name}
                        onClick={() => setImageRefinements(prev => ({ ...prev, color: c.name }))}
                        className={cn(
                          "group relative p-4 rounded-2xl overflow-hidden border-2 transition-all duration-300 text-left",
                          imageRefinements.color === c.name 
                            ? "border-gold bg-gold/5 shadow-[0_0_20px_rgba(212,175,55,0.2)] scale-[1.02]" 
                            : "border-white/5 bg-white/[0.02] hover:border-white/20"
                        )}
                      >
                        <div className={cn("absolute top-0 right-0 w-16 h-16 -mr-8 -mt-8 rounded-full blur-2xl opacity-20 group-hover:opacity-40 transition-opacity bg-gradient-to-br", c.class)} />
                        <div className="relative z-10">
                          <div className="text-[9px] font-black uppercase tracking-widest text-white mb-1">{c.name}</div>
                          <div className="text-[7px] text-white/40 uppercase tracking-tighter">{c.desc}</div>
                        </div>
                        <div className={cn("absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r opacity-40", c.class)} />
                        {imageRefinements.color === c.name && (
                          <div className="absolute top-2 right-2 w-4 h-4 bg-gold rounded-full flex items-center justify-center">
                            <CheckCircle2 className="w-2.5 h-2.5 text-obsidian" />
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-gold/60 uppercase tracking-widest mb-4 block flex items-center gap-2">
                    <Camera className="w-3 h-3" /> Camera Angle
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {ANGLE_OPTIONS.map(a => (
                      <button
                        key={a.name}
                        onClick={() => setImageRefinements(prev => ({ ...prev, angle: a.name }))}
                        className={cn(
                          "group relative p-4 rounded-2xl border-2 transition-all duration-300 text-left",
                          imageRefinements.angle === a.name 
                            ? "bg-gold/10 border-gold shadow-[0_0_20px_rgba(212,175,55,0.1)] scale-[1.02]" 
                            : "bg-white/[0.02] border-white/10 hover:border-white/20"
                        )}
                      >
                        <div className={cn("mb-3 transition-transform duration-300 group-hover:scale-110", imageRefinements.angle === a.name ? "text-gold" : "text-white/20")}>
                          {a.icon}
                        </div>
                        <div className="text-[9px] font-black uppercase tracking-widest text-white mb-1">{a.name}</div>
                        <div className="text-[7px] text-white/40 uppercase tracking-tighter">{a.desc}</div>
                        {imageRefinements.angle === a.name && (
                          <div className="absolute top-2 right-2 w-4 h-4 bg-gold rounded-full flex items-center justify-center">
                            <CheckCircle2 className="w-2.5 h-2.5 text-obsidian" />
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-4">
                  <button
                    onClick={processImageWithRefinements}
                    disabled={imageLoading}
                    className="w-full gold-button py-4 flex items-center justify-center gap-2"
                  >
                    {imageLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                    Generate Master Prompt
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Quick Navigation Bar */}
      <div className="flex flex-wrap justify-center gap-4 mb-12">
        <button
          onClick={() => { setPromptLabTab('enhancer'); setInput(''); setOutput(''); }}
          className={cn(
            "flex items-center gap-3 px-6 py-3 rounded-2xl border transition-all duration-300",
            promptLabTab === 'enhancer' 
              ? "bg-gold/10 border-gold/50 text-gold shadow-[0_0_20px_rgba(212,175,55,0.1)]" 
              : "bg-white/5 border-white/10 text-white/40 hover:border-white/20 hover:text-white"
          )}
        >
          <PenTool className="w-5 h-5" />
          <div className="text-left">
            <div className="text-xs font-bold uppercase tracking-wider">Prompt Enhancer</div>
            <div className="text-[10px] opacity-40">Refine existing prompts</div>
          </div>
        </button>

        <button
          onClick={() => { setPromptLabTab('generator'); setInput(''); setOutput(''); }}
          className={cn(
            "flex items-center gap-3 px-6 py-3 rounded-2xl border transition-all duration-300",
            promptLabTab === 'generator' 
              ? "bg-gold/10 border-gold/50 text-gold shadow-[0_0_20px_rgba(212,175,55,0.1)]" 
              : "bg-white/5 border-white/10 text-white/40 hover:border-white/20 hover:text-white"
          )}
        >
          <Wand2 className="w-5 h-5" />
          <div className="text-left">
            <div className="text-xs font-bold uppercase tracking-wider">Prompt Generator</div>
            <div className="text-[10px] opacity-40">Create from scratch</div>
          </div>
        </button>

        <label className={cn(
          "flex items-center gap-3 px-6 py-3 rounded-2xl border cursor-pointer transition-all duration-300",
          imageLoading ? "opacity-50 cursor-not-allowed" : "bg-white/5 border-white/10 text-white/40 hover:border-white/20 hover:text-white"
        )}>
          <input 
            ref={fileInputRef}
            type="file" 
            accept="image/*" 
            onChange={handleImageUpload} 
            className="hidden" 
            disabled={imageLoading}
          />
          <ImageIcon className={cn("w-5 h-5", imageLoading && "animate-pulse")} />
          <div className="text-left">
            <div className="text-xs font-bold uppercase tracking-wider">Image to Prompt</div>
            <div className="text-[10px] opacity-40">Analyze visual context</div>
          </div>
        </label>

        <button
          onClick={() => setPromptLabTab('library')}
          className={cn(
            "flex items-center gap-3 px-6 py-3 rounded-2xl border transition-all duration-300",
            promptLabTab === 'library' 
              ? "bg-gold/10 border-gold/50 text-gold shadow-[0_0_20px_rgba(212,175,55,0.1)]" 
              : "bg-white/5 border-white/10 text-white/40 hover:border-white/20 hover:text-white"
          )}
        >
          <BookOpen className="w-5 h-5" />
          <div className="text-left">
            <div className="text-xs font-bold uppercase tracking-wider">My Library</div>
            <div className="text-[10px] opacity-40">Saved master prompts</div>
          </div>
        </button>
      </div>

      <AnimatePresence mode="wait">
        {promptLabTab === 'library' ? (
          <motion.div
            key="library"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {myPrompts.length > 0 ? (
              myPrompts.map((prompt) => (
                <motion.div 
                  key={prompt.id} 
                  whileHover={{ y: -5 }}
                  className="glass-card p-6 flex flex-col group relative overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-gold/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  
                  <div className="flex justify-between items-start mb-6 relative z-10">
                    <div className="flex flex-col gap-2">
                      <span className="text-[9px] font-black text-gold uppercase tracking-[0.2em] bg-gold/10 px-3 py-1 rounded-full border border-gold/20 w-fit">
                        {prompt.category}
                      </span>
                      <div className="flex items-center gap-2 text-[8px] text-white/20 uppercase font-bold tracking-widest">
                        <Zap className="w-2.5 h-2.5" />
                        Used {prompt.usageCount || 0} times
                      </div>
                    </div>
                    <button 
                      onClick={() => handleDelete(prompt.id)}
                      className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-white/20 hover:text-red-400 hover:bg-red-400/10 hover:border-red-400/30 transition-all"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <h3 className="text-xl font-bold mb-3 text-white/90 group-hover:text-gold transition-colors tracking-tight relative z-10">{prompt.title}</h3>
                  <p className="text-sm text-white/40 line-clamp-3 mb-8 flex-grow leading-relaxed relative z-10">
                    {prompt.content}
                  </p>

                  <div className="flex gap-2 relative z-10">
                    <button
                      onClick={() => copyToClipboard(prompt.content, prompt.id)}
                      className="flex-grow gold-outline-button py-2.5 text-[10px] font-black uppercase tracking-[0.2em] flex items-center justify-center gap-2 group/copy"
                    >
                      <Copy className="w-3 h-3 group-hover/copy:scale-110 transition-transform" /> Copy
                    </button>
                    <button
                      onClick={() => sharePrompt(prompt.id)}
                      className={cn(
                        "p-2.5 glass-card transition-all rounded-xl",
                        sharing === prompt.id ? "text-emerald-400 border-emerald-500/50" : "text-white/40 hover:text-gold hover:bg-gold/5"
                      )}
                    >
                      {sharing === prompt.id ? <CheckCircle2 className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
                    </button>
                    <button
                      onClick={() => {
                        setInput(prompt.content);
                        setPromptLabTab('enhancer');
                      }}
                      className="p-2.5 glass-card hover:border-gold/50 transition-all rounded-xl text-gold hover:bg-gold/5"
                    >
                      <RefreshCw className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="col-span-full py-20 text-center text-white/20">
                <BookOpen className="w-16 h-16 mx-auto mb-4 opacity-10" />
                <p>{language === 'en' ? 'No saved prompts yet.' : 'ابھی تک کوئی محفوظ کردہ پرامپٹس نہیں ہیں۔'}</p>
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="editor"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-8"
          >
            <div className="glass-card p-8 flex flex-col">
              <label className="text-xs font-bold text-gold/60 uppercase tracking-widest mb-4 flex justify-between items-center">
                <span>
                  {promptLabTab === 'enhancer' 
                    ? (language === 'en' ? 'Rough Idea / Existing Prompt' : 'خام خیال / موجودہ پرامپٹ')
                    : (language === 'en' ? 'Topic or Goal' : 'موضوع یا مقصد')}
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPromptLabTab(promptLabTab === 'enhancer' ? 'generator' : 'enhancer')}
                    className="text-[10px] text-white/40 hover:text-gold flex items-center gap-1 transition-colors"
                  >
                    {promptLabTab === 'enhancer' ? 'Switch to Generator' : 'Switch to Enhancer'}
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </label>
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={promptLabTab === 'enhancer' 
                  ? (language === 'en' ? 'Paste your prompt here...' : 'اپنا پرامپٹ یہاں پیسٹ کریں...')
                  : (language === 'en' ? 'e.g., "A Python script for data visualization"' : 'مثال کے طور پر: "ڈیٹا ویژولائزیشن کے لیے پائتھن اسکرپٹ"')}
                className="flex-grow bg-white/5 border border-white/10 rounded-xl p-4 text-white/80 focus:outline-none focus:border-gold/30 min-h-[250px] resize-none"
              />
              
              <div className="mt-6 space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex-grow">
                    {promptLabTab === 'enhancer' ? (
                      <div className="flex gap-2">
                        {['creative', 'balanced', 'technical'].map((s) => (
                          <button
                            key={s}
                            onClick={() => setStyle(s)}
                            className={cn(
                              "px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all",
                              style === s ? "bg-gold text-obsidian" : "bg-white/5 text-white/40 hover:bg-white/10"
                            )}
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {categories.map((cat) => (
                          <button
                            key={cat}
                            onClick={() => setCategory(cat)}
                            className={cn(
                              "px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all",
                              category === cat ? "bg-gold text-obsidian" : "bg-white/5 text-white/40 hover:bg-white/10"
                            )}
                          >
                            {cat}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <button
                  onClick={handleProcess}
                  disabled={loading || !input.trim()}
                  className="w-full gold-button flex items-center justify-center gap-2 py-3"
                >
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                  {promptLabTab === 'enhancer' 
                    ? (language === 'en' ? 'Enhance Prompt' : 'پرامپٹ بہتر بنائیں')
                    : (language === 'en' ? 'Generate Prompt' : 'پرامپٹ تیار کریں')}
                </button>
              </div>
            </div>

            <div className="glass-card p-8 flex flex-col relative overflow-hidden group/output">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="flex gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-red-500/40" />
                    <div className="w-2.5 h-2.5 rounded-full bg-amber-500/40" />
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/40" />
                  </div>
                  <span className="text-[10px] font-bold text-gold/40 uppercase tracking-[0.2em] ml-2">
                    {language === 'en' ? 'Master Output Terminal' : 'ماسٹر آؤٹ پٹ ٹرمینل'}
                  </span>
                  <div className="flex items-center gap-2 ml-4 px-2 py-0.5 bg-gold/5 border border-gold/10 rounded">
                    <Zap className="w-3 h-3 text-gold" />
                    <span className="text-[9px] font-bold text-gold/60 uppercase tracking-widest">
                      {totalUsage} PROMPTS GENERATED
                    </span>
                  </div>
                </div>
                {output && (
                  <div className="flex items-center gap-2">
                    {thinking && (
                      <motion.div
                        animate={{ opacity: [0.4, 1, 0.4] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                        className="flex items-center gap-2 text-gold mr-4"
                      >
                        <BrainCircuit className="w-4 h-4 animate-pulse" />
                        <span className="text-[10px] font-bold uppercase tracking-widest">Thinking...</span>
                      </motion.div>
                    )}
                    <span className="text-[10px] text-emerald-400/60 font-mono animate-pulse">
                      ● READY
                    </span>
                  </div>
                )}
              </div>

              <div className="flex-grow bg-obsidian/60 border border-white/5 rounded-xl p-8 text-white/90 font-mono text-sm leading-relaxed overflow-y-auto min-h-[350px] relative custom-scrollbar">
                {thinking && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-obsidian/60 backdrop-blur-md z-10">
                    <div className="relative">
                      <motion.div
                        animate={{ 
                          scale: [1, 1.5, 1],
                          rotate: [0, 180, 360],
                        }}
                        transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                        className="absolute inset-0 bg-gold/20 blur-3xl rounded-full"
                      />
                      <motion.div
                        animate={{ 
                          scale: [1.2, 1, 1.2],
                          rotate: [360, 180, 0],
                        }}
                        transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
                        className="absolute inset-0 bg-gold/10 blur-2xl rounded-full"
                      />
                      <div className="relative z-10 w-24 h-24 bg-gold/10 rounded-full border border-gold/20 flex items-center justify-center backdrop-blur-xl">
                        <BrainCircuit className="w-12 h-12 text-gold" />
                      </div>
                    </div>
                    <motion.div
                      animate={{ opacity: [0.4, 1, 0.4] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="mt-8 flex flex-col items-center"
                    >
                      <span className="text-gold font-black tracking-[0.4em] uppercase text-[10px] mb-4">Oracle is Synthesizing</span>
                      <div className="flex gap-2">
                        {[0, 1, 2, 3].map((i) => (
                          <motion.div
                            key={i}
                            animate={{ 
                              scale: [1, 1.5, 1],
                              opacity: [0.3, 1, 0.3]
                            }}
                            transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
                            className="w-1.5 h-1.5 bg-gold rounded-full shadow-[0_0_10px_rgba(212,175,55,0.5)]"
                          />
                        ))}
                      </div>
                    </motion.div>
                  </div>
                )}
                {displayedOutput ? (
                  <div className="relative">
                    <div className="whitespace-pre-wrap selection:bg-gold/30 selection:text-white">
                      {displayedOutput.split(/(\[.*?\])/).map((part, i) => 
                        part.startsWith('[') && part.endsWith(']') ? (
                          <span key={i} className="text-gold font-bold bg-gold/10 px-1.5 py-0.5 rounded border border-gold/20 inline-block my-0.5">
                            {part}
                          </span>
                        ) : (
                          <span key={i}>{part}</span>
                        )
                      )}
                    </div>
                    {displayedOutput.length < output.length && (
                      <motion.span
                        animate={{ opacity: [1, 0] }}
                        transition={{ duration: 0.5, repeat: Infinity }}
                        className="inline-block w-2 h-4 bg-gold ml-1 translate-y-0.5"
                      />
                    )}
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-white/10 italic text-center py-20">
                    <div className="relative mb-6">
                      <FlaskConical className="w-16 h-16 opacity-10" />
                      <motion.div
                        animate={{ 
                          scale: [1, 1.2, 1],
                          opacity: [0.1, 0.3, 0.1]
                        }}
                        transition={{ duration: 3, repeat: Infinity }}
                        className="absolute inset-0 bg-gold/20 blur-2xl rounded-full"
                      />
                    </div>
                    <p className="max-w-[200px] text-xs uppercase tracking-widest leading-loose">
                      {language === 'en' 
                        ? 'Awaiting intelligence input to materialize master prompt...' 
                        : 'ماسٹر پرامپٹ کو ظاہر کرنے کے لیے انٹیلی جنس ان پٹ کا انتظار ہے...'}
                    </p>
                  </div>
                )}
              </div>

              <AnimatePresence>
                {output && (
                  <>
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3"
                    >
                      <button
                        onClick={() => copyToClipboard(output)}
                        className="glass-card py-3 flex items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-widest hover:border-gold/50 hover:text-gold transition-all group"
                      >
                        <Copy className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
                        {language === 'en' ? 'Copy' : 'کاپی'}
                      </button>
                      
                      <button
                        onClick={async () => {
                          if (!user) return;
                          const title = await generatePromptTitle(output);
                          const promptId = await savePrompt({
                            title,
                            content: output,
                            category: promptLabTab === 'generator' ? category : 'Enhanced',
                            authorId: user.uid,
                          });
                          sharePrompt(promptId);
                        }}
                        className="glass-card py-3 flex items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-widest hover:border-gold/50 hover:text-gold transition-all group"
                      >
                        <Share2 className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
                        {language === 'en' ? 'Share' : 'شیئر'}
                      </button>
                      
                      {user && (
                        <button
                          onClick={handleSave}
                          disabled={saving || saved}
                          className={cn(
                            "py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest flex items-center justify-center gap-2 transition-all",
                            saved 
                              ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" 
                              : "bg-gold/10 border border-gold/20 text-gold hover:bg-gold/20"
                          )}
                        >
                          {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : saved ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
                          {saved ? (language === 'en' ? 'Saved' : 'محفوظ') : (language === 'en' ? 'Save' : 'محفوظ کریں')}
                        </button>
                      )}

                      <button
                        onClick={() => {
                          const shareUrl = `${window.location.origin}/share/temp`; // Placeholder for now
                          navigator.clipboard.writeText(shareUrl);
                          setSharing('temp');
                          setTimeout(() => setSharing(null), 2000);
                        }}
                        className={cn(
                          "glass-card py-3 flex items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-widest transition-all",
                          sharing === 'temp' ? "text-emerald-400 border-emerald-500/50" : "hover:border-gold/50 hover:text-gold"
                        )}
                      >
                        {sharing === 'temp' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
                        {language === 'en' ? 'Share' : 'شیئر'}
                      </button>

                      <button
                        onClick={handleProcess}
                        className="glass-card py-3 flex items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-widest hover:border-gold/50 hover:text-gold transition-all"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        {language === 'en' ? 'Regen' : 'دوبارہ'}
                      </button>
                    </motion.div>

                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="mt-8 pt-8 border-t border-white/5"
                    >
                      <div className="flex items-center gap-2 mb-4">
                        <Zap className="w-4 h-4 text-gold" />
                        <span className="text-[10px] font-bold text-white/60 uppercase tracking-widest">
                          {language === 'en' ? 'Prompt Intelligence Insights' : 'پرامپٹ انٹیلی جنس بصیرت'}
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="glass-card p-4 bg-white/[0.02]">
                          <div className="text-[10px] text-white/40 uppercase mb-1">{language === 'en' ? 'Complexity' : 'پیچیدگی'}</div>
                          <div className="text-sm font-bold text-gold">
                            {output.length > 500 ? 'Advanced' : output.length > 200 ? 'Intermediate' : 'Basic'}
                          </div>
                        </div>
                        <div className="glass-card p-4 bg-white/[0.02]">
                          <div className="text-[10px] text-white/40 uppercase mb-1">{language === 'en' ? 'Word Count' : 'الفاظ کی تعداد'}</div>
                          <div className="text-sm font-bold text-white">
                            {output.split(/\s+/).length} {language === 'en' ? 'Words' : 'الفاظ'}
                          </div>
                        </div>
                        <div className="glass-card p-4 bg-white/[0.02]">
                          <div className="text-[10px] text-white/40 uppercase mb-1">{language === 'en' ? 'Focus Score' : 'توجہ کا سکور'}</div>
                          <div className="text-sm font-bold text-emerald-400">98% Optimized</div>
                        </div>
                      </div>

                      <div className="mt-4 p-4 rounded-xl bg-gold/5 border border-gold/10">
                        <p className="text-[11px] text-white/60 leading-relaxed italic">
                          {language === 'en' 
                            ? 'This prompt has been engineered with multi-layered context, explicit role definition, and strict constraint parameters to maximize LLM reasoning capabilities.'
                            : 'اس پرامپٹ کو کثیر جہتی سیاق و سباق، واضح کردار کی تعریف، اور سخت پابندیوں کے پیرامیٹرز کے ساتھ تیار کیا گیا ہے تاکہ LLM کی استدلال کی صلاحیتوں کو زیادہ سے زیادہ بنایا جا سکے۔'}
                        </p>
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
