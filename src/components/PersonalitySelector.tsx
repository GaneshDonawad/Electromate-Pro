// ============================================
// ELECTROMATE AI — Personality Mode Selector
// ============================================

import { motion } from 'framer-motion';
import React from 'react';
import { Personality } from '../types';
import { Heart, Briefcase, Smile } from 'lucide-react';

interface Props {
  current: Personality;
  onChange: (p: Personality) => void;
}

const MODES: { key: Personality; label: string; icon: typeof Heart; color: string; desc: string }[] = [
  {
    key: 'friendly',
    label: 'Friendly',
    icon: Heart,
    color: '#FF6B6B',
    desc: 'Warm & helpful',
  },
  {
    key: 'professional',
    label: 'Professional',
    icon: Briefcase,
    color: '#00D4FF',
    desc: 'Technical & precise',
  },
  {
    key: 'fun',
    label: 'Fun',
    icon: Smile,
    color: '#00FF88',
    desc: 'Energetic & creative',
  },
];

export const PersonalitySelector = ({ current, onChange }: Props) => {
  return (
    <div className="px-3 py-2">
      <p className="text-xs font-orbitron text-gray-500 mb-2 tracking-wider">
        AI PERSONALITY
      </p>
      <div className="flex flex-col gap-1.5">
        {MODES.map(mode => (
          <motion.button
            key={mode.key}
            onClick={() => onChange(mode.key)}
            whileTap={{ scale: 0.97 }}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-left transition-all ${
              current === mode.key
                ? 'bg-em-dark border-l-2'
                : 'hover:bg-em-dark/50 border-l-2 border-transparent'
            }`}
            style={
              current === mode.key
                ? { borderLeftColor: mode.color }
                : {}
            }
          >
            <mode.icon
              size={14}
              style={{ color: current === mode.key ? mode.color : '#6b7280' }}
            />
            <div>
              <p
                className="text-xs font-rajdhani font-semibold"
                style={{
                  color: current === mode.key ? mode.color : '#9ca3af',
                }}
              >
                {mode.label}
              </p>
              <p className="text-xs text-gray-600">{mode.desc}</p>
            </div>
            {current === mode.key && (
              <motion.div
                layoutId="personality-indicator"
                className="ml-auto w-1.5 h-1.5 rounded-full"
                style={{ background: mode.color }}
              />
            )}
          </motion.button>
        ))}
      </div>
    </div>
  );
};