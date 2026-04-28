// ============================================
// ELECTROMATE AI — About/Features Page (Page 3)
// Paginated: 1/3, 2/3, 3/3
// ============================================

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AnimatedBackground } from '../components/AnimatedBackground';
import {
  Mic, FileSearch, Code2, Cpu, Zap, Globe, Shield, BarChart3,
  ChevronLeft, ChevronRight, CircuitBoard
} from 'lucide-react';

interface Props {
  onNext: () => void;
  onBack: () => void;
}

const PAGES = [
  {
    title: 'Voice & Language Intelligence',
    subtitle: 'Communicate naturally in your language',
    features: [
      {
        icon: Mic,
        title: 'Voice-First Interface',
        desc: 'Speak your questions naturally. ElectroMate listens, understands, and responds in real-time with high-quality male voice output via ElevenLabs AI.',
        color: '#00D4FF',
        tag: 'ElevenLabs API',
      },
      {
        icon: Globe,
        title: 'Universal Language Support',
        desc: 'Communicates primarily in English. Also supports ಕನ್ನಡ (Kannada), हिंदी (Hindi), Tamil, Arabic, and 50+ more languages.',
        color: '#FFD700',
        tag: 'Multi-lingual',
      },
      {
        icon: Zap,
        title: 'Real-Time Responses',
        desc: 'Powered by Google Gemini 1.5 Flash — one of the fastest AI models available. Get instant answers to complex electronics queries.',
        color: '#00FF88',
        tag: 'Gemini Flash',
      },
      {
        icon: Shield,
        title: 'Smart Personality Modes',
        desc: 'Switch between Friendly (warm & simple), Professional (precise & technical), and Fun (energetic with emojis) modes anytime.',
        color: '#6C63FF',
        tag: '3 Modes',
      },
    ],
  },
  {
    title: 'Electronics & IoT Expertise',
    subtitle: 'Deep knowledge for makers and engineers',
    features: [
      {
        icon: CircuitBoard,
        title: 'Circuit Design Guide',
        desc: 'Get complete circuit explanations with component tables, pin connection diagrams, and step-by-step wiring instructions for any project.',
        color: '#00D4FF',
        tag: 'Circuit AI',
      },
      {
        icon: Cpu,
        title: 'IoT Project Assistant',
        desc: 'Expert guidance for Arduino, ESP32, ESP8266, Raspberry Pi, and all popular IoT platforms. From sensor connections to cloud integration.',
        color: '#FF6B6B',
        tag: 'IoT Expert',
      },
      {
        icon: Code2,
        title: 'Code Generation Engine',
        desc: 'Auto-generate complete, commented code in Arduino C++, MicroPython, Python, JavaScript for any electronics project description.',
        color: '#00FF88',
        tag: 'Auto-Code',
      },
      {
        icon: BarChart3,
        title: 'Structured Output',
        desc: 'Responses always formatted with tables for specs, numbered lists for steps, syntax-highlighted code blocks, and professional headers.',
        color: '#FFD700',
        tag: 'Pro Format',
      },
    ],
  },
  {
    title: 'File Intelligence & Memory',
    subtitle: 'Understand any document or file',
    features: [
      {
        icon: FileSearch,
        title: 'Universal File Reader',
        desc: 'Upload PDFs (datasheets, manuals), Word docs, images of circuits, code files (.ino, .py), Excel specs — ElectroMate reads and analyzes all.',
        color: '#00D4FF',
        tag: '10+ formats',
      },
      {
        icon: Zap,
        title: 'Datasheet Analyzer',
        desc: 'Upload any IC or component datasheet and get instant pin descriptions, operating conditions, and application circuit suggestions in table format.',
        color: '#6C63FF',
        tag: 'PDF Vision',
      },
      {
        icon: Shield,
        title: 'Chat History & Memory',
        desc: 'All conversations saved locally like ChatGPT. Browse past sessions from the sidebar. Continues where you left off, even after closing the browser.',
        color: '#00FF88',
        tag: 'Local Storage',
      },
      {
        icon: Globe,
        title: 'Image Understanding',
        desc: 'Take a photo of any circuit or component and ask questions about it. ElectroMate identifies components, explains connections, and finds issues.',
        color: '#FFD700',
        tag: 'Gemini Vision',
      },
    ],
  },
];

export const AboutPage = ({ onNext, onBack }: Props) => {
  const [currentPage, setCurrentPage] = useState(0);
  const [direction, setDirection] = useState(1);

  const navigate = (dir: number) => {
    const next = currentPage + dir;
    if (next < 0 || next >= PAGES.length) return;
    setDirection(dir);
    setCurrentPage(next);
  };

  const page = PAGES[currentPage];

  return (
    <div className="relative min-h-screen bg-em-black flex flex-col items-center justify-center overflow-hidden">
      <AnimatedBackground intensity="low" />

      <div className="relative z-10 max-w-4xl mx-auto px-6 py-8 w-full">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <p className="font-orbitron text-xs text-em-cyan tracking-widest mb-2">
            FEATURES • PAGE {currentPage + 1} OF {PAGES.length}
          </p>
          <AnimatePresence mode="wait">
            <motion.div
              key={currentPage}
              initial={{ opacity: 0, x: direction * 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction * -30 }}
              transition={{ duration: 0.3 }}
            >
              <h2 className="font-orbitron font-bold text-3xl md:text-4xl text-white mb-2">
                {page.title}
              </h2>
              <p className="font-rajdhani text-gray-400 text-base">
                {page.subtitle}
              </p>
            </motion.div>
          </AnimatePresence>
        </motion.div>

        {/* Feature cards */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage}
            initial={{ opacity: 0, x: direction * 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -50 }}
            transition={{ duration: 0.4 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10"
          >
            {page.features.map((feat, i) => (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                className="bg-em-card border border-em-border rounded-2xl p-5 hover:border-opacity-60 transition-all group relative overflow-hidden"
                style={{ borderColor: `${feat.color}30` }}
              >
                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity rounded-2xl"
                  style={{
                    background: feat.color,
                  }}
                />

                <div className="relative z-10">
                  <div className="flex items-start gap-3 mb-3">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ background: `${feat.color}20` }}
                    >
                      <feat.icon size={18} style={{ color: feat.color }} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-orbitron text-sm text-white">
                          {feat.title}
                        </h3>
                        <span
                          className="text-xs font-rajdhani px-2 py-0.5 rounded-full"
                          style={{
                            background: `${feat.color}20`,
                            color: feat.color,
                          }}
                        >
                          {feat.tag}
                        </span>
                      </div>
                    </div>
                  </div>
                  <p className="font-rajdhani text-gray-400 text-sm leading-relaxed">
                    {feat.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>

        {/* Dot navigation */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {PAGES.map((_, i) => (
            <button
              key={i}
              title={`Go to page ${i + 1}`}
              onClick={() => { setDirection(i > currentPage ? 1 : -1); setCurrentPage(i); }}
              className="transition-all duration-300"
            >
              <div
                className={`rounded-full transition-all duration-300 ${
                  i === currentPage
                    ? 'w-8 h-2 bg-em-cyan'
                    : 'w-2 h-2 bg-em-border hover:bg-gray-500'
                }`}
              />
            </button>
          ))}
        </div>

        {/* Navigation buttons */}
        <div className="flex items-center justify-between">
          <button
            onClick={currentPage === 0 ? onBack : () => navigate(-1)}
            className="flex items-center gap-2 px-6 py-3 rounded-full border border-em-border text-gray-400 hover:border-em-cyan hover:text-em-cyan transition-all font-rajdhani text-sm"
          >
            <ChevronLeft size={16} />
            {currentPage === 0 ? 'Back' : 'Previous'}
          </button>

          <button
            onClick={currentPage === PAGES.length - 1 ? onNext : () => navigate(1)}
            className="flex items-center gap-2 px-8 py-3 rounded-full bg-gradient-to-r from-em-cyan to-em-purple text-white font-orbitron text-xs tracking-wider hover:shadow-[0_0_30px_rgba(0,212,255,0.4)] transition-all"
          >
            {currentPage === PAGES.length - 1 ? 'Get Started' : 'Next'}
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};