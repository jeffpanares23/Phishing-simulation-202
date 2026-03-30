import { motion, useMotionValue, useSpring, useTransform, AnimatePresence } from "motion/react";
import React, { useState, useEffect, useMemo, useRef, Suspense } from "react";
import Spline from '@splinetool/react-spline';
import { ASSESSMENT_QUESTIONS, Question, ExamState, Category } from "./constants";
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';
import { RotateCcw } from 'lucide-react';

// --- Animated Icon Component ---

const LordIcon = 'lord-icon' as any;

const ThemedIcon = ({ 
  src, 
  size = 48, 
  trigger = 'hover', 
  colors = 'primary:#10b981,secondary:#3b82f6',
  className = ""
}: { 
  src: string; 
  size?: number; 
  trigger?: 'hover' | 'click' | 'loop' | 'morph' | 'boomerang';
  colors?: string;
  className?: string;
}) => {
  return (
    <div className={`flex items-center justify-center ${className}`}>
      <LordIcon
        src={src}
        trigger={trigger}
        colors={colors}
        style={{ width: size, height: size }}
      />
    </div>
  );
};

// --- UI Components ---

const BackgroundDecor = () => (
  <div className="fixed inset-0 -z-30 overflow-hidden pointer-events-none">
    {/* Deep Layer - Distant Glows */}
    <div className="absolute top-[-10%] left-[-5%] w-[60%] h-[60%] bg-emerald-900/5 blur-[120px] rounded-full animate-pulse-glow" />
    <div className="absolute bottom-[-10%] right-[-5%] w-[60%] h-[60%] bg-blue-900/5 blur-[120px] rounded-full animate-pulse-glow" style={{ animationDelay: '3s' }} />
    
    {/* Middle Layer - Grids and Dots */}
    <div className="absolute inset-0 cyber-grid opacity-[0.02]" />
    <div className="absolute inset-0 moving-grid opacity-[0.03]" />
    <div className="absolute inset-0 cyber-dots opacity-[0.01]" />
    
    {/* Foreground Layer - Scanlines */}
    <div className="scanline opacity-[0.01]" />
    <div className="scanline" style={{ animationDelay: '5s', opacity: 0.005 }} />
  </div>
);

const SplineBackground = () => (
  <div className="fixed inset-0 -z-20 pointer-events-none overflow-hidden">
    <Suspense fallback={<div className="w-full h-full bg-slate-950" />}>
      <Spline 
        scene="https://prod.spline.design/9MoYNFhaIQ14Fc5A/scene.splinecode" 
        className="w-full h-full object-cover scale-110 opacity-30 grayscale-[0.4]"
      />
    </Suspense>
    {/* Stronger gradient mask for better content separation */}
    <div className="absolute inset-0 bg-gradient-to-b from-slate-950/90 via-slate-950/60 to-slate-950/95 pointer-events-none" />
    <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-[4px] pointer-events-none" />
  </div>
);

const ProgressBar = ({ current, total }: { current: number; total: number }) => {
  return (
    <div className="w-full space-y-2">
      <div className="flex justify-between text-xs font-mono text-slate-500 uppercase tracking-normal">
        <span>Progress</span>
        <span>{Math.round((current / total) * 100)}%</span>
      </div>
      <div className="flex gap-1 h-1.5 w-full">
        {Array.from({ length: total }).map((_, i) => (
          <div
            key={i}
            className={`flex-1 rounded-full transition-all duration-500 shadow-[0_0_10px_rgba(16,185,129,0.2)] ${
              i < current ? "bg-emerald-500" : i === current ? "bg-slate-700 animate-pulse" : "bg-slate-800"
            }`}
          />
        ))}
      </div>
    </div>
  );
};

const Timer = ({ seconds }: { seconds: number }) => {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  const isUrgent = seconds < 60;

  return (
    <div className={`flex items-center gap-2 font-mono text-sm px-3 py-1.5 rounded-lg border transition-all duration-300 ${
      isUrgent ? "text-red-400 border-red-400/30 bg-red-400/10 shadow-[0_0_15px_rgba(248,113,113,0.2)]" : "text-emerald-400 border-emerald-400/30 bg-emerald-400/10 shadow-[0_0_15px_rgba(16,185,129,0.2)]"
    }`}>
      <ThemedIcon 
        src={isUrgent ? "https://cdn.lordicon.com/tdrtiskw.json" : "https://cdn.lordicon.com/kbtmbyjh.json"}
        size={24}
        trigger="loop"
        colors={isUrgent ? "primary:#f87171,secondary:#f87171" : "primary:#10b981,secondary:#10b981"}
      />
      <span>{minutes}:{remainingSeconds.toString().padStart(2, '0')}</span>
    </div>
  );
};

const EmailSimulator = ({ data }: { data: Question['simulationData'] }) => {
  if (!data) return null;
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full bg-white rounded-[2rem] overflow-hidden shadow-[0_30px_60px_rgba(0,0,0,0.3)] border border-slate-200 text-slate-800 flex flex-col h-[500px] group/email relative"
    >
      {/* Browser-like Header */}
      <div className="bg-slate-100/80 border-b border-slate-200 p-4 flex items-center gap-3">
        <div className="flex gap-1.5">
          <div className="w-3 h-3 rounded-full bg-red-400" />
          <div className="w-3 h-3 rounded-full bg-amber-400" />
          <div className="w-3 h-3 rounded-full bg-emerald-400" />
        </div>
        <div className="flex-1 bg-white/50 rounded-lg py-1 px-4 text-[10px] text-slate-400 font-mono truncate border border-slate-200/50">
          https://mail.enterprise-secure.internal/view/{Math.random().toString(36).substring(7)}
        </div>
      </div>

      {/* Email Header Area */}
      <div className="bg-white border-b border-slate-100 p-6 flex items-center gap-5 group-hover/email:bg-slate-50/50 transition-colors duration-500">
        <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center group-hover/email:bg-emerald-100 transition-all duration-500 shadow-inner">
          <ThemedIcon 
            src="https://cdn.lordicon.com/bhfjfgqz.json"
            size={32}
            colors="primary:#64748b,secondary:#10b981"
          />
        </div>
        <div className="flex-1 min-w-0 space-y-1">
          <div className="flex justify-between items-start">
            <h4 className="font-bold text-lg text-slate-900 truncate tracking-normal">{data.sender}</h4>
            <span className="text-xs text-slate-400 font-medium bg-slate-100 px-3 py-1 rounded-full">{data.timestamp}</span>
          </div>
          <div className="flex items-center gap-2 group/sender">
            <p className="text-sm text-slate-500 truncate font-medium">&lt;{data.senderEmail}&gt;</p>
            <motion.div 
              initial={{ opacity: 0, x: -10 }}
              whileHover={{ opacity: 1, x: 0 }}
              className="text-[10px] font-bold text-amber-600 bg-amber-100 px-2 py-0.5 rounded border border-amber-200 uppercase tracking-widest cursor-help"
            >
              Verify Source
            </motion.div>
          </div>
        </div>
      </div>

      {/* Subject Line */}
      <div className="px-8 py-5 border-b border-slate-50 bg-slate-50/30">
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Subject:</span>
          <h3 className="font-bold text-base text-slate-800 tracking-normal">{data.subject}</h3>
        </div>
      </div>

      {/* Email Body */}
      <div className="p-8 flex-1 overflow-y-auto text-base leading-relaxed whitespace-pre-wrap font-sans text-slate-600 scrollbar-thin scrollbar-thumb-slate-200">
        <div className="max-w-none prose prose-slate">
          {data.body}
          {data.linkText && data.linkUrl && (
            <div className="mt-4">
              <div className="relative inline-block group/link">
                <a 
                  href="#" 
                  onClick={(e) => e.preventDefault()}
                  className="text-blue-600 hover:text-blue-800 underline font-medium cursor-pointer"
                >
                  {data.linkText}
                </a>
                
                {/* Hover Tooltip for URL Preview */}
                <div className="absolute left-0 bottom-full mb-2 hidden group-hover/link:block z-50 w-max max-w-xs">
                  <div className="bg-slate-900 text-white text-xs rounded-lg p-3 shadow-xl border border-slate-700">
                    <div className="font-mono break-all text-slate-200">
                      {data.actualUrl || data.linkUrl}
                    </div>
                  </div>
                  {/* Tooltip Arrow */}
                  <div className="absolute left-4 top-full w-2 h-2 bg-slate-900 border-b border-r border-slate-700 transform rotate-45 -translate-y-1/2"></div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Attachments Area */}
      {data.attachments && data.attachments.length > 0 && (
        <div className="p-6 bg-slate-50/80 border-t border-slate-200 flex flex-wrap gap-3">
          {data.attachments.map((att, i) => (
            <motion.div 
              key={i} 
              whileHover={{ y: -4, scale: 1.02, borderColor: "rgba(16, 185, 129, 0.4)", backgroundColor: "#fff" }}
              className="flex items-center gap-3 bg-white/80 border border-slate-200 rounded-2xl px-5 py-3 text-sm shadow-sm transition-all cursor-pointer group/att"
            >
              <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center group-hover/att:bg-emerald-500 transition-colors">
                <ThemedIcon 
                  src="https://cdn.lordicon.com/vduvxnqv.json"
                  size={20}
                  colors="primary:#3b82f6,secondary:#ffffff"
                />
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-slate-800 text-xs">{att.name}</span>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-normal">{att.size}</span>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Suspicious Activity Overlay (Subtle) */}
      <div className="absolute top-4 right-4 pointer-events-none">
        <motion.div 
          animate={{ 
            opacity: [0.4, 0.7, 0.4],
            scale: [1, 1.05, 1]
          }}
          transition={{ duration: 3, repeat: Infinity }}
          className="bg-slate-900/10 backdrop-blur-sm border border-white/20 p-2 rounded-lg"
        >
          <ThemedIcon 
            src="https://cdn.lordicon.com/becezzue.json"
            size={20}
            trigger="loop"
            colors="primary:#10b981,secondary:#3b82f6"
          />
        </motion.div>
      </div>
    </motion.div>
  );
};

const TiltCard = ({ children, className, onClick }: { children: React.ReactNode; className?: string; onClick?: () => void; key?: any }) => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseXSpring = useSpring(x);
  const mouseYSpring = useSpring(y);

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["10deg", "-10deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-10deg", "10deg"]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const xPct = mouseX / width - 0.5;
    const yPct = mouseY / height - 0.5;
    x.set(xPct);
    y.set(yPct);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
      className={`relative ${className}`}
    >
      <div style={{ transform: "translateZ(50px)", transformStyle: "preserve-3d" }}>
        {children}
      </div>
    </motion.div>
  );
};

const MouseParallax = ({ children, factor = 20 }: { children: React.ReactNode; factor?: number; key?: any }) => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseXSpring = useSpring(x);
  const mouseYSpring = useSpring(y);

  const translateX = useTransform(mouseXSpring, [-0.5, 0.5], [`-${factor}px`, `${factor}px`]);
  const translateY = useTransform(mouseYSpring, [-0.5, 0.5], [`-${factor}px`, `${factor}px`]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { innerWidth, innerHeight } = window;
    const xPct = e.clientX / innerWidth - 0.5;
    const yPct = e.clientY / innerHeight - 0.5;
    x.set(xPct);
    y.set(yPct);
  };

  return (
    <div onMouseMove={handleMouseMove} className="relative w-full h-full">
      <motion.div style={{ x: translateX, y: translateY }}>
        {children}
      </motion.div>
    </div>
  );
};

const CyberScanner = () => (
  <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-[2.5rem]">
    <motion.div 
      animate={{ 
        top: ["-10%", "110%"],
        opacity: [0, 1, 0]
      }}
      transition={{ 
        duration: 3, 
        repeat: Infinity, 
        ease: "linear" 
      }}
      className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-emerald-500/30 to-transparent shadow-[0_0_15px_rgba(16,185,129,0.5)]"
    />
  </div>
);

// --- Main App ---

export default function App() {
  const [state, setState] = useState<ExamState>({
    currentStep: 'landing',
    currentQuestionIndex: 0,
    answers: {},
    timeLeft: 900, // 15 minutes
    isFinished: false
  });

  const [isAnswerRevealed, setIsAnswerRevealed] = useState(false);

  const questions = ASSESSMENT_QUESTIONS;
  const currentQuestion = questions[state.currentQuestionIndex];

  const currentBriefings = useMemo(() => {
    const categoryBriefings = {
      identification: [
        { label: "Threat Landscape", text: "Phishing attacks are evolving, using sophisticated psychological triggers.", icon: "https://cdn.lordicon.com/msoeawqm.json" },
        { label: "Red Flags", text: "Always scrutinize sender addresses and unexpected urgency.", icon: "https://cdn.lordicon.com/yqzmiobz.json" },
        { label: "Zero Trust", text: "Never assume an email is safe just because it looks official.", icon: "https://cdn.lordicon.com/bhfjfgqz.json" },
        { label: "Social Engineering", text: "Manipulation over technology. Relies on psychology.", icon: "https://cdn.lordicon.com/yqzmiobz.json" },
        { label: "The Golden Rule", text: "If it feels off—it probably is. Verify through another channel.", icon: "https://cdn.lordicon.com/bhfjfgqz.json" }
      ],
      'true-false': [
        { label: "Fact Check", text: "Cybercriminals often mix truth with lies to build credibility.", icon: "https://cdn.lordicon.com/msoeawqm.json" },
        { label: "Common Myths", text: "Legitimate organizations will never ask for your password via email.", icon: "https://cdn.lordicon.com/yqzmiobz.json" },
        { label: "Verification", text: "When in doubt, contact the supposed sender through a known, trusted channel.", icon: "https://cdn.lordicon.com/bhfjfgqz.json" },
        { label: "Why This Matters", text: "Small actions can prevent major incidents.", icon: "https://cdn.lordicon.com/msoeawqm.json" },
        { label: "Stay Alert", text: "Cyber threats don't sleep. Continuous vigilance is your best defense.", icon: "https://cdn.lordicon.com/yqzmiobz.json" }
      ],
      simulation: [
        { label: "Active Defense", text: "Simulated environments help build muscle memory for real-world attacks.", icon: "https://cdn.lordicon.com/msoeawqm.json" },
        { label: "Context is Key", text: "Pay attention to the context of the request. Does it make sense?", icon: "https://cdn.lordicon.com/yqzmiobz.json" },
        { label: "Report It", text: "Identifying a threat is good; reporting it protects the entire organization.", icon: "https://cdn.lordicon.com/bhfjfgqz.json" },
        { label: "Look Closer", text: "Hover over links to inspect the actual destination before clicking.", icon: "https://cdn.lordicon.com/msoeawqm.json" },
        { label: "Trust Your Gut", text: "If an email creates a sense of panic, pause and evaluate.", icon: "https://cdn.lordicon.com/yqzmiobz.json" }
      ]
    };
    
    const pool = categoryBriefings[currentQuestion.category] || categoryBriefings.identification;
    // Deterministic shuffle based on question index so it changes per question but remains stable during renders
    const shuffled = [...pool].sort((a, b) => {
      const hashA = (state.currentQuestionIndex * 13 + pool.indexOf(a) * 7) % 10;
      const hashB = (state.currentQuestionIndex * 13 + pool.indexOf(b) * 7) % 10;
      return hashA - hashB;
    });
    return shuffled.slice(0, 3);
  }, [currentQuestion.category, state.currentQuestionIndex]);

  useEffect(() => {
    let timer: any;
    if (state.currentStep === 'exam' && !state.isFinished && state.timeLeft > 0) {
      timer = setInterval(() => {
        setState(prev => ({ ...prev, timeLeft: prev.timeLeft - 1 }));
      }, 1000);
    } else if (state.timeLeft === 0 && state.currentStep === 'exam') {
      finishExam();
    }
    return () => clearInterval(timer);
  }, [state.currentStep, state.isFinished, state.timeLeft]);

  const handleAnswer = (answer: string) => {
    const newAnswers = { ...state.answers, [currentQuestion.id]: answer };
    setState(prev => ({
      ...prev,
      answers: newAnswers
    }));
    setIsAnswerRevealed(true);
  };

  const handleRevealAndNext = () => {
    if (!isAnswerRevealed) {
      if (currentQuestion.category === 'identification') {
        const newAnswers = { ...state.answers, [currentQuestion.id]: currentQuestion.correctAnswer };
        setState(prev => ({ ...prev, answers: newAnswers }));
      }
      setIsAnswerRevealed(true);
    } else {
      const isLastQuestion = state.currentQuestionIndex === questions.length - 1;

      if (isLastQuestion && allAnswered) {
        finishExam();
      } else {
        // Try to go to next question
        let nextIndex = state.currentQuestionIndex + 1;
        
        // If we're at the end or we want to find unanswered, wrap around
        if (nextIndex >= questions.length) {
          nextIndex = questions.findIndex(q => state.answers[q.id] === undefined);
        }

        if (nextIndex !== -1) {
          setState(prev => ({
            ...prev,
            currentQuestionIndex: nextIndex
          }));
          // If the next question is already answered, show the reveal state
          setIsAnswerRevealed(state.answers[questions[nextIndex].id] !== undefined);
        } else if (isLastQuestion && allAnswered) {
          finishExam();
        }
      }
    }
  };

  const finishExam = (finalAnswers = state.answers) => {
    setState(prev => ({
      ...prev,
      answers: finalAnswers,
      isFinished: true,
      currentStep: 'results'
    }));
  };

  const resetExam = () => {
    setState(prev => ({
      ...prev,
      currentStep: 'landing',
      currentQuestionIndex: 0,
      answers: {},
      timeLeft: 900,
      isFinished: false
    }));
    setIsAnswerRevealed(false);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const allAnswered = useMemo(() => {
    return questions.every(q => state.answers[q.id] !== undefined);
  }, [state.answers, questions]);

  const score = useMemo(() => {
    return questions.reduce((acc, q) => {
      return state.answers[q.id] === q.correctAnswer ? acc + 1 : acc;
    }, 0);
  }, [state.answers, questions]);

  const scorePercentage = Math.round((score / questions.length) * 100);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 md:p-8 relative">
      <BackgroundDecor />
      <SplineBackground />
      <div className="w-full max-w-7xl perspective-1000">
        
        {/* Landing Page */}
        {state.currentStep === 'landing' && (
          <div className="relative w-full h-screen flex flex-col items-center justify-center overflow-hidden py-12 md:py-16">
            
            {/* Parallax Background Layers (Subtle decorative glows) */}
            <div className="absolute inset-0 pointer-events-none">
              <MouseParallax factor={20}>
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500/5 blur-[120px] rounded-full opacity-30" />
              </MouseParallax>
              <MouseParallax factor={-15}>
                <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/5 blur-[120px] rounded-full opacity-30" />
              </MouseParallax>
            </div>

            {/* Floating Cybersecurity Icons - Toned down */}
            <div className="absolute inset-0 pointer-events-none overflow-visible opacity-20">
              {[
                { Icon: "🛡️", top: '15%', left: '10%', delay: 0, scale: 1, blur: '2px' },
                { Icon: "🔒", top: '20%', right: '15%', delay: 1, scale: 0.7, blur: '3px' },
                { Icon: "🔑", bottom: '25%', left: '12%', delay: 2, scale: 0.9, blur: '1px' },
                { Icon: "🌐", bottom: '20%', right: '10%', delay: 3, scale: 1, blur: '2px' },
                { Icon: "🧬", top: '45%', right: '5%', delay: 4, scale: 0.8, blur: '4px' },
                { Icon: "✅", top: '60%', left: '5%', delay: 5, scale: 1.1, blur: '3px' },
              ].map((item, i) => (
                <MouseParallax key={i} factor={i % 2 === 0 ? 15 : -15}>
                  <motion.div
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ 
                      opacity: [0.2, 0.4, 0.2], 
                      scale: item.scale,
                      y: [0, -15, 0],
                      rotate: [0, 5, 0]
                    }}
                    transition={{ 
                      opacity: { duration: 5, repeat: Infinity, ease: "easeInOut", delay: item.delay },
                      y: { duration: 7, repeat: Infinity, ease: "easeInOut", delay: item.delay },
                      rotate: { duration: 9, repeat: Infinity, ease: "easeInOut", delay: item.delay },
                      scale: { duration: 1.5, delay: 0.5 + i * 0.1 }
                    }}
                    style={{ 
                      position: 'absolute', 
                      top: item.top, 
                      left: item.left, 
                      right: item.right, 
                      bottom: item.bottom,
                      filter: `blur(${item.blur})`
                    }}
                    className="text-3xl"
                  >
                    {item.Icon}
                  </motion.div>
                </MouseParallax>
              ))}
            </div>

            <div className="w-full max-w-4xl px-4 z-20">
              {/* Main Content Container - Structured Glassmorphism Card */}
              <motion.div
                initial={{ opacity: 0, y: 30, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="glass-morphism p-8 md:p-16 rounded-[3rem] border border-white/10 relative overflow-hidden text-center space-y-12"
              >
                {/* Subtle Inner Glow */}
                <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent pointer-events-none" />
                
                {/* Top Section: Title and Badge */}
                <div className="space-y-8 relative z-10">
                  <div className="space-y-6">
                    <motion.h1 
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.5, duration: 0.8 }}
                      className="text-5xl md:text-6xl font-bold text-white tracking-normal leading-tight perspective-1000"
                    >
                      <span className="block opacity-90">Phishing Awareness:</span>
                      <span className="block opacity-90 text-2xl md:text-4xl mt-2">Think Before You Click</span>
                    </motion.h1 >
                   <motion.p 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.7, duration: 0.8 }}
                      className="text-slate-400 text-lg md:text-xl max-w-2xl mx-auto leading-relaxed font-medium tracking-normal mt-4"
                    >
                      Protecting Our Workplace from Digital Deception
                    </motion.p>
                  </div>
                </div>

                {/* Bottom Section: Action Buttons */}
                <div className="space-y-8 relative z-10">
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.8, duration: 0.8 }}
                    className="flex flex-col md:flex-row items-center justify-center gap-6"
                  >
                    <motion.button 
                      whileHover={{ scale: 1.05, y: -4, backgroundColor: "#10b981", boxShadow: "0 20px 60px rgba(16,185,129,0.5)" }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => {
                        setState(prev => ({ ...prev, currentStep: 'exam', currentQuestionIndex: 0, answers: {}, timeLeft: 900, isFinished: false }));
                      }}
                      className="w-full md:w-auto px-12 py-6 rounded-[2rem] bg-emerald-500 text-slate-950 font-bold uppercase tracking-widest flex items-center justify-center gap-4 transition-all shadow-2xl text-lg group"
                    >
                      <ThemedIcon 
                        src="https://cdn.lordicon.com/msoeawqm.json"
                        size={32}
                        colors="primary:#0f172a,secondary:#ffffff"
                      />
                      Start Assessment
                    </motion.button>
                  </motion.div>
                </div>
              </motion.div>
            </div>
          </div>
        )}

        {/* Exam Session */}
        {state.currentStep === 'exam' && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-8"
          >
            <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-8">
              <div className="flex-1 w-full space-y-3">
                <div className="flex items-center justify-between text-[10px] font-bold text-emerald-500 uppercase tracking-widest mb-1">
                  <span>Progress Analysis</span>
                  <span className="bg-emerald-500/10 px-3 py-1 rounded-md border border-emerald-500/20">
                    {state.currentQuestionIndex + 1} / {questions.length}
                  </span>
                </div>
                <div className="h-3 w-full bg-white/5 rounded-full overflow-hidden border border-white/5 p-0.5 relative">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${((state.currentQuestionIndex + 1) / questions.length) * 100}%` }}
                    className="h-full bg-gradient-to-r from-emerald-600 to-emerald-400 rounded-full relative"
                  >
                    <motion.div 
                      animate={{ x: ["0%", "100%"], opacity: [0, 1, 0] }}
                      transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                      className="absolute top-0 left-0 w-20 h-full bg-white/30 blur-md"
                    />
                  </motion.div>
                  <div className="absolute inset-0 shadow-[inset_0_2px_4px_rgba(0,0,0,0.3)] pointer-events-none" />
                </div>
                
                {/* Category Navigation Boxes */}
                <div className="flex flex-wrap gap-x-6 gap-y-3 pt-2">
                  {['identification', 'true-false', 'simulation'].map(category => (
                    <div key={category} className="flex items-center gap-2">
                      <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest w-20">{category.replace('-', ' ')}</span>
                      <div className="flex gap-1.5">
                        {questions.map((q, idx) => {
                          if (q.category !== category) return null;
                          const isCurrent = state.currentQuestionIndex === idx;
                          const isAnswered = state.answers[q.id] !== undefined;
                          const isCorrect = state.answers[q.id] === q.correctAnswer;
                          
                          let boxColor = "bg-slate-800/50 border-slate-700/50 text-slate-500 hover:bg-slate-700";
                          if (isCurrent) boxColor = "bg-emerald-500/20 border-emerald-500 text-emerald-400";
                          else if (isAnswered) {
                            if (isCorrect || q.category === 'identification') {
                              boxColor = "bg-emerald-500/20 border-emerald-500/50 text-emerald-400 hover:bg-emerald-500/30";
                            } else {
                              boxColor = "bg-red-500/20 border-red-500/50 text-red-400 hover:bg-red-500/30";
                            }
                          }

                          return (
                            <button
                              key={idx}
                              onClick={() => setState(s => ({ ...s, currentQuestionIndex: idx, showFeedback: false }))}
                              className={`w-6 h-6 rounded border flex items-center justify-center text-[10px] font-bold transition-all ${boxColor}`}
                            >
                              {idx + 1}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-4">
                <motion.button 
                  whileHover={{ scale: 1.1, rotate: -180 }}
                  whileTap={{ scale: 0.9 }}
                  transition={{ duration: 0.4 }}
                  onClick={resetExam} 
                  className="w-12 h-12 rounded-full glass-morphism flex items-center justify-center text-emerald-500 hover:text-white transition-colors border border-emerald-500/20 shadow-xl"
                  title="Reset Exam"
                >
                  <RotateCcw size={24} strokeWidth={2.5} />
                </motion.button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-8">
                <AnimatePresence mode="wait">
                  <motion.div 
                    key={currentQuestion.id}
                    initial={{ opacity: 0, y: 30, scale: 0.95, rotateX: 5 }}
                    animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
                    exit={{ opacity: 0, y: -30, scale: 0.95, rotateX: -5 }}
                    transition={{ type: "spring", damping: 25, stiffness: 120 }}
                    className="glass-morphism p-8 md:p-12 rounded-[3rem] space-y-10 relative overflow-hidden border border-white/10 shadow-[0_40px_80px_rgba(0,0,0,0.4)] preserve-3d"
                  >
                    <CyberScanner />
                    <div className="absolute -top-40 -right-40 w-[500px] h-[500px] bg-emerald-500/5 blur-[120px] rounded-full pointer-events-none" />
                    <div className="absolute -bottom-40 -left-40 w-[400px] h-[400px] bg-blue-500/5 blur-[100px] rounded-full pointer-events-none" />
                    
                    <div className="space-y-6 relative z-10">
                      <motion.div 
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-center gap-4"
                      >
                        <span className="inline-flex items-center gap-2 text-emerald-500 text-[9px] font-bold uppercase tracking-widest bg-emerald-500/10 px-4 py-1.5 rounded-xl border border-emerald-500/20 shadow-inner">
                          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                          {currentQuestion.category.replace('-', ' ')}
                        </span>
                        <div className="h-px flex-1 bg-gradient-to-r from-emerald-500/30 to-transparent" />
                      </motion.div>
                      <h2 className="text-2xl md:text-4xl font-bold text-white leading-tight tracking-normal">
                        {currentQuestion.text}
                      </h2>
                    </div>

                    {currentQuestion.category === 'simulation' && (
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="relative group/sim"
                      >
                        <div className="absolute -inset-2 bg-gradient-to-r from-emerald-500/20 to-blue-500/20 rounded-[2.5rem] blur-xl opacity-0 group-hover/sim:opacity-100 transition duration-1000" />
                        <EmailSimulator data={currentQuestion.simulationData} />
                      </motion.div>
                    )}

                    <div className="grid grid-cols-1 gap-4 relative z-10">
                      {currentQuestion.category === 'identification' ? (
                        <div className="space-y-8">
                          <AnimatePresence>
                            {isAnswerRevealed && (
                              <motion.div 
                                initial={{ opacity: 0, y: 30, scale: 0.9, rotateX: 10 }}
                                animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
                                className="p-8 rounded-[2.5rem] bg-emerald-500/10 border border-emerald-500/20 space-y-6 shadow-2xl relative overflow-hidden group/result"
                              >
                                <motion.div 
                                  animate={{ top: ["0%", "100%", "0%"] }}
                                  transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                                  className="absolute left-0 right-0 h-px bg-emerald-500/40 z-20 pointer-events-none shadow-[0_0_15px_rgba(16,185,129,0.8)]"
                                />
                                <div className="absolute top-0 right-0 p-6 opacity-5">
                                  <ThemedIcon 
                                    src="https://cdn.lordicon.com/yqzmiobz.json"
                                    size={120}
                                    colors="primary:#10b981,secondary:#ffffff"
                                  />
                                </div>
                                <div className="space-y-3 relative z-10">
                                  <h4 className="text-xl text-white font-semibold tracking-normal">Answer: {currentQuestion.correctAnswer}</h4>
                                  <p className="text-slate-400 text-base leading-relaxed font-medium">Explanation: {currentQuestion.explanation}</p>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                          <motion.button
                            whileHover={{ scale: 1.02, y: -4, boxShadow: "0 20px 40px rgba(16, 185, 129, 0.3)" }}
                            whileTap={{ scale: 0.98 }}
                            onClick={handleRevealAndNext}
                            className="w-full py-6 rounded-[2rem] bg-emerald-500 text-slate-950 font-bold uppercase tracking-wider hover:bg-emerald-400 transition-all flex items-center justify-center gap-6 shadow-[0_15px_30px_rgba(0,0,0,0.3)] text-lg group"
                          >
                            {isAnswerRevealed ? (
                              <>
                                {state.currentQuestionIndex === questions.length - 1 && allAnswered ? (
                                  "Complete The Assessment"
                                ) : (
                                  "Next Question"
                                )}
                                <ThemedIcon 
                                  src="https://cdn.lordicon.com/vduvxnqv.json"
                                  size={32}
                                  colors="primary:#0f172a,secondary:#ffffff"
                                />
                              </>
                            ) : (
                              <>
                                Reveal Answer
                                <ThemedIcon 
                                  src="https://cdn.lordicon.com/msoeawqm.json"
                                  size={32}
                                  colors="primary:#0f172a,secondary:#ffffff"
                                />
                              </>
                            )}
                          </motion.button>
                        </div>
                      ) : (
                        <div className="space-y-8">
                          <div className="grid grid-cols-1 gap-4">
                            {currentQuestion.options.map((option, idx) => {
                              const isSelected = state.answers[currentQuestion.id] === option;
                              const isCorrect = option === currentQuestion.correctAnswer;
                              const showFeedback = isAnswerRevealed && isSelected;
                              
                              return (
                                <motion.button
                                  key={option}
                                  initial={{ opacity: 0, y: 15 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  transition={{ delay: 0.2 + idx * 0.1 }}
                                  whileHover={!isAnswerRevealed ? { 
                                    x: 12, 
                                    backgroundColor: "rgba(16, 185, 129, 0.15)", 
                                    borderColor: "rgba(16, 185, 129, 0.5)",
                                    boxShadow: "0 15px 30px rgba(0,0,0,0.3)"
                                  } : {}}
                                  whileTap={!isAnswerRevealed ? { scale: 0.99 } : {}}
                                  onClick={() => !isAnswerRevealed && handleAnswer(option)}
                                  disabled={isAnswerRevealed}
                                  className={`group flex items-center justify-between p-6 rounded-2xl border transition-all text-left relative overflow-hidden ${
                                    isAnswerRevealed 
                                      ? isSelected 
                                        ? isCorrect 
                                          ? "border-emerald-500/50 bg-emerald-500/20" 
                                          : "border-red-500/50 bg-red-500/20"
                                        : isCorrect
                                          ? "border-emerald-500/30 bg-emerald-500/10"
                                          : "border-white/5 bg-white/5 opacity-50"
                                      : "border-white/10 bg-white/5 hover:border-emerald-500/30"
                                  }`}
                                >
                                  {!isAnswerRevealed && <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />}
                                  <span className={`font-semibold text-lg tracking-normal relative z-10 ${
                                    isAnswerRevealed 
                                      ? isSelected 
                                        ? isCorrect ? "text-emerald-400" : "text-red-400"
                                        : isCorrect ? "text-emerald-400/70" : "text-slate-500"
                                      : "text-slate-300 group-hover:text-white"
                                  }`}>{option}</span>
                                  
                                  <div className={`w-12 h-12 rounded-[1.2rem] border flex items-center justify-center transition-all duration-500 relative z-10 shadow-inner ${
                                    isAnswerRevealed
                                      ? isSelected
                                        ? isCorrect
                                          ? "border-emerald-500/50 bg-emerald-500/20"
                                          : "border-red-500/50 bg-red-500/20"
                                        : isCorrect
                                          ? "border-emerald-500/30 bg-emerald-500/10"
                                          : "border-white/10 bg-transparent"
                                      : "border-white/10 group-hover:border-emerald-500/50 group-hover:bg-emerald-500/20"
                                  }`}>
                                    {isAnswerRevealed && isSelected ? (
                                      <ThemedIcon 
                                        src={isCorrect ? "https://cdn.lordicon.com/yqzmiobz.json" : "https://cdn.lordicon.com/tdrtiskw.json"}
                                        size={24}
                                        colors={isCorrect ? "primary:#10b981,secondary:#ffffff" : "primary:#f87171,secondary:#ffffff"}
                                      />
                                    ) : (
                                      <ThemedIcon 
                                        src="https://cdn.lordicon.com/vduvxnqv.json"
                                        size={24}
                                        className={`transition-all ${isAnswerRevealed ? 'opacity-0' : 'opacity-0 group-hover:opacity-100'}`}
                                        colors="primary:#ffffff,secondary:#10b981"
                                      />
                                    )}
                                  </div>
                                </motion.button>
                              );
                            })}
                          </div>

                          <AnimatePresence>
                            {isAnswerRevealed && (
                              <motion.div 
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className={`p-6 rounded-[2rem] border space-y-4 shadow-xl ${
                                  state.answers[currentQuestion.id] === currentQuestion.correctAnswer
                                    ? "bg-emerald-500/10 border-emerald-500/20"
                                    : "bg-red-500/10 border-red-500/20"
                                }`}
                              >
                                <div className="flex items-center gap-3">
                                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                                    state.answers[currentQuestion.id] === currentQuestion.correctAnswer ? "bg-emerald-500/20" : "bg-red-500/20"
                                  }`}>
                                    <ThemedIcon 
                                      src={state.answers[currentQuestion.id] === currentQuestion.correctAnswer ? "https://cdn.lordicon.com/yqzmiobz.json" : "https://cdn.lordicon.com/tdrtiskw.json"}
                                      size={20}
                                      colors={state.answers[currentQuestion.id] === currentQuestion.correctAnswer ? "primary:#10b981,secondary:#ffffff" : "primary:#f87171,secondary:#ffffff"}
                                    />
                                  </div>
                                  <span className={`font-bold uppercase tracking-widest text-xs ${
                                    state.answers[currentQuestion.id] === currentQuestion.correctAnswer ? "text-emerald-500" : "text-red-500"
                                  }`}>
                                    {state.answers[currentQuestion.id] === currentQuestion.correctAnswer ? "Correct Analysis" : "Incorrect Analysis"}
                                  </span>
                                </div>
                                <p className="text-slate-300 text-base leading-relaxed font-medium">
                                  {currentQuestion.explanation}
                                </p>
                                <motion.button
                                  whileHover={{ scale: 1.02 }}
                                  whileTap={{ scale: 0.98 }}
                                  onClick={handleRevealAndNext}
                                  className="w-full mt-4 py-4 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-3 text-sm"
                                >
                                  Proceed to Next Phase
                                  <ThemedIcon 
                                    src="https://cdn.lordicon.com/vduvxnqv.json"
                                    size={20}
                                    colors="primary:#ffffff,secondary:#ffffff"
                                  />
                                </motion.button>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      )}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="lg:col-span-4 space-y-8">
                <motion.div 
                  initial={{ opacity: 0, x: 40 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 }}
                  className="glass-morphism p-10 rounded-[2.5rem] space-y-8 border border-white/10 shadow-2xl relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500/5 blur-[60px] rounded-full -translate-y-1/2 translate-x-1/2" />
                  <h4 className="text-xl font-bold text-white flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 flex items-center justify-center shadow-inner border border-emerald-500/20">
                        <ThemedIcon 
                          src="https://cdn.lordicon.com/wxnxiano.json"
                          size={24}
                          colors="primary:#10b981,secondary:#ffffff"
                        />
                      </div>
                      Intelligence Briefing
                    </div>
                    <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                      <span className="text-[7px] font-bold text-emerald-500 uppercase tracking-widest">Live</span>
                    </div>
                  </h4>
                  <ul className="space-y-6">
                    {currentBriefings.map((item, i) => (
                      <motion.li 
                        key={`${state.currentQuestionIndex}-${i}`} 
                        initial={{ opacity: 0, x: 30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.5 + i * 0.15 }}
                        className="flex gap-4 group"
                      >
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2.5 shrink-0 group-hover:scale-150 group-hover:shadow-[0_0_10px_rgba(16,185,129,0.8)] transition-all" />
                        <div className="space-y-1">
                          <p className="text-[9px] font-bold text-emerald-500 uppercase tracking-widest flex items-center gap-2">
                            <ThemedIcon 
                              src={item.icon}
                              size={20}
                              colors="primary:#10b981,secondary:#ffffff"
                            />
                            {item.label}
                          </p>
                          <p className="text-base text-slate-400 leading-relaxed font-medium group-hover:text-slate-300 transition-colors">{item.text}</p>
                        </div>
                      </motion.li>
                    ))}
                  </ul>
                </motion.div>
                <motion.div 
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.8 }}
                  className="p-10 rounded-[2.5rem] border border-emerald-500/20 bg-emerald-500/5 relative overflow-hidden shadow-2xl group"
                >
                  <motion.div 
                    animate={{ height: ["0%", "100%", "0%"] }}
                    transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                    className="absolute top-0 left-0 w-1 bg-emerald-500/40" 
                  />
                  <p className="text-base text-emerald-400/90 font-mono leading-relaxed italic font-medium group-hover:text-emerald-300 transition-colors">
                    "Cybersecurity is a shared responsibility. Your vigilance determines the outcome."
                  </p>
                </motion.div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Results Dashboard */}
        {state.currentStep === 'results' && (
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            <div className="glass-morphism p-12 rounded-[3.5rem] text-center space-y-10 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-emerald-500 via-blue-500 to-emerald-500 animate-pulse" />
              
              <motion.div 
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", damping: 15, stiffness: 100, delay: 0.2 }}
                className="inline-flex items-center justify-center w-32 h-32 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 mb-4 shadow-[0_0_40px_rgba(16,185,129,0.2)]"
              >
                <ThemedIcon 
                  src="https://cdn.lordicon.com/lupuorrc.json"
                  size={80}
                  trigger="loop"
                  colors="primary:#10b981,secondary:#ffffff"
                />
              </motion.div>

              <div className="space-y-3">
                <h2 className="text-4xl md:text-5xl font-bold text-white tracking-normal">Assessment Complete</h2>
                <p className="text-slate-400 text-lg font-medium">Cybersecurity Starts With You</p>
              </div>

              <div className="flex flex-col md:flex-row items-center justify-center gap-8 py-12 bg-white/5 rounded-[2.5rem] border border-white/5 relative z-10">
                <div className="flex-1 w-full max-w-xs h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="80%" data={[
                      { subject: 'Identification', A: questions.filter(q => q.category === 'identification').length, fullMark: 5 },
                      { subject: 'True/False', A: questions.filter(q => q.category === 'true-false' && state.answers[q.id] === q.correctAnswer).length, fullMark: 5 },
                      { subject: 'Simulation', A: questions.filter(q => q.category === 'simulation' && state.answers[q.id] === q.correctAnswer).length, fullMark: 5 },
                    ]}>
                      <PolarGrid stroke="rgba(255,255,255,0.1)" />
                      <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                      <Radar name="Performance" dataKey="A" stroke="#10b981" fill="#10b981" fillOpacity={0.6} />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>

                <div className="flex flex-col md:flex-row items-center justify-center gap-12 flex-1">
                  <div className="text-center space-y-2">
                    <motion.div 
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4 }}
                      className="text-5xl md:text-7xl font-bold text-white tracking-normal"
                    >
                      {scorePercentage}%
                    </motion.div>
                    <div className="text-xs font-bold text-emerald-500 uppercase tracking-wider">Overall Score</div>
                  </div>
                  <div className="h-20 w-px bg-white/10 hidden md:block" />
                  <div className="text-center space-y-2">
                    <motion.div 
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.5 }}
                      className="text-5xl md:text-7xl font-bold text-white tracking-normal"
                    >
                      {score}/{questions.length}
                    </motion.div>
                    <div className="text-xs font-bold text-emerald-500 uppercase tracking-wider">Items Correct</div>
                  </div>
                  <div className="h-20 w-px bg-white/10 hidden md:block" />
                  <div className="text-center space-y-2">
                    <motion.div 
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.6 }}
                      className={`text-3xl md:text-5xl font-bold tracking-normal ${scorePercentage >= 80 ? "text-emerald-400" : scorePercentage >= 50 ? "text-blue-400" : "text-red-400"}`}
                    >
                      {scorePercentage >= 80 ? "DEFENDER" : scorePercentage >= 50 ? "AWARE" : "VULNERABLE"}
                    </motion.div>
                    <div className="text-xs font-bold text-emerald-500 uppercase tracking-wider">Status Level</div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 relative z-10">
                {[
                  { label: 'Identification', score: questions.filter(q => q.category === 'identification').length, total: 5, colorClass: 'bg-emerald-500' },
                  { label: 'True/False', score: questions.filter(q => q.category === 'true-false' && state.answers[q.id] === q.correctAnswer).length, total: 5, colorClass: 'bg-blue-500' },
                  { label: 'Simulation', score: questions.filter(q => q.category === 'simulation' && state.answers[q.id] === q.correctAnswer).length, total: 5, colorClass: 'bg-emerald-500' }
                ].map((cat, i) => (
                  <div key={i} className="glass-morphism p-6 rounded-2xl border border-white/5 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{cat.label}</span>
                      <span className="text-lg font-bold text-white">{cat.score}/{cat.total}</span>
                    </div>
                    <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${(cat.score / cat.total) * 100}%` }}
                        className={`h-full ${cat.colorClass}`}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left relative z-10 mt-8">
                {['identification', 'true-false', 'simulation'].map((category, colIndex) => (
                  <div key={category} className="space-y-4">
                    {questions.filter(q => q.category === category).map((q, i) => {
                      const isCorrect = q.category === 'identification' || state.answers[q.id] === q.correctAnswer;
                      return (
                          <motion.div 
                            key={q.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.7 + (colIndex * 5 + i) * 0.05 }}
                            className={`p-6 rounded-2xl border ${isCorrect ? "border-emerald-500/20 bg-emerald-500/5" : "border-red-500/20 bg-red-500/5"}`}
                          >
                            <div className="flex items-start gap-4">
                              <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${isCorrect ? "bg-emerald-500/20" : "bg-red-500/20"}`}>
                                <ThemedIcon 
                                  src={isCorrect ? "https://cdn.lordicon.com/yqzmiobz.json" : "https://cdn.lordicon.com/tdrtiskw.json"}
                                  size={20}
                                  colors={isCorrect ? "primary:#10b981,secondary:#ffffff" : "primary:#f87171,secondary:#ffffff"}
                                />
                              </div>
                              <div className="space-y-2">
                                <p className="text-base font-semibold text-white leading-tight">{q.text}</p>
                                {!isCorrect && <p className="text-sm text-slate-400 leading-relaxed font-medium">Correct: <span className="text-emerald-400">{q.correctAnswer}</span>. {q.explanation}</p>}
                                {isCorrect && <p className="text-sm text-emerald-500/60 leading-relaxed font-medium italic">{q.explanation}</p>}
                              </div>
                            </div>
                          </motion.div>
                      );
                    })}
                  </div>
                ))}
              </div>

              <div className="pt-12 flex flex-col md:flex-row items-center justify-center gap-6">
                <motion.button 
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={resetExam}
                  className="w-full md:w-auto px-12 py-5 rounded-2xl bg-white text-slate-950 font-bold uppercase tracking-widest hover:bg-emerald-50 transition-all flex items-center justify-center gap-3 shadow-xl group"
                >
                  <motion.div
                    whileHover={{ rotate: -180 }}
                    transition={{ duration: 0.4 }}
                  >
                    <RotateCcw size={24} strokeWidth={2.5} className="text-emerald-500" />
                  </motion.div>
                  Retake Assessment
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}

      </div>
    </div>
  );
}
