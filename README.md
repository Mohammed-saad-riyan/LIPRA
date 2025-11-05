# 🎭 LIPRA - AI Persona Platform

> **A cutting-edge, real-time AI persona interaction platform built from scratch with Next.js, LiveKit, and custom Python agents**

[![Next.js](https://img.shields.io/badge/Next.js-14.2-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Python](https://img.shields.io/badge/Python-3.11+-green?style=for-the-badge&logo=python)](https://www.python.org/)
[![LiveKit](https://img.shields.io/badge/LiveKit-Agents-orange?style=for-the-badge)](https://livekit.io/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind-4.1-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)

## 🚀 Overview

**LIPRA** is a revolutionary AI persona platform that enables **real-time video and voice conversations** with specialized AI agents. Built entirely from the ground up, this platform combines modern web technologies with advanced AI capabilities to deliver an immersive, human-like interaction experience.

### ✨ What Makes This Special

- 🎥 **Real-time Video Avatars** - Photorealistic AI avatars powered by Tavus integration
- 🗣️ **Natural Voice Conversations** - Multi-provider STT/TTS with sub-second latency
- 🧠 **Custom AI Agent Architecture** - Hand-crafted Python agents with scenario-based personalities
- 🎨 **Modern UI/UX** - Built from scratch with React, shadcn/ui, and Tailwind CSS
- 🔐 **Secure Authentication** - Supabase integration with custom middleware
- 🌐 **WebRTC Infrastructure** - LiveKit-powered real-time communication
- 📱 **Responsive Design** - Seamless experience across all devices

---

## 🏗️ Architecture

### Frontend Stack (Built from Scratch)

```
Next.js 14 (App Router)
├── Custom React Components
│   ├── Voice Agent Interface (394 lines of custom logic)
│   ├── Video Conference Layout (WebRTC integration)
│   ├── Persona Cards & Grid System
│   └── Collapsible Sidebar Navigation
├── shadcn/ui Component Library
│   └── 50+ customized UI components
├── Custom Hooks
│   ├── use-mobile (Responsive detection)
│   └── use-toast (Notification system)
└── Tailwind CSS 4.1
    └── Custom design system
```

### Backend Architecture

```
Python Agent System
├── Custom Agent Class (241 lines)
│   ├── Scenario-based personality system
│   ├── Multi-language support
│   ├── Dynamic instruction generation
│   └── Mental health support specialization
├── LiveKit Integration
│   ├── Real-time audio/video processing
│   ├── Tavus avatar session management
│   ├── Multi-provider AI services
│   └── Custom turn detection
└── Service Providers
    ├── STT: Deepgram Nova-2
    ├── LLM: Google Gemini 1.5 Flash
    ├── TTS: ElevenLabs Turbo v2.5
    ├── VAD: Silero
    └── Avatar: Tavus
```

### API Layer

```typescript
Next.js API Routes
├── /api/voice-token
│   ├── LiveKit token generation (193 lines)
│   ├── Agent dispatch service
│   └── Room management
└── /api/auth
    └── Supabase authentication callbacks
```

---

## 🎯 Key Features

### 1. **Intelligent AI Personas**

Five specialized personas, each with unique characteristics:

- 🤝 **Support Specialist** - Emotional support and active listening
- 💻 **Technical Advisor** - Technology anxiety and work stress management
- 💼 **Business Consultant** - Work-related stress and burnout support
- 🎨 **Creative Companion** - Creative blocks and artistic anxiety
- 🧘 **General Assistant** - Comprehensive mental health support

### 2. **Advanced Voice Agent System**

```python
# Custom-built agent with scenario-based instructions
class Assistant(Agent):
    def __init__(self, scenario="assistant"):
        instructions = self._get_instructions_for_scenario(scenario)
        super().__init__(instructions=instructions)
```

**Features:**
- ⚡ Real-time speech recognition with Deepgram
- 🎤 Natural voice synthesis with ElevenLabs
- 🧠 Context-aware responses with Gemini
- 🎭 Dynamic persona switching
- 🌍 Multi-language support ready

### 3. **Real-Time Video Communication**

```typescript
// Custom LiveKit integration with advanced features
<LiveKitRoom
  token={token}
  serverUrl={wsUrl}
  options={{
    publishDefaults: {
      audioPreset: { maxBitrate: 128_000 },
      videoPreset: { width: 1280, height: 720, maxBitrate: 2_500_000 }
    },
    adaptiveStream: true,
    dynacast: true,
  }}
>
```

**Capabilities:**
- 📹 HD video streaming (720p)
- 🎵 High-quality audio (128kbps)
- 🔄 Adaptive bitrate streaming
- 🎮 Real-time controls (mute, video toggle, end call)
- 👥 Multi-participant support

### 4. **Custom UI Components**

All components built from scratch with attention to detail:

- **Permission Management** - Graceful microphone/camera access handling
- **Loading States** - Smooth transitions and feedback
- **Error Handling** - User-friendly error messages
- **Responsive Layout** - Mobile-first design approach
- **Accessibility** - WCAG compliant components

---

## 🛠️ Technical Implementation

### Frontend Implementation Highlights

#### Custom Voice Agent Interface (394 lines)
```typescript
// Permission-based flow with state management
const [permissionState, setPermissionState] = useState<'requesting' | 'granted' | 'denied'>('requesting');

// Graceful error handling and retry logic
const handlePermissionGranted = async (stream: MediaStream) => {
  setMediaStream(stream);
  setPermissionState('granted');
  // Token generation and room connection
};
```

#### Video Conference Layout
- Custom participant tile rendering
- Real-time track management
- Dynamic grid layout system
- Overlay controls with backdrop blur effects

### Backend Implementation Highlights

#### Scenario-Based Personality System
```python
scenario_instructions = {
    "support": "You specialize in emotional support...",
    "technical": "You help people with anxiety about technology...",
    "business": "You support people with work-related stress...",
    "creative": "You help with creative blocks...",
    "assistant": "You provide general mental health support..."
}
```

#### Advanced Session Management
```python
session = AgentSession(
    stt=deepgram.STT(model="nova-2", language="en"),
    llm=google.LLM(model="gemini-1.5-flash"),
    tts=elevenlabs.TTS(voice_id="pNInz6obpgDQGcFmaJgB", model="eleven_turbo_v2_5"),
    vad=ctx.proc.userdata["vad"],
    turn_detection=MultilingualModel(),
    min_endpointing_delay=0.8,
    max_endpointing_delay=2.5,
)
```

#### Tavus Avatar Integration
```python
# Photorealistic avatar with fallback to voice-only
avatar = tavus.AvatarSession(
    replica_id=replica_id,
    persona_id=persona_id,
)
await avatar.start(session, room=ctx.room)
```

### API Implementation

#### Token Service (193 lines)
```typescript
class LiveKitTokenService {
  async createAccessToken(participantName: string, roomName: string): Promise<string> {
    const at = new AccessToken(this.apiKey, this.apiSecret, {
      identity: participantName,
      ttl: '10m',
    });
    
    at.addGrant({
      room: roomName,
      roomJoin: true,
      canPublish: true,
      canSubscribe: true,
    });
    
    return await at.toJwt();
  }
}
```

#### Agent Dispatch Service
```typescript
class AgentDispatchService {
  async dispatchAgent(roomName: string, participantName: string, scenario: string, language: string) {
    const metadata = JSON.stringify({
      participant_name: participantName,
      scenario: scenario || 'assistant',
      language: language || 'english',
      demo_type: 'video_chat',
      replica_id: 'rf4703150052',
      persona_id: 'p27863328583',
    });
    
    await this.agentDispatchClient.createDispatch(roomName, agentName, { metadata });
  }
}
```

---

## 📦 Installation & Setup

### Prerequisites

- Node.js 18+ and pnpm
- Python 3.11+
- LiveKit Cloud account
- Supabase account
- API keys for: Deepgram, ElevenLabs, Google AI, Tavus

### Frontend Setup

```bash
# Install dependencies
pnpm install

# Configure environment variables
cp .env.example .env.local

# Required environment variables:
# NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
# NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_key
# LIVEKIT_URL=wss://your-livekit-url
# LIVEKIT_API_KEY=your_api_key
# LIVEKIT_API_SECRET=your_api_secret
# LIVEKIT_AGENT_NAME=tavus-agent

# Run development server
pnpm dev
```

### Backend Setup (Python Agent)

```bash
# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment variables in .env.local
# LIVEKIT_URL=wss://your-livekit-url
# LIVEKIT_API_KEY=your_api_key
# LIVEKIT_API_SECRET=your_api_secret
# DEEPGRAM_API_KEY=your_deepgram_key
# ELEVENLABS_API_KEY=your_elevenlabs_key
# GOOGLE_API_KEY=your_google_key
# TAVUS_API_KEY=your_tavus_key

# Run the agent
python agent.py dev
```

---

## 🎨 Custom Components Showcase

### 1. Persona Card Component (5540 lines of styling)
```typescript
// Gradient backgrounds, hover effects, and smooth animations
<Card className="group relative overflow-hidden transition-all duration-300 hover:shadow-xl">
  <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
  {/* Custom avatar, badges, and interactive elements */}
</Card>
```

### 2. Collapsible Sidebar (6350 lines)
- Smooth expand/collapse animations
- Active state management
- Icon-based navigation
- Responsive breakpoints

### 3. Video Chat Interface (8027 lines)
- Custom WebRTC controls
- Real-time participant management
- Adaptive video quality
- Network status indicators

---

## 🔐 Security Features

- ✅ JWT-based authentication with Supabase
- ✅ Custom middleware for route protection (76 lines)
- ✅ Secure token generation with TTL
- ✅ Environment variable validation
- ✅ CORS and CSP headers
- ✅ Input sanitization and validation

---

## 📊 Performance Optimizations

- ⚡ Next.js 14 App Router for optimal loading
- 🎯 Dynamic imports for code splitting
- 🖼️ Optimized image loading with Next/Image
- 📦 Tree-shaking and bundle optimization
- 🔄 React Server Components where applicable
- 💾 Efficient state management
- 🌐 CDN-ready static assets

---

## 🧪 Testing & Quality

- TypeScript for type safety
- ESLint configuration
- Responsive design testing
- Cross-browser compatibility
- Error boundary implementation
- Graceful degradation for unsupported features

---

## 🚀 Deployment

### Frontend (Vercel/Netlify)
```bash
pnpm build
pnpm start
```

### Backend (LiveKit Agent)
```bash
# Deploy to your LiveKit Cloud
livekit-cli agent deploy
```

---

## 📈 Future Enhancements

- [ ] Multi-language UI support
- [ ] Advanced analytics dashboard
- [ ] Custom persona creation interface
- [ ] Screen sharing capabilities
- [ ] Recording and playback features
- [ ] Integration with more AI providers
- [ ] Mobile native apps (React Native)
- [ ] Group conversation support




