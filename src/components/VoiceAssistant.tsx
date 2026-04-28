// ============================================
// ELECTROMATE AI — Full Screen Voice UI
// Top half: Listening animation
// Bottom half: Transcript/chat
// ============================================

import { motion } from 'framer-motion';
import { Mic, MicOff, X, Volume2, VolumeX } from 'lucide-react';
import { useState, useEffect } from 'react';

interface Props {
  isListening: boolean;
  isSpeaking: boolean;
  transcript: string;
  onStartListening: () => void;
  onStopListening: () => void;
  onClose: () => void;
  onStopSpeaking: () => void;
  lastAIMessage?: string;
}

export const VoiceAssistant = ({
  isListening,
  isSpeaking,
  transcript,
  onStartListening,
  onStopListening,
  onClose,
  onStopSpeaking,
  lastAIMessage,
}: Props) => {
  const [pulseCount] = useState([0, 1, 2, 3, 4]);

  // Handle Escape key to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onStopListening();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, onStopListening]);

  // Ensure full cleanup on unmount
  useEffect(() => {
    return () => {
      onStopListening();
      onStopSpeaking();
    };
  }, [onStopListening, onStopSpeaking]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex flex-col bg-em-modal"
    >
      {/* Close button */}
      <button
        onClick={() => {
          onStopListening();
          onStopSpeaking();
          onClose();
        }}
        aria-label="Close Voice Assistant"
        className="absolute top-4 right-4 z-50 w-10 h-10 rounded-full bg-em-dark border border-em-border text-gray-400 hover:text-white hover:border-em-cyan hover:bg-em-dark/80 transition-all flex items-center justify-center active:scale-95"
      >
        <X size={18} />
      </button>

      {/* TOP HALF — Visual Animation */}
      <div className="flex-1 flex flex-col items-center justify-center relative overflow-hidden">
        {/* Background circuit lines */}
        <div className="absolute inset-0 opacity-10">
          {[...Array(8)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute h-px bg-gradient-to-r from-transparent via-em-cyan to-transparent"
              style={{
                top: `${10 + i * 12}%`,
                left: 0,
                right: 0,
              }}
              animate={{ opacity: [0.3, 1, 0.3], scaleX: [0.5, 1, 0.5] }}
              transition={{
                duration: 2 + i * 0.3,
                repeat: Infinity,
                delay: i * 0.2,
              }}
            />
          ))}
        </div>

        {/* Main mic visual */}
        <div className="relative flex items-center justify-center">
          {/* Pulse rings */}
          {pulseCount.map(i => (
            <motion.div
              key={i}
              className="absolute rounded-full border border-em-cyan"
              animate={
                isListening
                  ? {
                      scale: [1, 2.5 + i * 0.5],
                      opacity: [0.6, 0],
                    }
                  : isSpeaking
                  ? {
                      scale: [1, 1.5 + i * 0.3],
                      opacity: [0.4, 0],
                    }
                  : { scale: 1, opacity: 0.1 }
              }
              transition={{
                duration: 1.5,
                repeat: Infinity,
                delay: i * 0.2,
                ease: 'easeOut',
              }}
              style={{ width: 80, height: 80 }}
            />
          ))}

          {/* Center mic button */}
          <motion.button
            onClick={isListening ? onStopListening : onStartListening}
            className={`relative z-10 w-20 h-20 rounded-full flex items-center justify-center transition-all ${
              isListening
                ? 'bg-gradient-to-br from-red-500 to-red-700 shadow-[0_0_40px_rgba(255,100,100,0.5)]'
                : isSpeaking
                ? 'bg-gradient-to-br from-em-green to-teal-600 shadow-[0_0_40px_rgba(0,255,136,0.5)]'
                : 'bg-gradient-to-br from-em-cyan to-em-purple shadow-[0_0_40px_rgba(0,212,255,0.4)]'
            }`}
            whileTap={{ scale: 0.92 }}
            animate={
              isListening || isSpeaking
                ? { scale: [1, 1.05, 1] }
                : { scale: 1 }
            }
            transition={{ duration: 0.8, repeat: Infinity }}
          >
            {isListening ? (
              <MicOff size={28} className="text-white" />
            ) : isSpeaking ? (
              <Volume2 size={28} className="text-white" />
            ) : (
              <Mic size={28} className="text-white" />
            )}
          </motion.button>
        </div>

        {/* Status text */}
        <motion.div
          className="mt-8 text-center"
          animate={{ opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <p className="font-orbitron text-sm tracking-widest text-gray-300">
            {isListening
              ? '● LISTENING...'
              : isSpeaking
              ? '◈ SPEAKING...'
              : '○ TAP MIC TO SPEAK'}
          </p>

          {/* Waveform bars */}
          {(isListening || isSpeaking) && (
            <div className="flex items-center justify-center gap-1 mt-4">
              {[...Array(12)].map((_, i) => (
                <motion.div
                  key={i}
                  className={`w-1 rounded-full ${
                    isListening ? 'bg-em-cyan' : 'bg-em-green'
                  }`}
                  animate={{
                    height: [4, Math.random() * 30 + 10, 4],
                  }}
                  transition={{
                    duration: 0.4 + Math.random() * 0.4,
                    repeat: Infinity,
                    delay: i * 0.05,
                  }}
                />
              ))}
            </div>
          )}
        </motion.div>

        {/* AI title */}
        <div className="absolute top-6 left-1/2 -translate-x-1/2">
          <p className="font-orbitron text-xs text-em-cyan tracking-widest opacity-60">
            ELECTROMATE AI — VOICE MODE
          </p>
        </div>
      </div>

      {/* BOTTOM HALF — Transcript */}
      <div
        className="h-1/2 border-t border-em-border/30 p-6 overflow-y-auto bg-em-transcript"
      >
        <div className="max-w-2xl mx-auto space-y-4">
          {/* Live transcript */}
          {transcript && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-em-dark border border-em-purple/30 rounded-xl p-4"
            >
              <p className="text-xs font-orbitron text-em-purple mb-2">
                YOU SAID:
              </p>
              <p className="text-gray-200 font-rajdhani text-base">
                {transcript}
              </p>
            </motion.div>
          )}

          {/* AI response */}
          {lastAIMessage && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-em-dark border border-em-cyan/30 rounded-xl p-4"
            >
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-orbitron text-em-cyan">
                  ELECTROMATE RESPONSE:
                </p>
                {isSpeaking && (
                  <button
                    onClick={onStopSpeaking}
                    className="text-xs text-em-red hover:text-red-400 flex items-center gap-1"
                  >
                    <VolumeX size={12} />
                    Stop
                  </button>
                )}
              </div>
              <p className="text-gray-300 font-rajdhani text-sm leading-relaxed line-clamp-6">
                {lastAIMessage}
              </p>
            </motion.div>
          )}

          {/* Instructions */}
          {!transcript && !lastAIMessage && (
            <div className="text-center text-gray-500 font-rajdhani text-sm">
              <p>🎤 Tap the microphone and speak</p>
              <p className="mt-1 text-xs">
                Supports: English • ಕನ್ನಡ • हिंदी • All languages
              </p>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};