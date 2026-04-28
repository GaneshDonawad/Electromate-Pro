// ============================================
// ELECTROMATE AI — Simple Voice Input Component
// Small inline component for voice-to-text
// No full screen, just a listening indicator
// ============================================

import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, X } from 'lucide-react';

interface Props {
  isListening: boolean;
  transcript: string;
  onStartListening: () => void;
  onStopListening: () => void;
}

export const SimpleVoiceInput = ({
  isListening,
  transcript,
  onStartListening,
  onStopListening,
}: Props) => {
  return (
    <>
      {/* Voice Input Button */}
      <motion.button
        onClick={isListening ? onStopListening : onStartListening}
        className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all flex-shrink-0 relative ${
          isListening
            ? 'bg-gradient-to-br from-em-red to-red-700 text-white shadow-[0_0_20px_rgba(255,100,100,0.5)]'
            : 'bg-em-card border border-em-border text-gray-400 hover:border-em-cyan hover:text-em-cyan'
        }`}
        whileTap={{ scale: 0.9 }}
        title={isListening ? 'Stop listening' : 'Voice to text input'}
      >
        {isListening ? (
          <>
            <MicOff size={16} />
            {/* Pulse animation */}
            <motion.div
              className="absolute inset-0 rounded-xl border border-em-red"
              animate={{ scale: [1, 1.3], opacity: [1, 0] }}
              transition={{ duration: 0.8, repeat: Infinity }}
            />
          </>
        ) : (
          <Mic size={16} />
        )}
      </motion.button>

      {/* Listening Status Popup */}
      <AnimatePresence>
        {isListening && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="fixed bottom-20 right-4 z-40 max-w-xs"
          >
            <div className="bg-em-dark border border-em-cyan/50 rounded-2xl p-4 shadow-[0_0_30px_rgba(0,212,255,0.2)]">
              <div className="flex items-center gap-2 mb-2">
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 0.6, repeat: Infinity }}
                  className="w-2 h-2 rounded-full bg-em-red"
                />
                <p className="font-orbitron text-xs text-em-cyan tracking-widest">
                  LISTENING...
                </p>
              </div>
              
              {transcript && (
                <div className="bg-em-card rounded-lg p-2 mb-2">
                  <p className="font-rajdhani text-sm text-gray-300 max-h-20 overflow-y-auto">
                    {transcript}
                  </p>
                </div>
              )}

              {/* Waveform bars */}
              <div className="flex items-center justify-center gap-1">
                {[...Array(8)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="w-0.5 rounded-full bg-em-cyan"
                    animate={{
                      height: [4, Math.random() * 20 + 8, 4],
                    }}
                    transition={{
                      duration: 0.3 + Math.random() * 0.3,
                      repeat: Infinity,
                      delay: i * 0.05,
                    }}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
