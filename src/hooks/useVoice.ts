// ============================================
// ELECTROMATE AI — Voice Hook
// ============================================

import { useState, useCallback, useRef, useEffect } from 'react';
import { VoiceState } from '../types';
import {
  SpeechRecognitionService,
  speak,
  stopSpeaking,
} from '../services/voiceService';

export const useVoice = () => {
  const [voiceState, setVoiceState] = useState<VoiceState>({
    isListening: false,
    isSpeaking: false,
    transcript: '',
    isFullScreen: false,
  });

  const recognitionRef = useRef<SpeechRecognitionService | null>(null);
  const onInterimTranscriptRef = useRef<((text: string) => void) | null>(null);

  // Complete cleanup function
  const cleanupAudio = useCallback((): void => {
    recognitionRef.current?.stopListening();
    stopSpeaking();
  }, []);

  useEffect(() => {
    recognitionRef.current = new SpeechRecognitionService();
    recognitionRef.current.setLanguage('en-US');

    return () => {
      cleanupAudio();
    };
  }, [cleanupAudio]);

  const startListening = useCallback(
    (onFinalTranscript: (text: string) => void, onInterimTranscript?: (text: string) => void): void => {
      if (!recognitionRef.current?.isAvailable()) {
        alert('Voice input requires Chrome/Edge browser. Please use Chrome or Edge.');
        return;
      }

      onInterimTranscriptRef.current = onInterimTranscript || null;

      setVoiceState(prev => ({
        ...prev,
        isListening: true,
        transcript: '',
        isFullScreen: true,
      }));

      recognitionRef.current.startListening(
        (transcript, isFinal) => {
          setVoiceState(prev => ({ ...prev, transcript }));

          // Send real-time interim updates to chat input
          if (onInterimTranscriptRef.current && transcript.trim()) {
            onInterimTranscriptRef.current(transcript);
          }

          if (isFinal) {
            setVoiceState(prev => ({
              ...prev,
              isListening: false,
            }));
            if (transcript.trim()) {
              onFinalTranscript(transcript);
            }
            // Restart listening for continuous conversation
            setTimeout(() => {
              if (voiceState.isFullScreen) {
                recognitionRef.current?.startListening(
                  (t, final) => {
                    setVoiceState(prev => ({ ...prev, transcript: t }));
                    if (onInterimTranscriptRef.current && t.trim()) {
                      onInterimTranscriptRef.current(t);
                    }
                    if (final && t.trim()) {
                      onFinalTranscript(t);
                    }
                  },
                  (err) => console.error('Voice error:', err),
                  () => setVoiceState(prev => ({ ...prev, isListening: false }))
                );
              }
            }, 500);
          }
        },
        error => {
          console.error('Voice error:', error);
          setVoiceState(prev => ({
            ...prev,
            isListening: false,
            transcript: '',
            isSpeaking: false,
          }));
          cleanupAudio();
        },
        () => {
          setVoiceState(prev => ({ ...prev, isListening: false }));
        }
      );
    },
    [voiceState.isFullScreen, cleanupAudio]
  );

  const stopListening = useCallback((): void => {
    recognitionRef.current?.stopListening();
    setVoiceState(prev => ({
      ...prev,
      isListening: false,
    }));
  }, []);

  const speakText = useCallback(async (text: string, languageCode?: string): Promise<void> => {
    setVoiceState(prev => ({ ...prev, isSpeaking: true }));
    await speak(
      text,
      languageCode,
      () => setVoiceState(prev => ({ ...prev, isSpeaking: true })),
      () => setVoiceState(prev => ({ ...prev, isSpeaking: false }))
    );
  }, []);

  const stopSpeakingNow = useCallback((): void => {
    stopSpeaking();
    setVoiceState(prev => ({ ...prev, isSpeaking: false }));
  }, []);

  // Force close fullscreen and cleanup all states
  const closeFullScreen = useCallback((): void => {
    cleanupAudio();
    setVoiceState({
      isListening: false,
      isSpeaking: false,
      transcript: '',
      isFullScreen: false,
    });
  }, [cleanupAudio]);

  const openFullScreen = useCallback((): void => {
    setVoiceState(prev => ({ ...prev, isFullScreen: true }));
  }, []);

  return {
    voiceState,
    startListening,
    stopListening,
    speakText,
    stopSpeakingNow,
    closeFullScreen,
    openFullScreen,
    isListening: voiceState.isListening,
    isSpeaking: voiceState.isSpeaking,
    transcript: voiceState.transcript,
    isFullScreen: voiceState.isFullScreen,
  };
};