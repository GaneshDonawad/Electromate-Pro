// ============================================
// ELECTROMATE AI — Chat Message Renderer
// Handles: Tables, Code, Lists, Text
// ============================================

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { motion } from 'framer-motion';
import { ChatMessage as ChatMessageType } from '../types';
import { getFileIcon } from '../services/fileReader';
import { Copy, Volume2, User, Cpu, Download, Trash2 } from 'lucide-react';
import { useState } from 'react';

interface Props {
  message: ChatMessageType;
  onSpeak?: (text: string, languageCode?: string) => void;
  onImageDownload?: (url: string, prompt: string) => void;
  onImageDelete?: (url: string) => void;
}

// Extract image URLs from markdown
const extractImageUrls = (content: string): string[] => {
  const imageRegex = /!\[([^\]]*)\]\(([^)]+)\)/g;
  const images: string[] = [];
  let match;
  while ((match = imageRegex.exec(content)) !== null) {
    images.push(match[2]);
  }
  return images;
};

export const ChatMessage = ({ message, onSpeak, onImageDownload, onImageDelete }: Props) => {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === 'user';

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (message.isLoading) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-start gap-3 mb-4"
      >
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-em-cyan to-em-purple flex items-center justify-center flex-shrink-0">
          <Cpu size={14} className="text-white" />
        </div>
        <div className="bg-em-card border border-em-border rounded-2xl rounded-tl-none px-4 py-3">
          <div className="flex items-center gap-1.5">
            {[0, 1, 2].map(i => (
              <motion.div
                key={i}
                className="w-2 h-2 rounded-full bg-em-cyan"
                animate={{ scale: [1, 1.4, 1], opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
              />
            ))}
            <span className="text-xs text-gray-400 ml-2 font-rajdhani">
              ElectroMate is thinking...
            </span>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 15, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className={`flex items-start gap-3 mb-5 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
    >
      {/* Avatar */}
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
          isUser
            ? 'bg-gradient-to-br from-em-purple to-em-cyan'
            : 'bg-gradient-to-br from-em-cyan to-em-green'
        }`}
      >
        {isUser ? (
          <User size={14} className="text-white" />
        ) : (
          <Cpu size={14} className="text-white" />
        )}
      </div>

      {/* Message Content */}
      <div
        className={`max-w-[80%] ${
          isUser ? 'items-end' : 'items-start'
        } flex flex-col gap-1`}
      >
        {/* File Attachments */}
        {message.files && message.files.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-1">
            {message.files.map(file => (
              <div
                key={file.id}
                className="flex items-center gap-1.5 bg-em-dark border border-em-border rounded-lg px-2 py-1 text-xs text-gray-300"
              >
                <span>{getFileIcon(file.type)}</span>
                <span className="font-rajdhani">{file.name}</span>
              </div>
            ))}
          </div>
        )}

        {/* Bubble */}
        <div
          className={`rounded-2xl px-4 py-3 ${
            isUser
              ? 'bg-gradient-to-br from-em-purple to-blue-600 text-white rounded-tr-none'
              : 'bg-em-card border border-em-border text-gray-100 rounded-tl-none'
          }`}
        >
          {isUser ? (
            <p className="font-exo text-sm leading-relaxed whitespace-pre-wrap">
              {message.content}
            </p>
          ) : (
            <div className="prose prose-invert prose-sm max-w-none font-exo">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  // TABLE rendering
                  table: ({ children }) => (
                    <div className="overflow-x-auto my-3 rounded-lg border border-em-border">
                      <table className="w-full text-sm border-collapse">
                        {children}
                      </table>
                    </div>
                  ),
                  thead: ({ children }) => (
                    <thead className="bg-em-darker">{children}</thead>
                  ),
                  th: ({ children }) => (
                    <th className="px-3 py-2 text-left text-em-cyan font-orbitron text-xs border-b border-em-border">
                      {children}
                    </th>
                  ),
                  td: ({ children }) => (
                    <td className="px-3 py-2 text-gray-300 border-b border-em-border/50 text-xs">
                      {children}
                    </td>
                  ),
                  tr: ({ children }) => (
                    <tr className="hover:bg-em-dark/50 transition-colors">
                      {children}
                    </tr>
                  ),
                  // CODE rendering
                  code: ({ className, children }: { className?: string; children?: React.ReactNode }) => {
                    const match = /language-(\w+)/.exec(className || '');
                    const lang = match ? match[1] : 'text';
                    const codeStr = String(children).replace(/\n$/, '');
                    // Detect block code: has a language class OR content contains newlines
                    const isBlock = !!match || codeStr.includes('\n');

                    if (isBlock) {
                      return (
                        <div className="my-3 rounded-lg overflow-hidden border border-em-border">
                          {/* Code header */}
                          <div className="flex items-center justify-between px-3 py-1.5 bg-em-darker border-b border-em-border">
                            <span className="text-xs font-orbitron text-em-cyan uppercase">
                              {lang}
                            </span>
                            <button
                              onClick={() => copyToClipboard(codeStr)}
                              className="text-xs text-gray-400 hover:text-em-cyan transition-colors flex items-center gap-1"
                            >
                              <Copy size={10} />
                              {copied ? 'Copied!' : 'Copy'}
                            </button>
                          </div>
                          <SyntaxHighlighter
                            style={vscDarkPlus}
                            language={lang}
                            PreTag="div"
                            customStyle={{
                              margin: 0,
                              borderRadius: 0,
                              fontSize: '0.75rem',
                              background: '#0D0D1A',
                            }}
                          >
                            {codeStr}
                          </SyntaxHighlighter>
                        </div>
                      );
                    }
                    return (
                      <code
                        className="bg-em-darker text-em-cyan px-1.5 py-0.5 rounded text-xs font-mono"
                      >
                        {children}
                      </code>
                    );
                  },
                  // HEADINGS
                  h1: ({ children }) => (
                    <h1 className="text-lg font-orbitron text-em-cyan mt-3 mb-2">
                      {children}
                    </h1>
                  ),
                  h2: ({ children }) => (
                    <h2 className="text-base font-orbitron text-em-purple mt-3 mb-1.5">
                      {children}
                    </h2>
                  ),
                  h3: ({ children }) => (
                    <h3 className="text-sm font-rajdhani font-bold text-em-green mt-2 mb-1">
                      {children}
                    </h3>
                  ),
                  // LISTS
                  ul: ({ children }) => (
                    <ul className="my-2 space-y-1 pl-4">{children}</ul>
                  ),
                  ol: ({ children }) => (
                    <ol className="my-2 space-y-1 pl-4 list-decimal">{children}</ol>
                  ),
                  li: ({ children }) => (
                    <li className="flex items-start gap-2 text-sm text-gray-200">
                      <span className="text-em-cyan mt-1 flex-shrink-0">▸</span>
                      <span>{children}</span>
                    </li>
                  ),
                  // PARAGRAPH
                  p: ({ children }) => (
                    <p className="my-1.5 text-sm text-gray-200 leading-relaxed">
                      {children}
                    </p>
                  ),
                  // BOLD
                  strong: ({ children }) => (
                    <strong className="text-em-cyan font-semibold">
                      {children}
                    </strong>
                  ),
                  // BLOCKQUOTE
                  blockquote: ({ children }) => (
                    <blockquote className="border-l-2 border-em-cyan pl-3 my-2 text-gray-400 italic">
                      {children}
                    </blockquote>
                  ),
                  // HR
                  hr: () => <hr className="border-em-border my-3" />,
                  // AI-generated diagrams (data URLs from Gemini image modality)
                  img: ({ src, alt }) => (
                    src ? (
                      <div className="my-3 relative inline-block w-full">
                        <img
                          src={src}
                          alt={typeof alt === 'string' ? alt : 'Generated diagram'}
                          className="max-w-full rounded-lg border border-em-border bg-em-darker"
                          loading="lazy"
                        />
                      </div>
                    ) : null
                  ),
                }}
              >
                {message.content}
              </ReactMarkdown>
            </div>
          )}
        </div>

        {/* Actions */}
        {!isUser && (
          <div className="flex flex-wrap items-center gap-2 mt-3 ml-1">
            {message.language && !message.language.startsWith('en') && (
              <span className="text-xs font-rajdhani px-1.5 py-0.5 rounded bg-em-cyan/10 text-em-cyan border border-em-cyan/30">
                {message.language}
              </span>
            )}
            <button
              onClick={() => copyToClipboard(message.content)}
              className="text-xs text-gray-500 hover:text-em-cyan transition-colors flex items-center gap-1"
              title="Copy message"
            >
              <Copy size={10} />
              Copy
            </button>
            {onSpeak && (
              <button
                onClick={() => onSpeak(message.content, message.language)}
                className="text-xs text-gray-500 hover:text-em-cyan transition-colors flex items-center gap-1"
                title="Speak message"
              >
                <Volume2 size={10} />
                Speak
              </button>
            )}
            
            {/* Image Download/Delete Buttons */}
            {onImageDownload && extractImageUrls(message.content).length > 0 && (
              <>
                {extractImageUrls(message.content).map((imageUrl, idx) => (
                  <div key={idx} className="flex items-center gap-1">
                    <button
                      onClick={() => {
                        onImageDownload(imageUrl, 'circuit-diagram');
                      }}
                      className="text-xs text-gray-500 hover:text-em-cyan transition-colors flex items-center gap-1"
                      title="Download image"
                    >
                      <Download size={10} />
                      Download
                    </button>
                    {onImageDelete && (
                      <button
                        onClick={() => {
                          onImageDelete(imageUrl);
                        }}
                        className="text-xs text-gray-500 hover:text-em-red transition-colors flex items-center gap-1"
                        title="Delete image"
                      >
                        <Trash2 size={10} />
                        Delete
                      </button>
                    )}
                  </div>
                ))}
              </>
            )}
            
            <span className="text-xs text-gray-600 font-rajdhani ml-auto">
              {new Date(message.timestamp).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          </div>
        )}
      </div>
    </motion.div>
  );
};