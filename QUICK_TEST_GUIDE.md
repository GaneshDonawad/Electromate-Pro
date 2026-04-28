# 🚀 QUICK START & TESTING GUIDE

## 📱 ACCESS YOUR APP

### On Your Computer
```
http://localhost:5175/
```

### From Another Device (Same WiFi)
```
http://10.163.52.35:5175/
```

---

## 🧪 QUICK TEST CHECKLIST

### ✅ Test 1: Voice-to-Text (REAL-TIME)
**What to do:**
1. Click the 🎙️ **microphone button** (bottom-left)
2. Speak clearly: "Connect LED to Arduino"
3. Watch text appear in input field **WHILE YOU SPEAK** ✨
4. Input field auto-fills in real-time
5. Click Send or wait for auto-send

**Expected:**
- ✅ Text appears as you speak (not after)
- ✅ No error messages
- ✅ Listening indicator shows (pulsing red dot)
- ✅ Waveform animation shows audio capture

**If not working:**
- Use Chrome, Edge, or Safari (Firefox has limited support)
- Allow microphone permission when prompted
- Check browser console for errors

---

### ✅ Test 2: FAST Responses (GROQ - 2-5 seconds)
**What to do:**
1. Type: "Explain Arduino" 
2. Click Send
3. Watch response time
4. Open Browser Console (F12)
5. Look for console message

**Expected:**
- ✅ Response arrives in **2-5 seconds** ⚡
- ✅ Console shows: "⚡ Using Groq for faster response..."
- ✅ Response is accurate and helpful
- ✅ Much faster than 30+ seconds before!

**If slow:**
- Check internet connection
- Check if VITE_GROQ_API_KEY is set
- Fallback to Gemini (will be slower ~15 sec)

---

### ✅ Test 3: Chat Memory (FULL CONVERSATION)
**What to do:**
1. Send: "My name is John and I like electronics"
2. Send: "Show me Arduino projects"
3. Send: "Remember what I said?" 
4. Send: "What did I mention earlier?"

**Expected:**
- ✅ AI remembers ALL previous messages
- ✅ Responds correctly about "John" and "electronics"
- ✅ References entire conversation
- ✅ Not just last 8 messages

**Test with long conversation:**
- Have 10+ back-and-forth messages
- Ask about message #1
- AI recalls it correctly ✅

---

### ✅ Test 4: File Memory (UPLOADED FILES PERSIST)
**What to do:**
1. Click 📎 **Attach Files** button
2. Upload a PDF or image
3. Ask: "What's in this file?" → Gets response
4. Send another message WITHOUT uploading
5. Ask: "Can you reference the file again?"

**Expected:**
- ✅ AI remembers the uploaded file
- ✅ Can reference it in follow-up messages
- ✅ File stays in session until chat ends
- ✅ No need to re-upload

**Test persistence:**
- Upload file
- Send 5+ messages
- Ask about file details in message #5
- Should still work ✅

---

### ✅ Test 5: Auto-Generated Images (COMPONENT CIRCUITS)
**What to do:**
1. Send: "How do I connect LED to Arduino?"
2. OR Send: "Show component connections for sensor"
3. OR Send: "Wire Arduino with resistor and LED"

**Expected:**
- ✅ Circuit diagram generates automatically 🎨
- ✅ Shows component diagram
- ✅ Shows wiring connections
- ✅ Includes pin information
- ✅ No need to ask "generate image"

**Keywords that trigger:**
- "connection", "connect", "wire", "pin", "circuit"
- + "component", "LED", "resistor", "Arduino", "ESP", "sensor"

**Examples that work:**
- ✅ "Connect LED to Arduino" → Auto-image
- ✅ "Show sensor wiring" → Auto-image  
- ✅ "Component pin diagram" → Auto-image
- ❌ "Show me a cat" → No image (unrelated)

---

### ✅ Test 6: Multi-Language Support
**What to do:**
1. Send in Hindi: "नमस्ते, एलईडी को कैसे कनेक्ट करें?"
   *(Translation: Hello, how to connect LED?)*
2. OR Send in Spanish: "¿Cómo conecto un LED?"
3. Wait for response

**Expected:**
- ✅ AI responds in SAME language
- ✅ Language indicator shows (e.g., "hi-IN", "es-ES")
- ✅ TTS (text-to-speech) reads in that language
- ✅ Auto-switches from English to user's language

**Multi-language tests:**
- Hindi → Responds in Hindi ✅
- Spanish → Responds in Spanish ✅
- English → Responds in English (default) ✅
- Switch languages → Follows user language ✅

---

### ✅ Test 7: Both Voice Systems
**Simple Voice (🎙️ - Bottom-Left):**
- Click button
- Speak
- Text fills input field
- No full-screen modal
- Good for quick input

**Advanced Voice (📡 - Top-Right Header):**
- Click button  
- Full-screen Jarvis mode appears
- Speak for conversation
- Press Escape to close
- Good for hands-free chat

---

## 🎯 COMPLETE TEST SCENARIO

**Time: ~5 minutes**

1. **Setup** (30 sec)
   - Open app on two devices (laptop + phone or two browsers)
   - Both should show same content

2. **Voice Test** (1 min)
   - Use 🎙️ to ask: "What is Arduino?"
   - See text appear live ✨
   - Response appears in 2-5 sec ⚡

3. **File Test** (1 min)
   - Upload a PDF about circuits
   - Ask: "Summarize this"
   - Send another question
   - Ask: "Can you reference it again?" ✅

4. **Memory Test** (1 min)
   - Send 5 messages
   - Ask about message 1
   - AI remembers ✅

5. **Image Test** (1 min)
   - Ask: "Connect sensor to Arduino"
   - Circuit diagram generates 🎨
   - Includes pins and connections ✅

---

## 📊 SUCCESS METRICS

If all these show GREEN ✅, you're done:

```
[✅] Voice input fills real-time
[✅] Response time 2-5 seconds (Groq)
[✅] Full chat history remembered
[✅] Uploaded files referenced later
[✅] Auto-generates circuit images
[✅] Switches language correctly
[✅] No console errors
[✅] Works on network + localhost
```

---

## 🔧 TROUBLESHOOTING

### Voice Not Working
```
Problem: Microphone button doesn't record
Solution:
  1. Check browser (use Chrome/Edge/Safari)
  2. Allow microphone permission
  3. Check console (F12) for errors
  4. Restart browser
  5. Check internet connection
```

### Slow Responses (>10 seconds)
```
Problem: Taking 30+ seconds for responses
Solution:
  1. Check VITE_GROQ_API_KEY in .env
  2. Check internet connection
  3. Look at console: Should show "⚡ Using Groq"
  4. If using Gemini, it's slower (expected)
```

### Files Not Remembered
```
Problem: Uploaded files disappear
Solution:
  1. Check chat is still active (not new chat)
  2. Upload file BEFORE asking about it
  3. Check browser console for errors
  4. Files persist until chat is ended
```

### No Image Generation
```
Problem: Asked "connect component" but no diagram
Solution:
  1. Use keywords: "connect", "wire", "circuit" + "component", "LED", "Arduino"
  2. Check VITE_INFIP_API_KEY in .env
  3. Falls back to Mermaid text diagram if Infip fails
  4. Check console for image generation logs
```

---

## 📝 CONSOLE LOGS TO LOOK FOR

Open Browser Console (F12) and look for:

```javascript
// Voice
✅ "✅ Voice service initialized successfully"
✅ "🎤 Microphone started"
✅ "🌐 Language set to: en-US"

// API
✅ "⚡ Using Groq for faster response..."
✅ "📱 Using Gemini..." (if Groq fails)

// Session
✅ Message logged with timestamp
✅ File attached logged

// Errors (if any)
❌ "Speech recognition error"
❌ "Network error"
❌ "API key not configured"
```

---

## 🚀 YOU'RE READY!

All features are now:
- ✅ **Fast** - Groq for 2-5 sec responses
- ✅ **Smart** - Remembers full conversation + files
- ✅ **Smooth** - Real-time voice input
- ✅ **Visual** - Auto-generates circuit diagrams
- ✅ **Universal** - Works in any language

**Test each feature and enjoy!** 🎉

Need help? Check the error messages - they're now much more detailed! 💡
