// ============================================
// ELECTROMATE AI — Gemini API Service
// ============================================

import { ChatMessage, GeminiMessage, GeminiPart, Personality, AttachedFile } from '../types';
import { getSystemPrompt } from '../utils/formatResponse';
import { tryInfipImageGeneration } from './infipImage';
import { extractComponentsFromMessage, formatComponentInfo } from './componentSearch';

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY;
const BASE_URL = 'https://generativelanguage.googleapis.com/v1beta';
const GROQ_BASE_URL = 'https://api.groq.com/openai/v1/chat/completions';
// Fastest models first for quick responses (under 5 seconds)
// gemini-2.0-flash-exp is the fastest, then gemini-2.0-flash-lite, then gemini-1.5-flash
const MODELS = ['gemini-2.0-flash-exp', 'gemini-2.0-flash-lite', 'gemini-2.0-flash', 'gemini-1.5-flash'];
// Circuit / diagram images: Infip.pro (see src/services/infipImage.ts). Gemini stays text-only here.
// Groq models - llama-3.1-8b is fastest for simple queries
const GROQ_MODELS = ['llama-3.1-8b-instant', 'llama-3.3-70b-versatile'];

// ---- Request queue (serializes calls; no artificial delay — network/API dominates latency) ----
let requestQueue: Promise<any> = Promise.resolve();
const MIN_REQUEST_INTERVAL = 0;

/** When native image gen fails, steer text models to Mermaid + tables (avoids "I'm text-only" dead ends). */
const DIAGRAM_TEXT_SUFFIX = `

---
Output requirements:
- Include a \`\`\`mermaid\`\`\` fenced code block (use \`flowchart LR\` or \`graph LR\`) showing components as nodes and electrical connections as edges with clear labels.
- Include a markdown **pin / wiring table** (component, pin, connects to, notes).
- Do **not** say you cannot generate diagrams or images, and do **not** offer only vague ASCII unless Mermaid is truly impossible for the circuit; prefer Mermaid first.`;

// ---- API Key Validation ----
if (!GEMINI_API_KEY) {
  console.error('❌ VITE_GEMINI_API_KEY is not configured. Add it to your .env file.');
}
if (!GROQ_API_KEY) {
  console.warn('⚠️ VITE_GROQ_API_KEY is not configured. Groq fallback is disabled.');
}
if (!import.meta.env.VITE_INFIP_API_KEY) {
  console.warn('⚠️ VITE_INFIP_API_KEY is not configured. Infip image generation is disabled (diagram requests fall back to text).');
}

// ---- Build Gemini history from chat messages ----
const buildHistory = (messages: ChatMessage[]): GeminiMessage[] => {
  // Include ALL previous messages for full conversation context
  // Filter out loading messages and system messages only
  return messages
    .filter(m => !m.isLoading && m.role !== 'system')
    .map(msg => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.content }],
    }));
};

// ---- Build parts with files ----
const buildParts = (
  userMessage: string,
  files: AttachedFile[]
): GeminiPart[] => {
  const parts: GeminiPart[] = [];

  // Add file contents
  files.forEach(file => {
    if (file.type === 'image' && file.preview) {
      // For images, send as inline data
      parts.push({
        inlineData: {
          mimeType: file.mimeType,
          data: file.preview.split(',')[1] || file.preview,
        },
      });
      parts.push({ text: `[Analyzing image: ${file.name}]` });
    } else if (file.content) {
      // For text-based files
      parts.push({
        text: `[File: ${file.name}]\n${file.content}\n[End of file]`,
      });
    }
  });

  // Add user message
  parts.push({ text: userMessage });

  return parts;
};

/** User asked for a generated picture/diagram (not just a text explanation). */
const userWantsGeneratedVisual = (message: string): boolean => {
  const m = message.toLowerCase();
  const triggers = [
    /\b(generate|create|draw|produce|make|render|show)\b[\s\S]{0,120}\b(image|picture|photo|diagram|schematic|illustration)\b/,
    /\b(image|diagram|schematic|illustration)\b[\s\S]{0,120}\b(generate|create|draw|produce|make|render|show)\b/,
    /\b(image|picture|photo)\s+of\s+(the\s+)?(a\s+)?circuit\b/,
    /\bcircuit\s+(diagram|image|schematic|drawing|picture)\b/,
    /\bcircuit\s+diagram\b/,
    /\b(wiring|breadboard|pcb)\s+diagram\b/,
    /\bvisual(ize|ise)?\b[\s\S]{0,60}\b(circuit|schematic|diagram)\b/,
    /\b(draw|sketch)\b[\s\S]{0,80}\b(circuit|schematic|wiring)\b/,
    /\b(give|send|get|provide)\s+(me\s+)?(an?\s+)?(the\s+)?(circuit\s+)?(diagram|schematic|image|picture)\b/,
    /\b(diagram|schematic)\s+(for|of)\b/,
    /\blove\s+to\s+generate\s+(an?\s+)?image\b/,
    /\bcan'?t\s+generate\s+images?\b.*\bcircuit\b|\bcircuit\b.*\bcan'?t\s+generate\s+images?\b/,
  ];
  return triggers.some(re => re.test(m));
};

// ---- Main Chat Function ----
export const sendMessageToGemini = async (
  userMessage: string,
  chatHistory: ChatMessage[],
  personality: Personality,
  userName: string,
  files: AttachedFile[] = [],
  sessionFiles: AttachedFile[] = [],
  selectedLanguage: string = 'en-US'
): Promise<string> => {
  return new Promise((resolve, reject) => {
    const wantsVisual = userWantsGeneratedVisual(userMessage);
    // Auto-trigger image generation for component connections
    const wantsComponentDiagram = /\b(connection|connect|wire|pin|circuit)\b.*\b(component|led|resistor|arduino|esp|sensor)\b|\b(component|led|resistor|arduino|esp|sensor)\b.*\b(connection|connect|wire|pin|circuit)\b/i.test(userMessage);

    // Extract components mentioned in the message for price/reference lookup
    const mentionedComponents = extractComponentsFromMessage(userMessage);
    const componentInfo = mentionedComponents.length > 0
      ? '\n\n**Components Mentioned:**' + mentionedComponents.map(c => formatComponentInfo(c)).join('\n')
      : '';

    requestQueue = requestQueue
      .then(() => new Promise(r => setTimeout(r, MIN_REQUEST_INTERVAL)))
      .then(async () => {
        // Combine current files + session files for full context
        const allFiles = [...files, ...sessionFiles.filter(sf => !files.some(f => f.id === sf.id))];

        // Infip: dedicated image API (not Gemini). Runs for any diagram-style request if VITE_INFIP_API_KEY is set.
        if (wantsVisual || wantsComponentDiagram) {
          const visual = await tryInfipImageGeneration(userMessage);
          if (visual) return visual;
        }

        if (!GEMINI_API_KEY && !GROQ_API_KEY) {
          throw new Error('No API key configured. Add VITE_GEMINI_API_KEY or VITE_GROQ_API_KEY to your .env file and restart the server.');
        }

        // Get AI response first
        let aiResponse = '';

        // ✅ GROQ FIRST (faster) - then fallback to Gemini
        if (GROQ_API_KEY) {
          try {
            console.log('⚡ Using Groq for faster response...');
            aiResponse = await performGroqRequest(
              userMessage,
              chatHistory,
              personality,
              userName,
              allFiles,
              (wantsVisual || wantsComponentDiagram) ? { diagramMode: true } : undefined,
              selectedLanguage
            );
          } catch (groqError) {
            console.warn('⚠️ Groq failed, falling back to Gemini:', groqError);
            if (!GEMINI_API_KEY) throw groqError;
            // Fall through to Gemini
          }
        }

        if (!aiResponse && GEMINI_API_KEY) {
          try {
            console.log('📱 Using Gemini...');
            if (wantsVisual || wantsComponentDiagram) {
              aiResponse = await performGeminiRequest(
                `${userMessage}${DIAGRAM_TEXT_SUFFIX}`,
                chatHistory,
                personality,
                userName,
                allFiles,
                { maxOutputTokens: 4096 },
                selectedLanguage
              );
            } else {
              aiResponse = await performGeminiRequest(userMessage, chatHistory, personality, userName, allFiles, {}, selectedLanguage);
            }
          } catch (geminiError) {
            throw geminiError;
          }
        }

        if (!aiResponse) {
          throw new Error('No API available. Configure VITE_GROQ_API_KEY or VITE_GEMINI_API_KEY.');
        }

        // Append component information if components were found
        const finalResponse = componentInfo ? `${aiResponse}${componentInfo}` : aiResponse;
        return finalResponse;
      })
      .then(resolve)
      .catch(reject);
  });
};

const shouldFallbackToGroq = (error: unknown): boolean => {
  const message = error instanceof Error ? error.message.toLowerCase() : '';
  return (
    message.includes('api quota exceeded') ||
    message.includes('invalid api key') ||
    message.includes('not configured') ||
    message.includes('temporarily unavailable') ||
    message.includes('network error') ||
    message.includes('no supported gemini model') ||
    message.includes('permission denied')
  );
};

// ---- Perform actual Gemini API request ----
type GeminiTextOptions = { maxOutputTokens?: number };

const performGeminiRequest = async (
  userMessage: string,
  chatHistory: ChatMessage[],
  personality: Personality,
  userName: string,
  files: AttachedFile[] = [],
  opts?: GeminiTextOptions,
  selectedLanguage: string = 'en-US'
): Promise<string> => {
  try {
    const systemPrompt = getSystemPrompt(personality, userName, selectedLanguage);
    const history = buildHistory(chatHistory);
    const parts = buildParts(userMessage, files);

    // Build full conversation context - include ALL previous messages
    // This ensures the AI remembers everything from the conversation
    const conversationContext = [];

    // Add system prompt as first message if it's a new conversation
    if (history.length === 0) {
      conversationContext.push({
        role: 'user',
        parts: [{ text: systemPrompt }],
      });
      conversationContext.push({
        role: 'model',
        parts: [{ text: 'I understand. I will remember all context from this conversation and respond helpfully.' }],
      });
    }

    // Add all previous conversation messages
    conversationContext.push(...history);

    // Add current user message with files
    conversationContext.push({
      role: 'user',
      parts: parts,
    });

    const body = {
      contents: conversationContext,
      generationConfig: {
        temperature: personality === 'fun' ? 0.9 : personality === 'friendly' ? 0.7 : 0.3,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: opts?.maxOutputTokens ?? 2048,
      },
    };

    const requestWithModel = async (model: string) => {
      const response = await fetch(
        `${BASE_URL}/models/${model}:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        }
      ).catch(err => {
        if (err instanceof TypeError) {
          throw new Error('Network error: Unable to reach Gemini API. Check your internet connection or firewall settings.');
        }
        throw err;
      });

      const data = await response.json().catch(() => ({}));
      return { response, data, model };
    };

    let lastFailure: { response: Response; data: any; model: string } | null = null;
    let successData: any = null;

    for (const model of MODELS) {
      const result = await requestWithModel(model);
      if (result.response.ok) {
        successData = result.data;
        lastFailure = null;
        break;
      }

      lastFailure = result;
      const status = result.response.status;
      const rawMessage = (result.data?.error?.message || '').toLowerCase();
      const isModelNotFound =
        status === 404 ||
        rawMessage.includes('not found') ||
        rawMessage.includes('not supported') ||
        rawMessage.includes('unknown model');

      if (!isModelNotFound) {
        break;
      }
    }

    if (!successData && lastFailure) {
      const { response, data } = lastFailure;
      console.error('Gemini API Error Detail:', JSON.stringify(data, null, 2));

      const message = data?.error?.message || '';
      const normalizedMessage = message.toLowerCase();
      const isApiKeyError =
        response.status === 401 ||
        normalizedMessage.includes('api key not valid') ||
        normalizedMessage.includes('invalid api key') ||
        normalizedMessage.includes('api_key_invalid') ||
        normalizedMessage.includes('permission denied');

      if (isApiKeyError) {
        throw new Error('Invalid API key. Please verify VITE_GEMINI_API_KEY in .env and ensure Gemini API access is enabled for that key.');
      } else if (response.status === 429) {
        throw new Error('API quota exceeded. Please upgrade to a paid plan or wait for your quota to reset.');
      } else if (response.status === 400) {
        throw new Error(`Invalid request. ${message || 'Check your input and try again.'}`);
      } else if (response.status >= 500) {
        throw new Error('Gemini service is temporarily unavailable. Please try again later.');
      } else if (response.status === 404) {
        throw new Error('No supported Gemini model was available for this API key/project.');
      }

      throw new Error(message || `Gemini API error (${response.status})`);
    }
    const data = successData;
    
    // Check for safety blocks
    if (data.promptFeedback?.blockReason) {
      throw new Error(`✋ Response was blocked: ${data.promptFeedback.blockReason}`);
    }
    
    const respParts = data.candidates?.[0]?.content?.parts;
    const text = Array.isArray(respParts)
      ? respParts.map((p: { text?: string }) => p?.text).filter(Boolean).join('\n').trim()
      : '';
    if (text) return text;

    return 'I apologize, I could not generate a response. Please try again.';
  } catch (error) {
    console.error('Gemini Error:', error);
    throw error;
  }
};

type GroqOptions = { diagramMode?: boolean };

const performGroqRequest = async (
  userMessage: string,
  chatHistory: ChatMessage[],
  personality: Personality,
  userName: string,
  files: AttachedFile[] = [],
  groqOpts?: GroqOptions,
  selectedLanguage: string = 'en-US'
): Promise<string> => {
  if (!GROQ_API_KEY) {
    throw new Error('Groq API key not configured. Add VITE_GROQ_API_KEY to your .env file and restart the server.');
  }

  const diagramAddendum = groqOpts?.diagramMode
    ? `\n\nDiagram mode: The user asked for a circuit diagram or image. You cannot output binary pixels. Do **not** say you are "only text" or refuse — immediately deliver (1) a \`\`\`mermaid\`\`\` fenced block (\`flowchart LR\` or \`graph LR\`) with labeled nodes and edges for the circuit, and (2) a markdown pin/wiring table. Then a short explanation. No capability disclaimers.`
    : '';

  const systemPrompt = getSystemPrompt(personality, userName, selectedLanguage) + diagramAddendum;
  const history = chatHistory
    .filter(m => !m.isLoading && m.role !== 'system')
    .map(msg => ({
      role: msg.role === 'assistant' ? 'assistant' : 'user',
      content: msg.content,
    }));

  const fileContext = files
    .map(file => {
      if (file.content) {
        return `[File: ${file.name}]\n${file.content}\n[End of file]`;
      }
      if (file.type === 'image') {
        return `[Image attached: ${file.name}]`;
      }
      return '';
    })
    .filter(Boolean)
    .join('\n\n');

  const userForGroq =
    groqOpts?.diagramMode && !userMessage.toLowerCase().includes('mermaid')
      ? `${userMessage}${DIAGRAM_TEXT_SUFFIX}`
      : userMessage;
  const finalUserContent = fileContext ? `${fileContext}\n\n${userForGroq}` : userForGroq;

  let lastErrorMessage = '';
  for (const model of GROQ_MODELS) {
    const response = await fetch(GROQ_BASE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model,
        temperature: personality === 'fun' ? 0.9 : personality === 'friendly' ? 0.7 : 0.3,
        max_tokens: groqOpts?.diagramMode ? 4096 : 2048,
        messages: [
          { role: 'system', content: systemPrompt },
          ...history,
          { role: 'user', content: finalUserContent },
        ],
      }),
    }).catch(err => {
      if (err instanceof TypeError) {
        throw new Error('Network error: Unable to reach Groq API. Check your internet connection or firewall settings.');
      }
      throw err;
    });

    const data = await response.json().catch(() => ({}));
    if (response.ok) {
      const text = data?.choices?.[0]?.message?.content?.trim();
      if (text) return text;
      throw new Error('Groq returned an empty response.');
    }

    lastErrorMessage = data?.error?.message || `Groq API error (${response.status})`;
    const normalized = lastErrorMessage.toLowerCase();
    const modelIssue =
      response.status === 404 ||
      normalized.includes('model') && (normalized.includes('not found') || normalized.includes('not available'));

    if (!modelIssue) {
      break;
    }
  }

  throw new Error(`Both Gemini and Groq failed. Last Groq error: ${lastErrorMessage || 'Unknown error'}`);
};

// ---- Generate Image Description (for circuit diagrams) ----
export const generateCircuitIdea = async (
  prompt: string,
  personality: Personality,
  userName: string
): Promise<string> => {
  const circuitPrompt = `
    Create a detailed circuit diagram description and connection guide for: ${prompt}
    
    Format the response as:
    1. **Components Needed** (table with component, quantity, description)
    2. **Pin Connections** (table with component pin, connects to, purpose)
    3. **Circuit Description** (step by step)
    4. **Code Example** (if applicable)
    5. **Safety Notes**
    
    Be very specific about pin numbers and wire colors.
  `;

  return sendMessageToGemini(
    circuitPrompt,
    [],
    personality,
    userName
  );
};

// ---- Analyze uploaded file ----
export const analyzeFile = async (
  file: AttachedFile,
  personality: Personality,
  userName: string
): Promise<string> => {
  const prompt = `Please analyze this ${file.type} file named "${file.name}" and provide:
  1. A summary of its content
  2. Key technical specifications (if applicable, in table format)
  3. Important notes or findings
  4. Any recommendations`;

  return sendMessageToGemini(prompt, [], personality, userName, [file]);
};

// ---- Generate Code ----
export const generateCode = async (
  description: string,
  platform: string,
  language: string,
  personality: Personality,
  userName: string
): Promise<string> => {
  const prompt = `Generate complete, working ${language} code for ${platform}:
  
  Task: ${description}
  
  Requirements:
  - Include all necessary library imports
  - Add detailed comments explaining each section
  - Include a pin connection table at the top as a comment
  - Provide setup() and loop() functions (for Arduino)
  - Handle errors appropriately
  - Include serial monitor output for debugging`;

  return sendMessageToGemini(prompt, [], personality, userName);
};