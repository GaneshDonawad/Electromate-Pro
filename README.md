# 🤖 ElectroMate AI - Intelligent Electronics & IoT Assistant

A cutting-edge 3D web application powered by AI for electronics, IoT, and coding assistance. Built with React, Three.js, and Google Gemini API.

## ✨ **KEY FEATURES**

### 🎯 **Core Chat System**
- **Real-time AI Chat** - Google Gemini API integration for intelligent responses
- **Chat History** - Persistent localStorage storage (keeps up to 50 sessions)
- **Session Management** - Create, load, and delete multiple chat conversations
- **Markdown Rendering** - Full GitHub-flavored markdown support with syntax highlighting
- **Code Blocks** - Syntax-highlighted code with copy-to-clipboard functionality

### 🎬 **Visual Experience**
- **3D Animated Background** - Real-time Three.js particle system with dynamic animations
- **Glassmorphism UI** - Modern frosted glass design with blur effects and gradients
- **Smooth Animations** - Framer Motion animations on all transitions and interactions
- **Responsive Design** - Mobile, tablet, and desktop optimizations
- **Dark Theme** - Professional dark mode with cyberpunk aesthetics (Orbitron + Rajdhani fonts)

### 🎙️ **Voice Capabilities**
- **Voice Input** - Web Speech API for speech-to-text (multi-language support)
- **Voice Output** - ElevenLabs Text-to-Speech with natural male voice (Adam)
- **Language Support** - English, Hindi, Kannada, and more
- **Real-time Transcription** - Live interim results as you speak

### 📁 **File Upload & Processing**
- **PDF Support** - Extract and analyze PDF documents with pdfjs-dist
- **Word Documents** - Process DOCX files with mammoth library
- **Image Analysis** - Inline image data for AI analysis (JPG, PNG, WebP, GIF)
- **Multiple Files** - Attach and process multiple files in one chat
- **Drag & Drop** - Upload by dragging files into chat interface
- **File Preview** - Visual confirmation of attached files with sizes

### 👤 **User Management**
- **User Authentication** - Email/password registration and login (localStorage-based)
- **Profile Setup** - Multi-step wizard (Name, Email, Date of Birth, Profession, College)
- **Auth Persistence** - Auto-login on page reload
- **Google Login** - Demo integration ready for OAuth2
- **User Preferences** - Save personality, language, and chat preferences

### 🧠 **AI Personality Modes**
Select from multiple AI personalities that modify response tone and behavior:
1. **NormalAI** 🤖 - Professional, helpful, balanced responses
2. **HackerBot** 💻 - Technical deep-dives, code-focused, advanced concepts
3. **ElectroBot** ⚡ - Electronics enthusiast, component-focused, hardware DIY

Each personality has unique styling and response patterns.

### 💾 **Data Storage & Persistence**
- **localStorage Management** - All data stored locally (no server required)
- **Chat Sessions** - Automatic save after each message
- **Auto-title Generation** - First message creates session title
- **Last 50 Sessions** - Storage optimization to prevent overflow
- **User Profile Data** - Name, email, date of birth, profession, college
- **Preferences** - Personality selection, language settings

### 📊 **UI Components**
- **Sidebar** - Collapsible session history with quick access
- **Quick Prompts** - Pre-made prompt buttons for common questions
- **Message Status** - Loading indicators and error handling
- **Typing Indicators** - Visual feedback while AI is thinking
- **Copy Buttons** - One-click code and text copying
- **Auto-scroll** - Automatic scroll to latest message

### 🔧 **Technical Highlights**
- **Type-Safe** - Full TypeScript support with strict mode
- **Modern React** - React 18.3.1 with Hooks and functional components
- **Vite Build** - Lightning-fast development server and production builds
- **Tailwind CSS** - Utility-first styling with custom theme
- **React Router** - Multi-page navigation (Landing, Login, Profile, Main Chat, About)
- **UUID Generation** - Unique IDs for sessions and messages
- **Error Handling** - Graceful fallbacks and user-friendly error messages

## 🚀 **LOCAL DEVELOPMENT**

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation
```bash
git clone <your-repo-url>
cd Electromate
npm install
```

### Environment Setup
Create `.env` file with API keys:
```env
VITE_GEMINI_API_KEY=your_gemini_api_key
VITE_ELEVENLABS_API_KEY=your_elevenlabs_api_key
VITE_ELEVENLABS_VOICE_ID=pNInz6obpgDQGcFmaJgB
```

Get API keys:
- [Google Gemini API](https://ai.google.com/tutorials/setup_quickstart)
- [ElevenLabs API](https://elevenlabs.io/)

### Development
```bash
npm run dev          # Start dev server (http://localhost:5173)
npm run build        # Production build
npm run lint         # Check code quality
npm run preview      # Preview production build
```

## 🌐 **DEPLOYMENT ON VERCEL** ✅

### Step 1: Prepare Repository
```bash
git add .
git commit -m "Deploy to Vercel"
git push origin main
```

### Step 2: Connect to Vercel
1. Go to [vercel.com](https://vercel.com)
2. Click "New Project"
3. Connect your GitHub repository
4. Select the Electromate project

### Step 3: Configure Environment Variables
In Vercel Project Settings → Environment Variables:
```
VITE_GEMINI_API_KEY = your_api_key
VITE_ELEVENLABS_API_KEY = your_api_key
VITE_ELEVENLABS_VOICE_ID = pNInz6obpgDQGcFmaJgB
```

### Step 4: Deploy
- **Framework**: Automatically detected as Vite
- **Build Command**: `npm run build`
- **Output Directory**: `dist`

Click deploy! ✅

### Auto-Deployment
- Every push to `main` branch auto-deploys
- Preview deployments for pull requests
- Automatic rollback on build failure

---

## 📁 **PROJECT STRUCTURE**
```
Electromate/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── AnimatedBackground.tsx
│   │   ├── ChatMessage.tsx
│   │   ├── FileUpload.tsx
│   │   ├── VoiceAssistant.tsx
│   │   ├── PersonalitySelector.tsx
│   │   └── Navbar.tsx
│   ├── pages/              # Page components (routing)
│   │   ├── LandingPage.tsx
│   │   ├── WelcomePage.tsx
│   │   ├── LoginPage.tsx
│   │   ├── ProfileSetup.tsx
│   │   ├── MainChat.tsx
│   │   └── AboutPage.tsx
│   ├── hooks/              # Custom React hooks
│   │   ├── useChat.ts      # Chat logic
│   │   ├── useVoice.ts     # Voice control
│   │   └── useAuth.ts      # Authentication
│   ├── services/           # API and utility services
│   │   ├── gemini.ts       # Gemini API integration
│   │   ├── voiceService.ts # Speech Recognition & TTS
│   │   └── fileReader.ts   # File processing
│   ├── types/              # TypeScript interfaces
│   ├── utils/              # Utility functions
│   │   ├── formatResponse.ts
│   │   └── storage.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── public/
├── .env                    # API keys (git ignored)
├── .env.example           # Template for env variables
├── vercel.json           # Vercel configuration
├── vite.config.ts        # Vite build config
├── tsconfig.json         # TypeScript config
├── tailwind.config.js    # Tailwind CSS config
└── package.json
```

---

## 🔐 **Security Notes**
- ✅ API keys stored in `.env` (not committed)
- ✅ All data stored in localStorage (client-side only)
- ✅ No backend server required
- ⚠️ For production: Consider backend server for API key security
- ⚠️ Consider rate limiting for free tier APIs

## 📦 **Dependencies**
- **Frontend**: React 18, React Router, Framer Motion
- **3D Graphics**: Three.js, React Three Fiber, Drei
- **AI Integration**: Axios (for API calls)
- **File Processing**: PDF.js, Mammoth (DOCX)
- **Utilities**: UUID, React Markdown, Syntax Highlighter
- **Styling**: Tailwind CSS, PostCSS
- **Build**: Vite, TypeScript

## 🎨 **Design System**
- **Colors**: Cyan (#00D4FF), Purple (#6C63FF), Lime (#00FF88), Dark (#0A0A0F)
- **Fonts**: Orbitron (headings), Rajdhani (body), Exo 2 (fallback)
- **Theme**: Dark cyberpunk with neon accents
- **Animations**: 300-500ms transitions, smooth easing

## 🐛 **Known Limitations**
- localStorage ~10MB limit (considering session history compression)
- Web Speech API browser support varies
- ElevenLabs free tier has usage limits
- Gemini API has rate limits

## 📈 **Future Enhancements**
- [ ] Backend API for data persistence
- [ ] Database (MongoDB, PostgreSQL)
- [ ] Real OAuth2 authentication
- [ ] Conversation export (PDF/JSON)
- [ ] Team collaboration features
- [ ] Plugin system for custom tools
- [ ] Mobile app (React Native)

---

## 📝 **License**
MIT License

## 👨‍💻 **Support**
For issues or questions, please create an issue in the repository.

---

**Ready to Deploy! 🚀** Your Electromate AI is fully optimized for Vercel hosting.
