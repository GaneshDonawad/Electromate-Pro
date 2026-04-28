// ============================================
// ELECTROMATE AI — Simple Voice to Text Hook
// Just listen and fill input - no full screen
// ============================================

import { useState, useCallback, useRef, useEffect } from 'react';
import { SpeechRecognitionService } from '../services/voiceService';

interface SimpleVoiceState {
  isListening: boolean;
  transcript: string;
}

export const useSimpleVoice = () => {
  const [voiceState, setVoiceState] = useState<SimpleVoiceState>({
    isListening: false,
    transcript: '',
  });

  const recognitionRef = useRef<SpeechRecognitionService | null>(null);
  const callbackRef = useRef<((text: string) => void) | null>(null);
  const onInterimRef = useRef<((text: string) => void) | null>(null);

  // Complete cleanup function
  const cleanupVoice = useCallback((): void => {
    recognitionRef.current?.stopListening();
  }, []);

  useEffect(() => {
    recognitionRef.current = new SpeechRecognitionService();
    recognitionRef.current.setLanguage('en-US');

    return () => {
      cleanupVoice();
    };
  }, [cleanupVoice]);

  const startListening = useCallback(
    (onFinalTranscript: (text: string) => void, onInterim?: (text: string) => void): void => {
      if (!recognitionRef.current?.isAvailable()) {
        alert('Voice input requires Chrome, Edge, or Safari. Please use one of these browsers.');
        return;
      }

      callbackRef.current = onFinalTranscript;
      onInterimRef.current = onInterim || null;

      setVoiceState(prev => ({
        ...prev,
        isListening: true,
        transcript: '',
      }));

      recognitionRef.current.startListening(
        (transcript, isFinal) => {
          // Show real-time transcript
          setVoiceState(prev => ({ ...prev, transcript }));

          // Update input field in real-time as user speaks
          if (onInterimRef.current && transcript.trim()) {
            onInterimRef.current(transcript);
          }

          if (isFinal) {
            setVoiceState(prev => ({
              ...prev,
              isListening: false,
            }));
            if (transcript.trim()) {
              onFinalTranscript(transcript);
            }
          }
        },
        error => {
          console.error('🎤 Voice error:', error);
          setVoiceState({
            isListening: false,
            transcript: '',
          });
          cleanupVoice();
        },
        () => {
          setVoiceState(prev => ({ ...prev, isListening: false }));
        }
      );
    },
    [cleanupVoice]
  );

  const stopListening = useCallback((): void => {
    recognitionRef.current?.stopListening();
    setVoiceState({
      isListening: false,
      transcript: '',
    });
  }, []);

  return {
    voiceState,
    startListening,
    stopListening,
    isListening: voiceState.isListening,
    transcript: voiceState.transcript,
  };
};
