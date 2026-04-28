// ============================================
// ELECTROMATE AI — Voice Service
// Input: Web Speech API (free)
// Output: ElevenLabs (male) + Web fallback
// ============================================

/// <reference types="vite/client" />

const ELEVENLABS_API_KEY = import.meta.env.VITE_ELEVENLABS_API_KEY;
const VOICE_ID = import.meta.env.VITE_ELEVENLABS_VOICE_ID || 'pNInz6obpgDQGcFmaJgB'; // Adam - male

// ---- SPEECH TO TEXT (Voice Input) ----
export class SpeechRecognitionService {
  private recognition: SpeechRecognition | null = null;
  private isSupported: boolean = false;
  private isListeningFlag: boolean = false;

  constructor() {
    const windowObj = window as unknown as Record<string, unknown>;
    const SpeechRecognitionConstructor =
      (windowObj.SpeechRecognition as (new () => SpeechRecognition) | undefined) ||
      (windowObj.webkitSpeechRecognition as (new () => SpeechRecognition) | undefined);

    if (SpeechRecognitionConstructor) {
      try {
        this.recognition = new SpeechRecognitionConstructor();
        if (this.recognition) {
          this.recognition.continuous = true;  // Keep listening for continuous conversation
          this.recognition.interimResults = true;
          this.recognition.lang = 'en-US';
          this.recognition.maxAlternatives = 1;
          this.isSupported = true;
          console.log('✅ Voice service initialized successfully (continuous mode)');
        }
      } catch (e) {
        console.error('❌ Voice service initialization failed:', e);
        this.isSupported = false;
      }
    }
  }

  isAvailable(): boolean {
    return this.isSupported;
  }

  setLanguage(lang: string): void {
    if (this.recognition) {
      try {
        this.recognition.lang = lang;
        console.log(`🌐 Language set to: ${lang}`);
      } catch (e) {
        console.error('Language setting error:', e);
      }
    }
  }

  startListening(
    onResult: (transcript: string, isFinal: boolean) => void,
    onError: (error: string) => void,
    onEnd: () => void
  ): void {
    if (!this.recognition) {
      onError('Speech recognition not supported in this browser. Use Chrome, Edge, or Safari.');
      return;
    }

    if (this.isListeningFlag) {
      console.warn('Already listening');
      return;
    }

    this.isListeningFlag = true;

    this.recognition.onstart = () => {
      console.log('🎤 Microphone started');
    };

    this.recognition.onresult = (event: SpeechRecognitionEvent) => {
      let transcript = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const isFinal = event.results[i].isFinal;
        transcript += event.results[i][0].transcript;
        if (isFinal) {
          transcript += ' ';
        }
      }
      const isFinal = event.results[event.results.length - 1]?.isFinal ?? false;
      onResult(transcript.trim(), isFinal);
    };

    this.recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      console.error('❌ Speech error:', event.error);
      const errorMsg = this.getErrorMessage(event.error);
      onError(errorMsg);
      this.isListeningFlag = false;
    };

    this.recognition.onend = () => {
      console.log('🛑 Microphone stopped');
      this.isListeningFlag = false;
      onEnd();
    };

    try {
      this.recognition.abort(); // Stop any previous session
      this.recognition.start();
    } catch (e) {
      console.error('Could not start microphone:', e);
      onError('Could not start microphone. Check browser permissions.');
      this.isListeningFlag = false;
    }
  }

  private getErrorMessage(error: string): string {
    const errorMap: Record<string, string> = {
      'no-speech': '❌ No speech detected. Please try again.',
      'audio-capture': '❌ Microphone access denied. Check browser permissions.',
      'network': '❌ Network error. Check internet connection.',
      'not-allowed': '❌ Microphone permission denied.',
      'permission-denied': '❌ Microphone permission denied.',
      'network-error': '❌ Network error occurred.',
      'service-not-allowed': '❌ Speech service not allowed in this browser.',
    };
    return errorMap[error] || `❌ Error: ${error}`;
  }

  stopListening(): void {
    if (this.recognition) {
      try {
        this.recognition.stop();
        this.isListeningFlag = false;
      } catch (_e) {
        // Already stopped
      }
    }
  }
}

// ---- TEXT TO SPEECH (Voice Output) ----

// ElevenLabs TTS (high quality male voice)
export const speakWithElevenLabs = async (
  text: string,
  languageCode?: string,
  onStart?: () => void,
  onEnd?: () => void
): Promise<boolean> => {
  try {
    if (!ELEVENLABS_API_KEY) throw new Error('No ElevenLabs key');

    // Clean text for speech (remove markdown)
    const cleanText = text
      .replace(/#{1,6}\s/g, '')
      .replace(/\*\*(.+?)\*\*/g, '$1')
      .replace(/\*(.+?)\*/g, '$1')
      .replace(/`{3}[\s\S]*?`{3}/g, 'Here is a code example.')
      .replace(/`(.+?)`/g, '$1')
      .replace(/\|.+\|/g, 'See the table above.')
      .replace(/\[(.+?)\]\(.+?\)/g, '$1')
      .replace(/^\s*[-*]\s/gm, '')
      .replace(/^\s*\d+\.\s/gm, '')
      .slice(0, 2000); // ElevenLabs limit per request

    const response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'xi-api-key': ELEVENLABS_API_KEY,
        },
        body: JSON.stringify({
          text: cleanText,
          model_id: 'eleven_monolingual_v1',
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.8,
            style: 0.2,
            use_speaker_boost: true,
          },
        }),
      }
    );

    if (!response.ok) throw new Error('ElevenLabs API error');

    const audioBlob = await response.blob();
    const audioUrl = URL.createObjectURL(audioBlob);
    const audio = new Audio(audioUrl);

    onStart?.();

    return new Promise(resolve => {
      audio.onended = () => {
        URL.revokeObjectURL(audioUrl);
        onEnd?.();
        resolve(true);
      };
      audio.onerror = () => {
        onEnd?.();
        resolve(false);
      };
      audio.play().catch(() => resolve(false));
    });
  } catch (error) {
    console.warn('ElevenLabs failed, using browser TTS:', error);
    return speakWithBrowser(text, undefined, onStart, onEnd);
  }
};

// Browser TTS fallback with language support
export const speakWithBrowser = (
  text: string,
  languageCode?: string,
  onStart?: () => void,
  onEnd?: () => void
): Promise<boolean> => {
  return new Promise(resolve => {
    if (!window.speechSynthesis) {
      resolve(false);
      return;
    }

    window.speechSynthesis.cancel();

    const cleanText = text
      .replace(/[*#`|]/g, '')
      .replace(/\s+/g, ' ')
      .slice(0, 1000);

    const utterance = new SpeechSynthesisUtterance(cleanText);

    // Set language for the utterance - CRITICAL for non-English
    if (languageCode) {
      utterance.lang = languageCode;
      console.log(`🌐 Speaking in: ${languageCode}`);
    } else {
      utterance.lang = 'en-US';
    }

    // Get available voices
    const voices = window.speechSynthesis.getVoices();
    console.log(`📢 Available voices: ${voices.length}`);
    
    let selectedVoice = null;

    // PRIORITY 1: If language code is specified, find a voice for that language
    if (languageCode) {
      const langPrefix = languageCode.split('-')[0]; // e.g., 'hi' from 'hi-IN'
      
      // Try exact language match first
      selectedVoice = voices.find(v => v.lang.startsWith(languageCode));
      
      // Fall back to language prefix match
      if (!selectedVoice) {
        selectedVoice = voices.find(v => v.lang.startsWith(langPrefix));
      }
      
      console.log(`🔍 Looking for ${languageCode} voice, found: ${selectedVoice?.name || 'none'}`);
    }

    // PRIORITY 2: If no language-specific voice found, try male English voice (for English only)
    if (!selectedVoice && (!languageCode || languageCode.startsWith('en'))) {
      selectedVoice = voices.find(
        v =>
          v.name.toLowerCase().includes('male') ||
          v.name.includes('David') ||
          v.name.includes('James') ||
          v.name.includes('Google UK English Male')
      );
    }

    // PRIORITY 3: Use any available voice
    if (!selectedVoice && voices.length > 0) {
      selectedVoice = voices[0];
    }

    if (selectedVoice) {
      utterance.voice = selectedVoice;
      console.log(`✓ Using voice: ${selectedVoice.name} (${selectedVoice.lang})`);
    }

    utterance.rate = 1.5;  // Faster speech (0.1-2.0 range, 1.0 is normal)
    utterance.pitch = 1.0;
    utterance.volume = 1;

    utterance.onstart = () => {
      console.log(`🔊 Started speaking: ${languageCode || 'en-US'}`);
      onStart?.();
    };
    utterance.onend = () => {
      console.log(`✓ Finished speaking`);
      onEnd?.();
      resolve(true);
    };
    utterance.onerror = (error) => {
      console.error(`❌ Speech error:`, error);
      onEnd?.();
      resolve(false);
    };

    window.speechSynthesis.speak(utterance);
  });
};

export const stopSpeaking = (): void => {
  window.speechSynthesis?.cancel();
};

// Main speak function (tries ElevenLabs first for English, browser TTS for other languages)
export const speak = (
  text: string,
  languageCode?: string,
  onStart?: () => void,
  onEnd?: () => void
): Promise<boolean> => {
  console.log(`📣 Speak called with language: ${languageCode || 'en-US'}`);
  
  // For non-English languages, use browser TTS directly (ElevenLabs has limited language support)
  if (languageCode && !languageCode.startsWith('en')) {
    console.log(`🌍 Non-English language detected (${languageCode}), using browser TTS`);
    return speakWithBrowser(text, languageCode, onStart, onEnd);
  }
  
  console.log(`🇬🇧 English language, trying ElevenLabs first...`);
  return speakWithElevenLabs(text, onStart, onEnd);
};
