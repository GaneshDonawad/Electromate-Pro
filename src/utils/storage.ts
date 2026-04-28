// ============================================
// ELECTROMATE AI — localStorage Utilities
// ============================================

import { AuthState, ChatSession, User, Personality, GeneratedImage } from '../types';
import { v4 as uuidv4 } from 'uuid';

const KEYS = {
  AUTH: 'em_auth',
  USER: 'em_user',
  SESSIONS: 'em_sessions',
  ACTIVE_SESSION: 'em_active_session',
  PERSONALITY: 'em_personality',
  PROFILE_COMPLETE: 'em_profile_done',
  GENERATED_IMAGES: 'em_images',
} as const;

// ---- AUTH ----
export const saveAuth = (email: string, name: string): void => {
  const auth: AuthState = {
    isLoggedIn: true,
    user: null,
    profileComplete: false,
  };
  localStorage.setItem(KEYS.AUTH, JSON.stringify(auth));
  localStorage.setItem('em_temp_email', email);
  localStorage.setItem('em_temp_name', name);
};

export const getAuth = (): AuthState => {
  try {
    const raw = localStorage.getItem(KEYS.AUTH);
    if (!raw) return { isLoggedIn: false, user: null, profileComplete: false };
    const auth = JSON.parse(raw) as AuthState;
    const user = getUser();
    const profileComplete = localStorage.getItem(KEYS.PROFILE_COMPLETE) === 'true';
    return { ...auth, user, profileComplete };
  } catch {
    return { isLoggedIn: false, user: null, profileComplete: false };
  }
};

export const logout = (): void => {
  Object.values(KEYS).forEach(key => localStorage.removeItem(key));
  localStorage.removeItem('em_temp_email');
  localStorage.removeItem('em_temp_name');
};

// ---- USER PROFILE ----
export const saveUser = (user: Partial<User>): User => {
  const existing = getUser();
  const updated: User = {
    id: existing?.id || uuidv4(),
    name: user.name || existing?.name || '',
    email: user.email || localStorage.getItem('em_temp_email') || '',
    dob: user.dob || existing?.dob || '',
    profession: user.profession || existing?.profession || '',
    college: user.college || existing?.college || '',
    createdAt: existing?.createdAt || new Date().toISOString(),
    ...user,
  };
  localStorage.setItem(KEYS.USER, JSON.stringify(updated));
  localStorage.setItem(KEYS.PROFILE_COMPLETE, 'true');
  return updated;
};

export const getUser = (): User | null => {
  try {
    const raw = localStorage.getItem(KEYS.USER);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
};

// ---- CHAT SESSIONS ----
export const getAllSessions = (): ChatSession[] => {
  try {
    const raw = localStorage.getItem(KEYS.SESSIONS);
    if (!raw) return [];
    return (JSON.parse(raw) as ChatSession[]).sort(
      (a, b) => b.updatedAt - a.updatedAt
    );
  } catch {
    return [];
  }
};

export const saveSession = (session: ChatSession): void => {
  const sessions = getAllSessions();
  const index = sessions.findIndex(s => s.id === session.id);
  if (index >= 0) {
    sessions[index] = { ...session, updatedAt: Date.now() };
  } else {
    sessions.unshift(session);
  }
  // Keep only last 50 sessions to avoid storage overflow
  const trimmed = sessions.slice(0, 50);
  localStorage.setItem(KEYS.SESSIONS, JSON.stringify(trimmed));
};

export const deleteSession = (sessionId: string): void => {
  const sessions = getAllSessions().filter(s => s.id !== sessionId);
  localStorage.setItem(KEYS.SESSIONS, JSON.stringify(sessions));
};

export const createNewSession = (personality: Personality): ChatSession => {
  return {
    id: uuidv4(),
    title: 'New Chat',
    messages: [],
    createdAt: Date.now(),
    updatedAt: Date.now(),
    personality,
  };
};

export const updateSessionTitle = (
  sessions: ChatSession[],
  sessionId: string,
  firstMessage: string
): ChatSession[] => {
  return sessions.map(s =>
    s.id === sessionId
      ? {
          ...s,
          title:
            firstMessage.length > 40
              ? firstMessage.substring(0, 40) + '...'
              : firstMessage,
        }
      : s
  );
};

// ---- PERSONALITY ----
export const savePersonality = (p: Personality): void => {
  localStorage.setItem(KEYS.PERSONALITY, p);
};

export const getPersonality = (): Personality => {
  return (localStorage.getItem(KEYS.PERSONALITY) as Personality) || 'friendly';
};

// ---- LANGUAGE ----
export const saveLanguage = (languageCode: string): void => {
  localStorage.setItem('em_language', languageCode);
};

export const getLanguage = (): string => {
  return localStorage.getItem('em_language') || 'en-US';
};

// ---- STORAGE SIZE CHECK ----
export const getStorageUsage = (): string => {
  let total = 0;
  for (const key in localStorage) {
    if (Object.prototype.hasOwnProperty.call(localStorage, key)) {
      total += localStorage[key].length * 2; // UTF-16
    }
  }
  return (total / 1024 / 1024).toFixed(2) + ' MB';
};

export const cleanOldSessions = (): void => {
  const sessions = getAllSessions();
  if (sessions.length > 30) {
    const trimmed = sessions.slice(0, 30);
    localStorage.setItem(KEYS.SESSIONS, JSON.stringify(trimmed));
  }
};

// ---- GENERATED IMAGES ----
export const saveGeneratedImage = (sessionId: string, image: GeneratedImage): void => {
  const sessions = getAllSessions();
  const sessionIndex = sessions.findIndex(s => s.id === sessionId);
  
  if (sessionIndex >= 0) {
    if (!sessions[sessionIndex].generatedImages) {
      sessions[sessionIndex].generatedImages = [];
    }
    sessions[sessionIndex].generatedImages!.push(image);
    sessions[sessionIndex].updatedAt = Date.now();
    localStorage.setItem(KEYS.SESSIONS, JSON.stringify(sessions));
  }
};

export const deleteGeneratedImage = (sessionId: string, imageId: string): void => {
  const sessions = getAllSessions();
  const sessionIndex = sessions.findIndex(s => s.id === sessionId);
  
  if (sessionIndex >= 0 && sessions[sessionIndex].generatedImages) {
    sessions[sessionIndex].generatedImages = sessions[sessionIndex].generatedImages!.filter(
      img => img.id !== imageId
    );
    sessions[sessionIndex].updatedAt = Date.now();
    localStorage.setItem(KEYS.SESSIONS, JSON.stringify(sessions));
  }
};

export const getSessionImages = (sessionId: string): GeneratedImage[] => {
  const sessions = getAllSessions();
  const session = sessions.find(s => s.id === sessionId);
  return session?.generatedImages || [];
};
