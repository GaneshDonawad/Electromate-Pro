// ============================================
// ELECTROMATE AI — Chat Hook with History
// ============================================

import { useState, useCallback, useRef } from 'react';
import { v4 as uuidv4 } from 'uuid';
import {
  ChatMessage,
  ChatSession,
  Personality,
  AttachedFile,
  GeneratedImage,
} from '../types';
import {
  getAllSessions,
  saveSession,
  createNewSession,
  deleteSession,
  updateSessionTitle,
  savePersonality,
  getPersonality,
  saveLanguage,
  getLanguage,
  saveGeneratedImage,
  deleteGeneratedImage,
  getSessionImages,
} from '../utils/storage';
import { sendMessageToGemini } from '../services/gemini';

export const useChat = (userName: string) => {
  const [personality, setPersonalityState] = useState<Personality>(getPersonality);
  const [selectedLanguage, setSelectedLanguageState] = useState<string>(getLanguage);
  const [sessions, setSessions] = useState<ChatSession[]>(getAllSessions);
  const [activeSession, setActiveSession] = useState<ChatSession>(() => {
    const existing = getAllSessions();
    return existing.length > 0 ? existing[0] : createNewSession(getPersonality());
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<boolean>(false);

  // ---- Send Message ----
  const sendMessage = useCallback(
    async (content: string, files: AttachedFile[] = []): Promise<string | null> => {
      if (!content.trim() && files.length === 0) return null;

      setError(null);
      abortRef.current = false;

      const userMessage: ChatMessage = {
        id: uuidv4(),
        role: 'user',
        content: content.trim(),
        timestamp: Date.now(),
        files: files.length > 0 ? files : undefined,
        personality,
        language: selectedLanguage,
      };

      const loadingMessage: ChatMessage = {
        id: uuidv4(),
        role: 'assistant',
        content: '',
        timestamp: Date.now(),
        isLoading: true,
      };

      // Track files in session for context memory
      const updatedSessionFiles = [
        ...(activeSession.sessionFiles || []),
        ...files.filter(f => !activeSession.sessionFiles?.some(sf => sf.id === f.id))
      ];

      // Update session with user message + loading
      const updatedMessages = [
        ...activeSession.messages,
        userMessage,
        loadingMessage,
      ];

      let currentSession = {
        ...activeSession,
        messages: updatedMessages,
        sessionFiles: updatedSessionFiles,
        updatedAt: Date.now(),
      };

      // Auto-title session from first message
      if (activeSession.messages.length === 0) {
        const titleSessions = updateSessionTitle(
          sessions.length > 0 ? sessions : [currentSession],
          currentSession.id,
          content
        );
        setSessions(titleSessions);
        currentSession = {
          ...currentSession,
          title:
            content.length > 40
              ? content.substring(0, 40) + '...'
              : content,
        };
      }

      setActiveSession(currentSession);
      setIsLoading(true);

      try {
        const response = await sendMessageToGemini(
          content,
          activeSession.messages,
          personality,
          userName,
          files,
          activeSession.sessionFiles,  // Include all session files in context
          selectedLanguage  // Pass selected language for response
        );

        if (abortRef.current) return null;

        const assistantMessage: ChatMessage = {
          id: uuidv4(),
          role: 'assistant',
          content: response,
          timestamp: Date.now(),
          personality,
          language: selectedLanguage,  // Use selected language for response
        };

        const finalMessages = [
          ...activeSession.messages,
          userMessage,
          assistantMessage,
        ];

        const finalSession: ChatSession = {
          ...currentSession,
          messages: finalMessages,
          updatedAt: Date.now(),
        };

        setActiveSession(finalSession);
        saveSession(finalSession);
        setSessions(getAllSessions());
        setIsLoading(false);
        return response;
      } catch (err) {
        let errorMessage = '⚠️ Connection error. Please check your internet connection and try again.';

        // Show specific error messages
        if (err instanceof Error) {
          errorMessage = `⚠️ ${err.message}`;
        } else if (err instanceof TypeError && err.message.includes('fetch')) {
          errorMessage = '⚠️ Network error. Please check your internet connection.';
        }

        const errorChatMessage: ChatMessage = {
          id: uuidv4(),
          role: 'assistant',
          content: errorMessage,
          timestamp: Date.now(),
        };

        const errorSession = {
          ...currentSession,
          messages: [...activeSession.messages, userMessage, errorChatMessage],
        };

        setActiveSession(errorSession);
        saveSession(errorSession);
        setError(errorMessage);
        setIsLoading(false);
        return null;
      }
    },
    [activeSession, personality, selectedLanguage, sessions, userName]
  );

  // ---- New Chat ----
  const startNewChat = useCallback((): void => {
    const newSession = createNewSession(personality);
    setActiveSession(newSession);
    setSessions(prev => [newSession, ...prev]);
  }, [personality]);

  // ---- Load Session ----
  const loadSession = useCallback((session: ChatSession): void => {
    setActiveSession(session);
  }, []);

  // ---- Delete Session ----
  const removeSession = useCallback(
    (sessionId: string): void => {
      deleteSession(sessionId);
      setSessions(getAllSessions());
      if (activeSession.id === sessionId) {
        const remaining = getAllSessions();
        if (remaining.length > 0) {
          setActiveSession(remaining[0]);
        } else {
          setActiveSession(createNewSession(personality));
        }
      }
    },
    [activeSession.id, personality]
  );

  // ---- Change Personality ----
  const setPersonality = useCallback((p: Personality): void => {
    setPersonalityState(p);
    savePersonality(p);
  }, []);

  // ---- Change Language ----
  const setLanguage = useCallback((languageCode: string): void => {
    setSelectedLanguageState(languageCode);
    saveLanguage(languageCode);
  }, []);

  // ---- Clear all chats ----
  const clearAllChats = useCallback((): void => {
    localStorage.removeItem('em_sessions');
    setSessions([]);
    setActiveSession(createNewSession(personality));
  }, [personality]);

  // ---- Add Generated Image ----
  const addGeneratedImage = useCallback(
    (url: string, prompt: string, messageId?: string): void => {
      const image: GeneratedImage = {
        id: uuidv4(),
        url,
        prompt,
        timestamp: Date.now(),
        messageId,
      };

      saveGeneratedImage(activeSession.id, image);

      // Update local state
      const updatedSession: ChatSession = {
        ...activeSession,
        generatedImages: [...(activeSession.generatedImages || []), image],
      };

      setActiveSession(updatedSession);
    },
    [activeSession]
  );

  // ---- Remove Generated Image ----
  const removeGeneratedImage = useCallback(
    (imageId: string): void => {
      deleteGeneratedImage(activeSession.id, imageId);

      // Update local state
      const updatedSession: ChatSession = {
        ...activeSession,
        generatedImages: (activeSession.generatedImages || []).filter(
          img => img.id !== imageId
        ),
      };

      setActiveSession(updatedSession);
    },
    [activeSession]
  );

  // ---- Get Session Images ----
  const getImages = useCallback((): GeneratedImage[] => {
    return getSessionImages(activeSession.id);
  }, [activeSession.id]);

  return {
    sessions,
    activeSession,
    messages: activeSession.messages,
    isLoading,
    error,
    personality,
    selectedLanguage,
    sendMessage,
    startNewChat,
    loadSession,
    removeSession,
    setPersonality,
    setLanguage,
    clearAllChats,
    addGeneratedImage,
    removeGeneratedImage,
    getImages,
  };
};