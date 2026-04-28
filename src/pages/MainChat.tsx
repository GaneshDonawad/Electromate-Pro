// ============================================
// ELECTROMATE AI — Main Chat Page (Page 6)
// Full chat UI with sidebar, voice, file upload
// ============================================

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AnimatedBackground } from '../components/AnimatedBackground';
import { ChatMessage } from '../components/ChatMessage';
import { VoiceAssistant } from '../components/VoiceAssistant';
import { SimpleVoiceInput } from '../components/SimpleVoiceInput';
import { FileUpload } from '../components/FileUpload';
import { PersonalitySelector } from '../components/PersonalitySelector';
import { LanguageSelector } from '../components/LanguageSelector';
import { Navbar } from '../components/Navbar';
import { ImageGallery } from '../components/ImageGallery';
import { useChat } from '../hooks/useChat';
import { useVoice } from '../hooks/useVoice';
import { useSimpleVoice } from '../hooks/useSimpleVoice';
import { extractImagesFromMarkdown, downloadImageToDesktop, generateImageFilename } from '../utils/imageExtractor';
import { AttachedFile } from '../types';
import {
  Send, Mic, Plus, MessageSquare, Trash2, Menu, X, ChevronRight, Cpu, RotateCcw, Radio, VolumeX
} from 'lucide-react';

interface Props {
  userName: string;
  onLogout: () => void;
}

const QUICK_PROMPTS = [
  '🔌 How to connect LED to Arduino?',
  '📡 ESP32 WiFi setup code',
  '⚡ Explain capacitor types in a table',
  '🤖 DHT22 sensor with Raspberry Pi',
  '💡 Generate Arduino blink code',
  '🔋 Battery circuit for IoT device',
];

export const MainChat = ({ userName, onLogout }: Props) => {
  const [input, setInput] = useState('');
  const [attachedFiles, setAttachedFiles] = useState<AttachedFile[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [useAdvancedVoice, setUseAdvancedVoice] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const {
    sessions,
    activeSession,
    messages,
    isLoading,
    personality,
    selectedLanguage,
    sendMessage,
    startNewChat,
    loadSession,
    removeSession,
    setPersonality,
    setLanguage,
    addGeneratedImage,
    removeGeneratedImage,
    getImages,
  } = useChat(userName);

  // Advanced Voice Assistant (Full-screen Jarvis mode)
  const {
    voiceState,
    startListening,
    stopListening,
    speakText,
    stopSpeakingNow,
    closeFullScreen,
    isFullScreen,
  } = useVoice();

  // Simple Voice Input (Just text-to-speech fill)
  const {
    voiceState: simpleVoiceState,
    startListening: startSimpleListening,
    stopListening: stopSimpleListening,
  } = useSimpleVoice();

  // Auto scroll to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Auto resize textarea
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.style.height = 'auto';
      inputRef.current.style.height = Math.min(inputRef.current.scrollHeight, 120) + 'px';
    }
  }, [input]);

  const handleSend = async () => {
    if (!input.trim() && attachedFiles.length === 0) return;
    const msg = input;
    const files = [...attachedFiles];
    setInput('');
    setAttachedFiles([]);
    await sendMessage(msg, files);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const [autoSpeakEnabled, setAutoSpeakEnabled] = useState(false);
  const lastMessageRef = useRef<string | null>(null);
  const voiceAssistantActiveRef = useRef(false);
  const extractedImagesRef = useRef<Set<string>>(new Set());

  // Auto-speak AI responses only during voice assistant mode
  useEffect(() => {
    const lastMessage = messages.filter(m => m.role === 'assistant' && !m.isLoading).slice(-1)[0];
    if (lastMessage && voiceAssistantActiveRef.current && lastMessage.content !== lastMessageRef.current) {
      lastMessageRef.current = lastMessage.content;
      // Auto-speak only if voice assistant is active
      speakText(lastMessage.content, lastMessage.language);
    }
  }, [messages]);

  // Extract and save images from AI responses
  useEffect(() => {
    const lastMessage = messages.filter(m => m.role === 'assistant' && !m.isLoading).slice(-1)[0];
    if (lastMessage) {
      const images = extractImagesFromMarkdown(lastMessage.content);
      images.forEach(image => {
        // Avoid duplicate extractions
        if (!extractedImagesRef.current.has(image.url)) {
          extractedImagesRef.current.add(image.url);
          addGeneratedImage(image.url, image.prompt, lastMessage.id);
        }
      });
    }
  }, [messages, addGeneratedImage]);

  const handleVoiceInput = async (transcript: string) => {
    if (!transcript.trim()) {
      closeFullScreen();
      return;
    }
    setInput(transcript);
    closeFullScreen();
    // Mark voice assistant as active for auto-speak
    voiceAssistantActiveRef.current = true;
    // Auto-send after voice
    sendMessage(transcript, []);
    setInput('');
    // Disable voice assistant after sending (so next response won't auto-speak unless voice is used again)
    setTimeout(() => {
      voiceAssistantActiveRef.current = false;
    }, 500);
  };

  // Handle simple voice input (just fill input field)
  const handleSimpleVoiceInput = (transcript: string) => {
    if (transcript.trim()) {
      setInput(transcript);
    }
  };

  // Real-time interim transcript as user speaks
  const handleInterimVoiceTranscript = (transcript: string) => {
    setInput(transcript);
  };

  // Handle image download
  const handleImageDownload = async (imageUrl: string, prompt: string) => {
    try {
      const filename = generateImageFilename(prompt);
      await downloadImageToDesktop(imageUrl, filename);
      console.log('✅ Image downloaded:', filename);
      alert(`✅ Image downloaded successfully!\n📁 ${filename}`);
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error';
      console.error('Failed to download image:', error);
      
      // Show user-friendly error message
      if (errorMsg.includes('right-click')) {
        alert(`⚠️ Could not auto-download.\n\n${errorMsg}`);
      } else if (errorMsg.includes('HTTP 4')) {
        alert('❌ Image not found (404). The image URL may have expired.');
      } else if (errorMsg.includes('HTTP 5')) {
        alert('❌ Server error (5xx). Please try again in a moment.');
      } else {
        alert(`❌ Download failed: ${errorMsg}\n\nTip: Try right-clicking the image and selecting "Save image as..."`);
      }
    }
  };

  // Handle image delete
  const handleImageDelete = (imageUrl: string) => {
    // Find and delete from gallery
    const images = getImages();
    const imageToDelete = images.find(img => img.url === imageUrl);
    if (imageToDelete) {
      removeGeneratedImage(imageToDelete.id);
      console.log('✅ Image deleted');
    }
  };

  const lastAIMessage = messages
    .filter(m => m.role === 'assistant' && !m.isLoading)
    .slice(-1)[0]?.content;

  return (
    <div className="relative h-screen bg-em-black flex flex-col overflow-hidden">
      <AnimatedBackground intensity="medium" />

      {/* Navbar */}
      <Navbar userName={userName} onLogout={onLogout} />

      {/* Main layout */}
      <div className="flex flex-1 overflow-hidden pt-14">

        {/* SIDEBAR */}
        <AnimatePresence>
          {sidebarOpen && (
            <motion.aside
              initial={{ x: -280, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -280, opacity: 0 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="w-64 flex-shrink-0 flex flex-col border-r border-em-border relative z-10"
              style={{
                background: 'rgba(13, 13, 26, 0.95)',
                backdropFilter: 'blur(20px)',
              }}
            >
              {/* New chat button */}
              <div className="p-3 border-b border-em-border">
                <button
                  onClick={startNewChat}
                  className="w-full flex items-center gap-2 px-3 py-2.5 bg-em-cyan/10 border border-em-cyan/30 rounded-xl text-em-cyan font-orbitron text-xs tracking-wider hover:bg-em-cyan/20 transition-all"
                >
                  <Plus size={14} />
                  NEW CHAT
                </button>
              </div>

              {/* Personality selector */}
              <div className="border-b border-em-border py-2">
                <PersonalitySelector
                  current={personality}
                  onChange={setPersonality}
                />
              </div>

              {/* Chat history */}
              <div className="flex-1 overflow-y-auto py-2">
                <p className="text-xs font-orbitron text-gray-600 px-3 py-2 tracking-wider">
                  RECENT CHATS
                </p>
                {sessions.length === 0 ? (
                  <p className="text-xs font-rajdhani text-gray-600 px-3 py-2">
                    No chats yet. Start a conversation!
                  </p>
                ) : (
                  sessions.map(session => (
                    <div
                      key={session.id}
                      className={`group flex items-center gap-2 px-3 py-2 mx-2 rounded-lg cursor-pointer transition-all ${
                        activeSession.id === session.id
                          ? 'bg-em-cyan/10 border border-em-cyan/20'
                          : 'hover:bg-em-dark'
                      }`}
                      onClick={() => loadSession(session)}
                    >
                      <MessageSquare size={12} className="text-gray-500 flex-shrink-0" />
                      <span className="flex-1 text-xs font-rajdhani text-gray-300 truncate">
                        {session.title}
                      </span>
                      <button
                        title="Delete session"
                        onClick={e => {
                          e.stopPropagation();
                          removeSession(session.id);
                        }}
                        className="opacity-0 group-hover:opacity-100 text-gray-600 hover:text-em-red transition-all"
                      >
                        <Trash2 size={11} />
                      </button>
                    </div>
                  ))
                )}
              </div>

              {/* Quick prompts */}
              <div className="border-t border-em-border p-3">
                <p className="text-xs font-orbitron text-gray-600 mb-2 tracking-wider">
                  QUICK PROMPTS
                </p>
                <div className="space-y-1">
                  {QUICK_PROMPTS.slice(0, 4).map(prompt => (
                    <button
                      key={prompt}
                      onClick={() => {
                        sendMessage(prompt, []);
                      }}
                      className="w-full text-left text-xs font-rajdhani text-gray-500 hover:text-em-cyan transition-colors px-2 py-1.5 rounded-lg hover:bg-em-dark flex items-center gap-1.5"
                    >
                      <ChevronRight size={10} className="flex-shrink-0" />
                      <span className="truncate">{prompt}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Image Gallery */}
              <div className="border-t border-em-border p-3">
                <ImageGallery
                  images={getImages()}
                  onDeleteImage={removeGeneratedImage}
                  onDownloadImage={() => {}}
                />
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* MAIN CHAT AREA */}
        <main className="flex-1 flex flex-col relative min-w-0">

          {/* Chat header */}
          <div
            className="flex items-center gap-3 px-4 py-3 border-b border-em-border"
            style={{ background: 'rgba(13, 13, 26, 0.7)', backdropFilter: 'blur(10px)' }}
          >
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="text-gray-400 hover:text-em-cyan transition-colors"
            >
              {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
            </button>

            <div className="flex items-center gap-2">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
              >
                <Cpu size={16} className="text-em-cyan" />
              </motion.div>
              <h1 className="font-orbitron font-bold text-base text-white">
                ElectroMate <span className="text-em-cyan">AI</span>
              </h1>
            </div>

            <div className="ml-auto flex items-center gap-3">
              {/* Auto-speak info - Voice Assistant Only */}
              <motion.button
                disabled
                title="Auto-speak: Voice Assistant Mode Only (Click speak button for manual speak)"
                className="p-2 rounded-lg border bg-em-card border-em-border text-gray-600 cursor-not-allowed"
                whileTap={{ scale: 0.95 }}
              >
                <VolumeX size={16} />
              </motion.button>

              {/* Advanced Voice Assistant Button (Jarvis Mode) */}
              <motion.button
                onClick={() => startListening(handleVoiceInput)}
                title="Advanced Voice Assistant (Jarvis Mode) - Auto-speak enabled during voice chat"
                className="p-2 rounded-lg bg-em-card border border-em-border text-gray-400 hover:border-em-purple hover:text-em-purple transition-all"
                whileTap={{ scale: 0.95 }}
              >
                <Radio size={16} />
              </motion.button>

              {/* Language Selector */}
              <LanguageSelector
                selectedLanguage={selectedLanguage}
                onChange={setLanguage}
              />

              {/* Personality badge */}
              <span className="text-xs font-rajdhani px-2 py-1 rounded-full bg-em-card border border-em-border text-gray-400 capitalize">
                {personality} mode
              </span>
              {/* Message count */}
              <span className="text-xs font-rajdhani text-gray-600">
                {messages.length} msgs
              </span>
            </div>
          </div>

          {/* Messages area */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1">
            {messages.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center justify-center h-full text-center py-16"
              >
                <motion.div
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 3, repeat: Infinity }}
                  className="w-20 h-20 rounded-3xl bg-gradient-to-br from-em-cyan/20 to-em-purple/20 border border-em-cyan/30 flex items-center justify-center mb-6"
                >
                  <Cpu size={40} className="text-em-cyan" />
                </motion.div>

                <h2 className="font-orbitron font-bold text-2xl text-white mb-2">
                  Hi, {userName}! 👋
                </h2>
                <p className="font-rajdhani text-gray-400 text-base mb-8 max-w-md">
                  I'm ElectroMate AI. Ask me anything about electronics, IoT, circuits, or code!
                </p>

                {/* Quick prompt grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl w-full">
                  {QUICK_PROMPTS.map(prompt => (
                    <button
                      key={prompt}
                      onClick={() => sendMessage(prompt, [])}
                      className="text-left px-4 py-3 bg-em-card border border-em-border rounded-xl text-sm font-rajdhani text-gray-300 hover:border-em-cyan/50 hover:text-em-cyan transition-all group"
                    >
                      <span className="flex items-center gap-2">
                        <ChevronRight size={12} className="text-em-cyan opacity-0 group-hover:opacity-100 transition-opacity" />
                        {prompt}
                      </span>
                    </button>
                  ))}
                </div>
              </motion.div>
            ) : (
              <>
                {messages.map(msg => (
                  <ChatMessage
                    key={msg.id}
                    message={msg}
                    onSpeak={speakText}
                    onImageDownload={handleImageDownload}
                    onImageDelete={handleImageDelete}
                  />
                ))}
                <div ref={chatEndRef} />
              </>
            )}
          </div>

          {/* INPUT BAR */}
          <div
            className="px-4 py-3 border-t border-em-border"
            style={{ background: 'rgba(13, 13, 26, 0.95)', backdropFilter: 'blur(20px)' }}
          >
            {/* Attached files preview */}
            {attachedFiles.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-2">
                {attachedFiles.map(file => (
                  <div
                    key={file.id}
                    className="flex items-center gap-1.5 bg-em-card border border-em-border rounded-lg px-2 py-1 text-xs"
                  >
                    <span className="text-gray-300 font-rajdhani truncate max-w-[100px]">
                      {file.name}
                    </span>
                    <button
                      aria-label="Remove file"
                      onClick={() =>
                        setAttachedFiles(prev =>
                          prev.filter(f => f.id !== file.id)
                        )
                      }
                      className="text-gray-500 hover:text-em-red"
                    >
                      <X size={10} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-end gap-2">
              {/* File upload */}
              <FileUpload
                onFilesProcessed={files =>
                  setAttachedFiles(prev => [...prev, ...files])
                }
                attachedFiles={attachedFiles}
                onRemoveFile={id =>
                  setAttachedFiles(prev => prev.filter(f => f.id !== id))
                }
              />

              {/* Text input */}
              <div className="flex-1 relative">
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={`Ask ElectroMate anything... (${personality} mode)`}
                  rows={1}
                  className="w-full bg-em-card border border-em-border rounded-2xl px-4 py-3 pr-12 text-sm font-rajdhani text-white placeholder-gray-600 focus:outline-none focus:border-em-cyan/50 transition-colors resize-none overflow-hidden"
                  style={{ maxHeight: '120px' }}
                />
                {/* Send button inside textarea */}
                <button
                  onClick={handleSend}
                  disabled={!input.trim() && attachedFiles.length === 0}
                  className="absolute right-2 bottom-2 w-8 h-8 rounded-xl bg-em-cyan text-em-black flex items-center justify-center transition-all hover:bg-white disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <RotateCcw size={13} className="animate-spin" />
                  ) : (
                    <Send size={13} />
                  )}
                </button>
              </div>

              {/* Simple Voice Input (Text Fill) */}
              <SimpleVoiceInput
                isListening={simpleVoiceState.isListening}
                transcript={simpleVoiceState.transcript}
                onStartListening={() =>
                  startSimpleListening(handleSimpleVoiceInput, handleInterimVoiceTranscript)
                }
                onStopListening={stopSimpleListening}
              />
            </div>

            <p className="text-xs font-rajdhani text-gray-700 text-center mt-2">
              💬 Text Input | 🎙️ Simple Voice | 📡 Header: Advanced Voice (Jarvis Mode)
            </p>
          </div>
        </main>
      </div>

      {/* Voice full screen overlay */}
      <AnimatePresence>
        {isFullScreen && (
          <VoiceAssistant
            isListening={voiceState.isListening}
            isSpeaking={voiceState.isSpeaking}
            transcript={voiceState.transcript}
            onStartListening={() => startListening(handleVoiceInput)}
            onStopListening={stopListening}
            onClose={closeFullScreen}
            onStopSpeaking={stopSpeakingNow}
            lastAIMessage={lastAIMessage}
          />
        )}
      </AnimatePresence>
    </div>
  );
};