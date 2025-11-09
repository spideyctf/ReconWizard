# ReconWizard AI Chatbot - Setup Guide

## ✅ What's Been Created

### 1. Frontend Component
**File:** `frontend/src/components/ReconWizardChatbot.tsx`

**Features:**
- 🤖 Floating chatbot widget (bottom-right corner)
- 💬 Real-time chat interface with message history
- 🎨 Styled to match your neon green theme
- 📱 Responsive design with minimize/maximize
- ⚡ Loading states and error handling
- 🕐 Timestamps on all messages
- 👤 User/Bot avatars with icons

**Styling:**
- Black background with neon green accents
- Smooth animations and transitions
- Custom scrollbar styling
- Matrix-style aesthetic

### 2. Backend API Endpoint
**File:** `backend/server.js`

**Endpoint:** `POST http://localhost:4000/api/chat`

**Request Format:**
```json
{
  "message": "What is OSINT?"
}
```

**Response Format:**
```json
{
  "status": "success",
  "data": {
    "response": "OSINT involves gathering information...",
    "model": "ReconWizard-Assistant-v1",
    "query": "What is OSINT?"
  },
  "timestamp": "2025-11-09T10:30:00.000Z"
}
```

### 3. Integration
- ✅ Chatbot added to NewHero page
- ✅ Appears on all pages that use NewHero
- ✅ Fixed position (bottom-right corner)
- ✅ Can be minimized to a floating button

## 🚀 Current Status

### ✅ Working Now (Rule-Based)
The chatbot currently uses a **rule-based response system** with knowledge about:

1. **OSINT Tools:**
   - Subdomain discovery (crt.sh)
   - Shodan IP scanning
   - VirusTotal domain reputation
   - HaveIBeenPwned breach checking

2. **Security Scanning:**
   - OWASP ZAP vulnerability scanning
   - Mobile app security testing
   - Report generation

3. **Best Practices:**
   - Security guidelines
   - Configuration help
   - Getting started tutorials

### 🔧 What You Need to Do

#### Option 1: Use Current Rule-Based System (No Setup Required)
The chatbot is **already functional** with intelligent rule-based responses. It can answer questions about:
- OSINT concepts and tools
- How to use ReconWizard features
- Security best practices
- API key configuration
- Getting started guides

**To use it right now:**
1. Start your backend: `cd backend && npm start`
2. Start your frontend: `cd frontend && npm start`
3. Open the app - chatbot appears in bottom-right
4. Ask questions like:
   - "What is OSINT?"
   - "How do I use Shodan?"
   - "Tell me about vulnerability scanning"
   - "How do I get started?"

#### Option 2: Integrate Real AI (Recommended for Production)
For more intelligent, context-aware responses, integrate an AI service.

---

## 🤖 AI Integration Options

### Option A: OpenAI GPT (Most Popular)

#### 1. Install OpenAI SDK
```bash
cd backend
npm install openai
```

#### 2. Add API Key to `.env`
```env
OPENAI_API_KEY=sk-your-api-key-here
```

#### 3. Update Backend Code

Replace the `generateReconWizardResponse` function in `backend/server.js`:

```javascript
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

async function generateReconWizardResponse(message) {
  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4-turbo-preview", // or "gpt-3.5-turbo" for cheaper option
      messages: [
        {
          role: "system",
          content: `You are ReconWizard AI Assistant, an expert in:
          - OSINT reconnaissance (crt.sh, Shodan, VirusTotal, HaveIBeenPwned)
          - Vulnerability scanning (OWASP ZAP)
          - Mobile app security testing
          - Security best practices
          
          Provide helpful, accurate, and concise responses. Use emojis appropriately.
          Focus on practical advice for penetration testing and security assessment.`
        },
        {
          role: "user",
          content: message
        }
      ],
      temperature: 0.7,
      max_tokens: 500
    });

    return completion.choices[0].message.content;
  } catch (error) {
    console.error('OpenAI API error:', error);
    // Fallback to rule-based if API fails
    return generateRuleBasedResponse(message);
  }
}
```

**Cost:** ~$0.01 per 1K tokens (GPT-3.5) or ~$0.10 per 1K tokens (GPT-4)

---

### Option B: Anthropic Claude

#### 1. Install Anthropic SDK
```bash
cd backend
npm install @anthropic-ai/sdk
```

#### 2. Add API Key to `.env`
```env
ANTHROPIC_API_KEY=sk-ant-your-api-key-here
```

#### 3. Update Backend Code

```javascript
import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY
});

async function generateReconWizardResponse(message) {
  try {
    const response = await anthropic.messages.create({
      model: 'claude-3-sonnet-20240229',
      max_tokens: 500,
      system: `You are ReconWizard AI Assistant, specializing in OSINT reconnaissance, 
      vulnerability scanning, and security testing. Provide practical, actionable advice.`,
      messages: [
        {
          role: 'user',
          content: message
        }
      ]
    });

    return response.content[0].text;
  } catch (error) {
    console.error('Anthropic API error:', error);
    return generateRuleBasedResponse(message);
  }
}
```

---

### Option C: Local LLM (Free, Privacy-Friendly)

#### Using Ollama (Recommended for Local)

#### 1. Install Ollama
Download from: https://ollama.ai/download

#### 2. Pull a Model
```bash
ollama pull llama2
# or
ollama pull mistral
```

#### 3. Install Ollama Library
```bash
cd backend
npm install ollama
```

#### 4. Update Backend Code

```javascript
import { Ollama } from 'ollama';

const ollama = new Ollama({ host: 'http://localhost:11434' });

async function generateReconWizardResponse(message) {
  try {
    const response = await ollama.chat({
      model: 'llama2', // or 'mistral'
      messages: [
        {
          role: 'system',
          content: 'You are ReconWizard AI, an OSINT and security testing expert.'
        },
        {
          role: 'user',
          content: message
        }
      ],
      stream: false
    });

    return response.message.content;
  } catch (error) {
    console.error('Ollama error:', error);
    return generateRuleBasedResponse(message);
  }
}
```

**Pros:** Free, runs locally, no API costs
**Cons:** Requires decent hardware (8GB+ RAM)

---

### Option D: Google Gemini (Free Tier Available)

#### 1. Install Google AI SDK
```bash
cd backend
npm install @google/generative-ai
```

#### 2. Add API Key to `.env`
```env
GOOGLE_AI_API_KEY=your-api-key-here
```

#### 3. Update Backend Code

```javascript
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_AI_API_KEY);

async function generateReconWizardResponse(message) {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
    
    const prompt = `You are ReconWizard AI Assistant, an expert in OSINT and security testing.
    
    User question: ${message}
    
    Provide a helpful, concise response about security testing, OSINT, or related topics.`;
    
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error('Gemini API error:', error);
    return generateRuleBasedResponse(message);
  }
}
```

**Pros:** Free tier with generous limits
**Cons:** Slightly less capable than GPT-4/Claude

---

## 📝 Recommendation

### For Development/Testing:
✅ **Use the current rule-based system** - It's already working and covers common questions!

### For Production:
1. **Start with Google Gemini** (free tier, good quality)
2. **Upgrade to OpenAI GPT-3.5** if you need better responses
3. **Use GPT-4** for maximum quality (higher cost)
4. **Consider Ollama** if you want 100% local/private

---

## 🎨 Customization

### Change Chatbot Position
In `ReconWizardChatbot.tsx`, modify:
```tsx
<div className="fixed bottom-6 right-6 z-50">
```

Change to bottom-left:
```tsx
<div className="fixed bottom-6 left-6 z-50">
```

### Change Colors
Update the primary color classes:
- `bg-primary` → Background color
- `text-primary` → Text color
- `border-primary/20` → Border color

### Change Initial Message
In `ReconWizardChatbot.tsx`, modify the initial message:
```tsx
const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
  {
    id: 0,
    text: "Your custom welcome message here!",
    isUser: false,
    timestamp: new Date().toLocaleTimeString(),
  },
]);
```

### Add to Other Pages
Import and add to any component:
```tsx
import ReconWizardChatbot from './ReconWizardChatbot';

// In your component JSX:
<ReconWizardChatbot />
```

---

## 🐛 Troubleshooting

### Chatbot Not Appearing
1. Check if frontend compiled without errors
2. Verify import in NewHero.tsx
3. Check browser console for errors

### "Network Error" in Chat
1. Ensure backend is running on port 4000
2. Check CORS settings in backend
3. Verify API endpoint URL in chatbot component

### Slow Responses
1. If using AI API, check internet connection
2. Consider using GPT-3.5 instead of GPT-4
3. Reduce max_tokens parameter

### API Key Errors
1. Verify .env file exists in backend folder
2. Check API key format (no extra spaces)
3. Restart backend after adding keys

---

## 📊 Testing

### Test Current Rule-Based System
Try these questions:
1. "What is OSINT?"
2. "How do I use Shodan?"
3. "Tell me about ZAP scanning"
4. "What are security best practices?"
5. "How do I get started?"

### Test After AI Integration
1. Ask complex questions
2. Request explanations
3. Ask for code examples
4. Test context retention across messages

---

## 🚀 Next Steps

1. **Test the current chatbot** (already working!)
2. **Choose an AI service** (if you want smarter responses)
3. **Get API key** from chosen service
4. **Install SDK** and update backend code
5. **Test and refine** responses
6. **Add conversation memory** (optional)
7. **Implement rate limiting** (for production)

---

## 💰 Cost Comparison

| Service | Free Tier | Paid Cost | Quality |
|---------|-----------|-----------|---------|
| Rule-Based | ✅ Free | Free | Good for FAQs |
| Gemini | ✅ Generous | $0.001/1K tokens | Good |
| GPT-3.5 | ❌ No | $0.001/1K tokens | Very Good |
| GPT-4 | ❌ No | $0.03/1K tokens | Excellent |
| Claude | ✅ Limited | $0.008/1K tokens | Excellent |
| Ollama | ✅ Free | Free (local) | Good-Very Good |

---

## 📚 Additional Resources

- **OpenAI Docs:** https://platform.openai.com/docs
- **Anthropic Docs:** https://docs.anthropic.com
- **Google Gemini:** https://ai.google.dev/docs
- **Ollama:** https://ollama.ai/

---

## ✅ Summary

**What's Working Now:**
- ✅ Chatbot UI (neon green theme)
- ✅ Chat functionality
- ✅ Rule-based responses
- ✅ Error handling
- ✅ Loading states
- ✅ Minimize/maximize
- ✅ Message history
- ✅ Timestamps

**What You Can Add (Optional):**
- 🤖 AI integration (OpenAI, Claude, Gemini, Ollama)
- 💾 Conversation history persistence
- 📊 Analytics tracking
- 🔒 Rate limiting
- 🌐 Multi-language support

The chatbot is **fully functional right now** with intelligent rule-based responses. AI integration is optional for more advanced capabilities!
