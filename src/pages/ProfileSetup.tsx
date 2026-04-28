// ============================================
// ELECTROMATE AI — Profile Setup (Page 5)
// 4-step form: Name, DOB, Profession, College
// ============================================

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AnimatedBackground } from '../components/AnimatedBackground';
import {
  User, Calendar, Briefcase, GraduationCap, ChevronRight, Check
} from 'lucide-react';
import { User as UserType } from '../types';

interface Props {
  onComplete: (data: Partial<UserType>) => void;
  tempName?: string;
}

const PROFESSIONS = [
  'Electronics Engineering Student',
  'Electrical Engineering Student',
  'Computer Science Student',
  'Mechanical Engineering Student',
  'IoT Developer',
  'Embedded Systems Engineer',
  'Robotics Engineer',
  'Hardware Engineer',
  'Hobbyist / Maker',
  'Professor / Educator',
  'Professional Engineer',
  'Other',
];

const STEPS = [
  { id: 0, icon: User, title: 'Your Name', color: '#00D4FF' },
  { id: 1, icon: Calendar, title: 'Date of Birth', color: '#6C63FF' },
  { id: 2, icon: Briefcase, title: 'Profession', color: '#00FF88' },
  { id: 3, icon: GraduationCap, title: 'Institution', color: '#FFD700' },
];

export const ProfileSetup = ({ onComplete, tempName }: Props) => {
  const [step, setStep] = useState(0);
  const [data, setData] = useState({
    name: tempName || '',
    dob: '',
    profession: '',
    college: '',
  });

  const isStepValid = () => {
    switch (step) {
      case 0: return data.name.trim().length >= 2;
      case 1: return data.dob !== '';
      case 2: return data.profession !== '';
      case 3: return data.college.trim().length >= 2;
      default: return false;
    }
  };

  const nextStep = () => {
    if (!isStepValid()) return;
    if (step === 3) {
      onComplete(data);
    } else {
      setStep(s => s + 1);
    }
  };

  const currentStep = STEPS[step];
  const Icon = currentStep.icon;

  return (
    <div className="relative min-h-screen bg-em-black flex items-center justify-center overflow-hidden">
      <AnimatedBackground intensity="low" />

      <div className="relative z-10 w-full max-w-md mx-auto px-6">
        {/* Step indicator */}
        <div className="flex items-center justify-center gap-2 mb-10">
          {STEPS.map((s, i) => (
            <div key={s.id} className="flex items-center gap-2">
              <motion.div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-orbitron transition-all ${
                  i < step
                    ? 'bg-em-green text-em-black'
                    : i === step
                    ? 'bg-em-cyan text-em-black'
                    : 'bg-em-card border border-em-border text-gray-500'
                }`}
                animate={i === step ? { scale: [1, 1.1, 1] } : {}}
                transition={{ duration: 1, repeat: Infinity }}
              >
                {i < step ? <Check size={12} /> : i + 1}
              </motion.div>
              {i < STEPS.length - 1 && (
                <div
                  className={`w-8 h-px transition-all duration-500 ${
                    i < step ? 'bg-em-cyan' : 'bg-em-border'
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        {/* Step content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            transition={{ duration: 0.3 }}
            className="text-center"
          >
            {/* Icon */}
            <motion.div
              className="flex justify-center mb-6"
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center"
                style={{ background: `${currentStep.color}20`, border: `1px solid ${currentStep.color}40` }}
              >
                <Icon size={28} style={{ color: currentStep.color }} />
              </div>
            </motion.div>

            <h2 className="font-orbitron font-bold text-2xl text-white mb-2">
              {currentStep.title}
            </h2>
            <p className="font-rajdhani text-gray-400 text-sm mb-8">
              Step {step + 1} of {STEPS.length}
            </p>

            {/* Input fields */}
            {step === 0 && (
              <input
                type="text"
                placeholder="Enter your full name"
                value={data.name}
                onChange={e => setData(p => ({ ...p, name: e.target.value }))}
                onKeyDown={e => e.key === 'Enter' && nextStep()}
                autoFocus
                className="w-full bg-em-card border border-em-border rounded-2xl px-6 py-4 text-center text-white font-rajdhani text-lg placeholder-gray-600 focus:outline-none focus:border-em-cyan transition-colors"
              />
            )}

            {step === 1 && (
              <input
                type="date"
                title="Enter your date of birth"
                value={data.dob}
                onChange={e => setData(p => ({ ...p, dob: e.target.value }))}
                max={new Date().toISOString().split('T')[0]}
                className="w-full bg-em-card border border-em-border rounded-2xl px-6 py-4 text-center text-white font-rajdhani text-lg focus:outline-none focus:border-em-cyan transition-colors [color-scheme:dark]"
              />
            )}

            {step === 2 && (
              <div className="space-y-2 text-left max-h-64 overflow-y-auto pr-1">
                {PROFESSIONS.map(prof => (
                  <button
                    key={prof}
                    onClick={() => setData(p => ({ ...p, profession: prof }))}
                    className={`w-full px-4 py-3 rounded-xl text-left font-rajdhani text-sm transition-all ${
                      data.profession === prof
                        ? 'bg-em-cyan/20 border border-em-cyan text-em-cyan'
                        : 'bg-em-card border border-em-border text-gray-300 hover:border-gray-500'
                    }`}
                  >
                    {data.profession === prof && <Check size={12} className="inline mr-2" />}
                    {prof}
                  </button>
                ))}
              </div>
            )}

            {step === 3 && (
              <input
                type="text"
                placeholder="College / Institute / Company"
                value={data.college}
                onChange={e => setData(p => ({ ...p, college: e.target.value }))}
                onKeyDown={e => e.key === 'Enter' && nextStep()}
                autoFocus
                className="w-full bg-em-card border border-em-border rounded-2xl px-6 py-4 text-center text-white font-rajdhani text-lg placeholder-gray-600 focus:outline-none focus:border-em-cyan transition-colors"
              />
            )}
          </motion.div>
        </AnimatePresence>

        {/* Next button */}
        <motion.button
          onClick={nextStep}
          disabled={!isStepValid()}
          className="w-full mt-8 py-4 bg-gradient-to-r from-em-cyan to-em-purple text-white font-orbitron text-sm tracking-wider rounded-2xl hover:shadow-[0_0_30px_rgba(0,212,255,0.4)] transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          whileTap={{ scale: 0.98 }}
        >
          {step === 3 ? (
            <>
              <Check size={16} />
              COMPLETE SETUP
            </>
          ) : (
            <>
              CONTINUE
              <ChevronRight size={16} />
            </>
          )}
        </motion.button>

        {/* Skip */}
        {step < 3 && (
          <button
            onClick={() => setStep(s => s + 1)}
            className="w-full mt-3 text-xs font-rajdhani text-gray-600 hover:text-gray-400 transition-colors"
          >
            Skip this step
          </button>
        )}
      </div>
    </div>
  );
};