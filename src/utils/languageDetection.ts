// ============================================
// ELECTROMATE AI — Language Detection
// Detects language from text and returns language code
// ============================================

/**
 * Detects the language of given text
 * Returns language code and language name
 */
export interface DetectedLanguage {
  code: string;
  name: string;
  isEnglish: boolean;
}

// Simple pattern matching for common languages
const LANGUAGE_PATTERNS: Record<string, { regex: RegExp; code: string; name: string }> = {
  hindi: {
    regex: /[\u0900-\u097F]/g,
    code: 'hi-IN',
    name: 'Hindi',
  },
  kannada: {
    regex: /[\u0C80-\u0CFF]/g,
    code: 'kn-IN',
    name: 'Kannada',
  },
  tamil: {
    regex: /[\u0B80-\u0BFF]/g,
    code: 'ta-IN',
    name: 'Tamil',
  },
  telugu: {
    regex: /[\u0C00-\u0C7F]/g,
    code: 'te-IN',
    name: 'Telugu',
  },
  gujarati: {
    regex: /[\u0A80-\u0AFF]/g,
    code: 'gu-IN',
    name: 'Gujarati',
  },
  marathi: {
    regex: /[\u0900-\u097F]/g,
    code: 'mr-IN',
    name: 'Marathi',
  },
  arabic: {
    regex: /[\u0600-\u06FF]/g,
    code: 'ar-SA',
    name: 'Arabic',
  },
  spanish: {
    regex: /\b(el|la|de|que|es|por|para|con|un|una|este|hola|gracias)\b/gi,
    code: 'es-ES',
    name: 'Spanish',
  },
  french: {
    regex: /\b(le|la|de|que|et|pour|avec|un|une|ce|bonjour|merci)\b/gi,
    code: 'fr-FR',
    name: 'French',
  },
  german: {
    regex: /\b(der|die|das|von|zu|und|ein|eine|dieser|hallo|danke)\b/gi,
    code: 'de-DE',
    name: 'German',
  },
  portuguese: {
    regex: /\b(o|a|de|que|e|para|com|um|uma|este|olá|obrigado)\b/gi,
    code: 'pt-BR',
    name: 'Portuguese',
  },
  russian: {
    regex: /[\u0400-\u04FF]/g,
    code: 'ru-RU',
    name: 'Russian',
  },
  japanese: {
    regex: /[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FFF]/g,
    code: 'ja-JP',
    name: 'Japanese',
  },
  chinese: {
    regex: /[\u4E00-\u9FFF]/g,
    code: 'zh-CN',
    name: 'Chinese',
  },
  korean: {
    regex: /[\uAC00-\uD7AF]/g,
    code: 'ko-KR',
    name: 'Korean',
  },
};

/**
 * Detects language from text
 * @param text Input text to analyze
 * @returns Detected language info with code and name
 */
export const detectLanguage = (text: string): DetectedLanguage => {
  if (!text || text.trim().length === 0) {
    return { code: 'en-US', name: 'English', isEnglish: true };
  }

  // Check each language pattern
  for (const [langKey, { regex, code, name }] of Object.entries(LANGUAGE_PATTERNS)) {
    const matches = text.match(regex);
    // If more than 20% of text matches the pattern (increased from 5%), consider it that language
    if (matches && matches.length > text.length * 0.20) {
      return {
        code,
        name,
        isEnglish: false,
      };
    }
  }

  // Default to English if no strong match (instead of weak matches)
  return {
    code: 'en-US',
    name: 'English',
    isEnglish: true,
  };
};

/**
 * Get language code from detected language
 * Useful for Web Speech API and TTS
 */
export const getLanguageCode = (text: string): string => {
  return detectLanguage(text).code;
};

/**
 * Get language name from detected language
 */
export const getLanguageName = (text: string): string => {
  return detectLanguage(text).name;
};

/**
 * Check if text is primarily English
 */
export const isEnglish = (text: string): boolean => {
  return detectLanguage(text).isEnglish;
};

/**
 * List of supported languages for voice input/output
 */
export const SUPPORTED_LANGUAGES = [
  { code: 'en-US', name: 'English' },
  { code: 'en-IN', name: 'Indian English' },
  { code: 'hi-IN', name: 'Hindi' },
  { code: 'kn-IN', name: 'Kannada' },
  { code: 'ta-IN', name: 'Tamil' },
  { code: 'te-IN', name: 'Telugu' },
  { code: 'gu-IN', name: 'Gujarati' },
  { code: 'mr-IN', name: 'Marathi' },
  { code: 'es-ES', name: 'Spanish' },
  { code: 'fr-FR', name: 'French' },
  { code: 'de-DE', name: 'German' },
  { code: 'pt-BR', name: 'Portuguese' },
  { code: 'ar-SA', name: 'Arabic' },
  { code: 'ru-RU', name: 'Russian' },
  { code: 'ja-JP', name: 'Japanese' },
  { code: 'zh-CN', name: 'Chinese' },
  { code: 'ko-KR', name: 'Korean' },
];
