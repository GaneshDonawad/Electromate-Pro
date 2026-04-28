// ============================================
// ELECTROMATE AI — TYPE DEFINITIONS
// ============================================

export type Page =
  | 'landing'
  | 'welcome'
  | 'about'
  | 'login'
  | 'profile'
  | 'chat';

export type Personality = 'friendly' | 'professional' | 'fun';

export type MessageRole = 'user' | 'assistant' | 'system';

export type FileType =
  | 'pdf'
  | 'docx'
  | 'image'
  | 'code'
  | 'excel'
  | 'text'
  | 'unknown';

// ---- User ----
export interface User {
  id: string;
  name: string;
  email: string;
  dob: string;
  profession: string;
  college: string;
  avatar?: string;
  createdAt: string;
}

// ---- Auth ----
export interface AuthState {
  isLoggedIn: boolean;
  user: User | null;
  profileComplete: boolean;
}

// ---- Chat ----
export interface AttachedFile {
  id: string;
  name: string;
  type: FileType;
  size: number;
  content: string;       // extracted text
  preview?: string;      // base64 for images
  mimeType: string;
}

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: number;
  files?: AttachedFile[];
  isLoading?: boolean;
  personality?: Personality;
  language?: string;  // Language code (e.g., 'en-US', 'hi-IN')
}

export interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
  sessionFiles?: AttachedFile[];  // Files remembered across entire session
  generatedImages?: GeneratedImage[];  // Images generated in this session
  createdAt: number;
  updatedAt: number;
  personality: Personality;
}

// ---- Generated Images ----
export interface GeneratedImage {
  id: string;
  url: string;
  prompt: string;
  timestamp: number;
  description?: string;
  messageId?: string;  // Reference to chat message that generated it
}

// ---- Component Info ----
export interface ComponentInfo {
  id: string;
  name: string;
  description: string;
  prices: PriceInfo[];
  websites: string[];
  youtubeLinks?: string[];
  alternatives?: string[];
}

export interface PriceInfo {
  website: string;
  price: number;
  currency: string;
  link: string;
}

// ---- Voice ----
export interface VoiceState {
  isListening: boolean;
  isSpeaking: boolean;
  transcript: string;
  isFullScreen: boolean;
}

// ---- Gemini ----
export interface GeminiPart {
  text?: string;
  inlineData?: {
    mimeType: string;
    data: string;
  };
}

export interface GeminiMessage {
  role: 'user' | 'model';
  parts: GeminiPart[];
}

// ---- Response Format ----
export interface FormattedResponse {
  type: 'text' | 'table' | 'code' | 'list' | 'mixed';
  content: string;
}