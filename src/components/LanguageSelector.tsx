// ============================================
// ELECTROMATE AI — Language Selector Component
// Select response language with country flags
// ============================================

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

export interface Language {
  code: string;
  name: string;
  flag: string; // Unicode emoji flag
}

export const SUPPORTED_LANGUAGES: Language[] = [
  { code: 'en-US', name: 'English', flag: '🇬🇧' },
  { code: 'hi-IN', name: 'हिन्दी (Hindi)', flag: '🇮🇳' },
  { code: 'kn-IN', name: 'ಕನ್ನಡ (Kannada)', flag: '🇮🇳' },
  { code: 'ta-IN', name: 'தமிழ் (Tamil)', flag: '🇮🇳' },
  { code: 'te-IN', name: 'తెలుగు (Telugu)', flag: '🇮🇳' },
  { code: 'gu-IN', name: 'ગુજરાતી (Gujarati)', flag: '🇮🇳' },
  { code: 'mr-IN', name: 'मराठी (Marathi)', flag: '🇮🇳' },
  { code: 'ar-SA', name: 'العربية (Arabic)', flag: '🇸🇦' },
  { code: 'es-ES', name: 'Español (Spanish)', flag: '🇪🇸' },
  { code: 'fr-FR', name: 'Français (French)', flag: '🇫🇷' },
  { code: 'de-DE', name: 'Deutsch (German)', flag: '🇩🇪' },
  { code: 'pt-BR', name: 'Português (Portuguese)', flag: '🇧🇷' },
  { code: 'ru-RU', name: 'Русский (Russian)', flag: '🇷🇺' },
  { code: 'ja-JP', name: '日本語 (Japanese)', flag: '🇯🇵' },
  { code: 'zh-CN', name: '中文 (Chinese)', flag: '🇨🇳' },
  { code: 'ko-KR', name: '한국어 (Korean)', flag: '🇰🇷' },
];

interface Props {
  selectedLanguage: string;
  onChange: (languageCode: string) => void;
}

export const LanguageSelector = ({ selectedLanguage, onChange }: Props) => {
  const [isOpen, setIsOpen] = useState(false);
  const currentLanguage = SUPPORTED_LANGUAGES.find(l => l.code === selectedLanguage) || SUPPORTED_LANGUAGES[0];

  return (
    <div className="relative">
      {/* Main selector button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 rounded-xl bg-em-card border border-em-border text-gray-300 hover:border-em-cyan/50 hover:text-em-cyan transition-all font-rajdhani text-sm"
        title="Select response language"
      >
        <span className="text-lg">{currentLanguage.flag}</span>
        <span className="max-w-[120px] truncate text-xs font-orbitron tracking-wider">
          {currentLanguage.name.split(' ')[0]}
        </span>
        <ChevronDown
          size={14}
          className={`transition-transform ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {/* Dropdown menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="absolute top-full right-0 mt-2 w-64 z-50 bg-em-card border border-em-border rounded-xl shadow-2xl overflow-hidden"
            style={{
              background: 'rgba(13, 13, 26, 0.95)',
              backdropFilter: 'blur(20px)',
            }}
          >
            {/* Scrollable list */}
            <div className="max-h-96 overflow-y-auto scrollbar-thin scrollbar-thumb-em-cyan/30 scrollbar-track-em-dark">
              {SUPPORTED_LANGUAGES.map((lang, index) => (
                <motion.button
                  key={lang.code}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.02 }}
                  onClick={() => {
                    onChange(lang.code);
                    setIsOpen(false);
                  }}
                  className={`w-full text-left px-4 py-2.5 border-b border-em-border/30 transition-all flex items-center gap-3 group ${
                    selectedLanguage === lang.code
                      ? 'bg-em-cyan/10 border-em-cyan/30'
                      : 'hover:bg-em-dark/50'
                  }`}
                >
                  <span className="text-xl">{lang.flag}</span>
                  <span className={`text-sm font-rajdhani ${
                    selectedLanguage === lang.code
                      ? 'text-em-cyan font-bold'
                      : 'text-gray-300 group-hover:text-em-cyan'
                  }`}>
                    {lang.name}
                  </span>
                  {selectedLanguage === lang.code && (
                    <span className="ml-auto text-em-cyan text-lg">✓</span>
                  )}
                </motion.button>
              ))}
            </div>

            {/* Footer info */}
            <div className="px-4 py-3 border-t border-em-border/30 bg-em-dark/50 text-xs text-gray-500 font-rajdhani">
              <p>AI will respond in selected language</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Backdrop to close menu */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  );
};
