// ============================================
// ELECTROMATE AI — Welcome Page (Page 2)
// ============================================

import { motion } from 'framer-motion';
import { AnimatedBackground } from '../components/AnimatedBackground';
import { Zap, Mic, FileText, Code, ChevronRight, ChevronLeft, Globe } from 'lucide-react';

interface Props {
  onNext: () => void;
  onBack: () => void;
}

const FEATURES = [
  { icon: Mic, label: 'Voice First', desc: 'Speak naturally in any language', color: '#00D4FF' },
  { icon: FileText, label: 'File Reader', desc: 'PDF, Images, Code, Docs', color: '#6C63FF' },
  { icon: Code, label: 'Code Gen', desc: 'Arduino, Python, IoT & more', color: '#00FF88' },
  { icon: Globe, label: 'Multilingual', desc: 'English, Kannada, Hindi...', color: '#FFD700' },
];

export const WelcomePage = ({ onNext, onBack }: Props) => {
  return (
    <div className="relative min-h-screen bg-em-black flex items-center justify-center overflow-hidden">
      <AnimatedBackground intensity="low" />

      {/* Radial glow */}
      <div
        className="absolute inset-0 z-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse 60% 50% at 50% 40%, rgba(0,212,255,0.08) 0%, transparent 70%)',
        }}
      />

      <div className="relative z-10 max-w-3xl mx-auto px-6 text-center">
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="inline-flex items-center gap-2 bg-em-cyan/10 border border-em-cyan/30 rounded-full px-4 py-1.5 mb-8"
        >
          <Zap size={12} className="text-em-cyan" />
          <span className="text-xs font-orbitron text-em-cyan tracking-widest">
            AI-POWERED ELECTRONICS ASSISTANT
          </span>
        </motion.div>

        {/* Main heading */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="font-orbitron font-black text-4xl md:text-6xl mb-4"
        >
          Welcome to{' '}
          <span className="text-transparent bg-clip-text bg-gradient-electromate">
            ElectroMate AI
          </span>
        </motion.h1>

        {/* Description */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="font-rajdhani text-gray-400 text-lg md:text-xl leading-relaxed max-w-2xl mx-auto mb-12"
        >
          Your intelligent companion for electronics, IoT, and coding. 
          Ask anything by voice or text — from component pinouts to complete project code.
        </motion.p>

        {/* Feature cards */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12"
        >
          {FEATURES.map((feat, i) => (
            <motion.div
              key={feat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 + i * 0.1 }}
              className="bg-em-card border border-em-border rounded-2xl p-4 hover:border-em-cyan/40 transition-all group"
            >
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center mb-3 mx-auto"
                style={{ backgroundColor: `${feat.color}20` }}
              >
                <feat.icon size={18} style={{ color: feat.color }} />
              </div>
              <p className="font-orbitron text-xs text-white mb-1">{feat.label}</p>
              <p className="font-rajdhani text-xs text-gray-500">{feat.desc}</p>
            </motion.div>
          ))}
        </motion.div>

        {/* Navigation */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="flex items-center justify-center gap-4"
        >
          <button
            onClick={onBack}
            className="flex items-center gap-2 px-6 py-3 rounded-full border border-em-border text-gray-400 hover:border-em-cyan hover:text-em-cyan transition-all font-rajdhani text-sm"
          >
            <ChevronLeft size={16} />
            Back
          </button>
          <button
            onClick={onNext}
            className="flex items-center gap-2 px-8 py-3 rounded-full bg-gradient-to-r from-em-cyan to-em-purple text-white font-orbitron text-sm tracking-wider hover:shadow-[0_0_30px_rgba(0,212,255,0.4)] transition-all"
          >
            Explore Features
            <ChevronRight size={16} />
          </button>
        </motion.div>
      </div>
    </div>
  );
};