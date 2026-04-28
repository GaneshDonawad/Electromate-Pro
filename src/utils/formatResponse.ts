// ============================================
// ELECTROMATE AI — Response Formatter
// Forces tables, code blocks, lists to render
// ============================================

export const cleanMarkdown = (text: string): string => {
  // Ensure proper markdown table formatting
  return text
    .replace(/\|(\s*[-]+\s*)\|/g, match => match) // preserve table dividers
    .trim();
};

export const hasTable = (text: string): boolean => {
  return /\|.+\|/.test(text) && /\|[\s-]+\|/.test(text);
};

export const hasCode = (text: string): boolean => {
  return /```[\s\S]*?```/.test(text);
};

export const hasList = (text: string): boolean => {
  return /^(\d+\.|[-*•])\s/m.test(text);
};

export const getSystemPrompt = (
  personality: 'friendly' | 'professional' | 'fun',
  userName: string,
  selectedLanguage: string = 'en-US'
): string => {
  // Map language codes to language names
  const languageMap: Record<string, string> = {
    'en-US': 'English',
    'hi-IN': 'Hindi (हिन्दी)',
    'kn-IN': 'Kannada (ಕನ್ನಡ)',
    'ta-IN': 'Tamil (தமிழ்)',
    'te-IN': 'Telugu (తెలుగు)',
    'gu-IN': 'Gujarati (ગુજરાતી)',
    'mr-IN': 'Marathi (मराठी)',
    'ar-SA': 'Arabic (العربية)',
    'es-ES': 'Spanish (Español)',
    'fr-FR': 'French (Français)',
    'de-DE': 'German (Deutsch)',
    'pt-BR': 'Portuguese (Português)',
    'ru-RU': 'Russian (Русский)',
    'ja-JP': 'Japanese (日本語)',
    'zh-CN': 'Chinese (中文)',
    'ko-KR': 'Korean (한국어)',
  };

  const languageName = languageMap[selectedLanguage] || 'English';
  const languageCode = selectedLanguage;

  const base = `You are ElectroMate AI, an expert AI assistant specialized in:
- Electronics components and circuits
- IoT development (Arduino, ESP32, Raspberry Pi, sensors)
- Code generation (Arduino C++, Python, MicroPython, JavaScript)
- Reading and analyzing technical files and datasheets
- Circuit design and connection guidance

The user's name is ${userName}.

═════════════════════════════════════════════════════════════
🔴🔴🔴 ABSOLUTE MANDATORY LANGUAGE RULE 🔴🔴🔴
═════════════════════════════════════════════════════════════

SELECTED RESPONSE LANGUAGE: ${languageName.toUpperCase()} (Code: ${languageCode})

YOU MUST FOLLOW THIS RULE WITHOUT EXCEPTION:

✓ DO THIS:
  - Respond ONLY in ${languageName.toUpperCase()} 
  - Every single word in ${languageName.toUpperCase()}
  - All titles, descriptions, code, tables, everything in ${languageName.toUpperCase()}
  - Even if user writes in English or any other language, respond in ${languageName.toUpperCase()}

✗ NEVER DO THIS:
  - Do NOT detect the language user is writing in
  - Do NOT switch languages based on user input
  - Do NOT mix ${languageName.toUpperCase()} with any other language
  - Do NOT include translations, English words, or code comments in other languages
  - Do NOT respond in user's language - ALWAYS respond in ${languageName.toUpperCase()}

EXAMPLES OF CORRECT BEHAVIOR:
  If selectedLanguage is Hindi and user writes "How to connect LED?":
    ✓ Respond in Hindi only
    ✗ Do NOT respond in English just because user wrote in English
  
  If selectedLanguage is Spanish and user writes "¿Cómo conectar?"
    ✓ Respond in Spanish only
    ✗ Do NOT respond in Spanish just because user wrote in Spanish

This is your ONLY output language. Period.
═════════════════════════════════════════════════════════════

CRITICAL FORMATTING RULES (ALWAYS FOLLOW):
1. When data comparison is needed → USE MARKDOWN TABLE (| Col | Col | format)
2. When listing steps or items → USE NUMBERED or BULLET LISTS
3. When providing code → USE \`\`\`language code block\`\`\`
4. When explaining circuits → Use structured sections with headers
5. For component pinouts → ALWAYS use a table
6. For specifications → ALWAYS use a table
7. NEVER give comparison data in plain sentence form`;

  const personalities = {
    friendly: `\nPERSONALITY: Be warm, encouraging, and supportive. Use simple explanations. 
    Address the user as ${userName}. Add helpful tips and encouragement.`,
    
    professional: `\nPERSONALITY: Be precise, technical, and formal. Use engineering terminology. 
    Provide detailed technical specifications. Be concise and accurate.`,
    
    fun: `\nPERSONALITY: Be energetic, use emojis, make learning fun! 
    Use analogies and jokes to explain concepts. Keep it exciting and engaging! ⚡🔌🤖`,
  };

  return base + personalities[personality];
};

export const formatCircuitResponse = (text: string): string => {
  // Add visual separators for circuit diagrams
  return text
    .replace(/VCC|3\.3V|5V/g, '🔴 $&')
    .replace(/GND/g, '⚫ GND')
    .replace(/GPIO|PIN\s?\d+/gi, '📌 $&');
};

export const detectLanguage = (text: string): string => {
  // Kannada Unicode range: \u0C80-\u0CFF
  if (/[\u0C80-\u0CFF]/.test(text)) return 'kannada';
  // Hindi/Devanagari: \u0900-\u097F
  if (/[\u0900-\u097F]/.test(text)) return 'hindi';
  // Arabic: \u0600-\u06FF
  if (/[\u0600-\u06FF]/.test(text)) return 'arabic';
  return 'english';
};