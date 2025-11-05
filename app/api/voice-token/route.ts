import { NextRequest, NextResponse } from 'next/server';
import { AccessToken } from 'livekit-server-sdk';

interface VoiceTokenRequest {
  roomName: string;
  participantName: string;
  scenario?: string;
  language?: string;
}

interface VoiceTokenResponse {
  token: string;
  wsUrl: string;
  roomName: string;
  participantName: string;
}

class LiveKitTokenService {
  private apiKey: string;
  private apiSecret: string;
  private wsUrl: string;
  private isConfigured: boolean;

  constructor() {
    this.apiKey = process.env.LIVEKIT_API_KEY || '';
    this.apiSecret = process.env.LIVEKIT_API_SECRET || '';
    this.wsUrl = process.env.LIVEKIT_URL || '';
    this.isConfigured = !!(this.apiKey && this.apiSecret && this.wsUrl);
    
    console.log('LiveKit configuration status:', {
      apiKey: !!this.apiKey,
      apiSecret: !!this.apiSecret,
      wsUrl: !!this.wsUrl,
      isConfigured: this.isConfigured
    });
  }

  isServiceConfigured(): boolean {
    return this.isConfigured;
  }

  async createAccessToken(participantName: string, roomName: string): Promise<string> {
    if (!this.isConfigured) {
      throw new Error('LiveKit credentials not configured');
    }

    console.log('Creating LiveKit access token', { participantName, roomName });
    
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

    const token = await at.toJwt();
    console.log('LiveKit access token created successfully');
    
    return token;
  }

  getWebSocketUrl(): string {
    return this.wsUrl;
  }
}

class AgentDispatchService {
  private agentDispatchClient: any = null;
  private isConfigured: boolean;

  constructor() {
    const livekitUrl = process.env.LIVEKIT_URL;
    const livekitApiKey = process.env.LIVEKIT_API_KEY;
    const livekitApiSecret = process.env.LIVEKIT_API_SECRET;

    this.isConfigured = !!(livekitUrl && livekitApiKey && livekitApiSecret);
  }

  async dispatchAgent(roomName: string, participantName: string, scenario: string, language: string): Promise<void> {
    if (!this.isConfigured) {
      console.warn('LiveKit not configured, skipping agent dispatch');
      return;
    }

    try {
      console.log('Starting agent dispatch', { roomName, participantName, scenario });
      
      const { AgentDispatchClient } = await import('livekit-server-sdk');
      
      this.agentDispatchClient = new AgentDispatchClient(
        process.env.LIVEKIT_URL!.replace('wss://', 'https://'),
        process.env.LIVEKIT_API_KEY!,
        process.env.LIVEKIT_API_SECRET!
      );

      const metadata = JSON.stringify({
        participant_name: participantName,
        scenario: scenario || 'assistant',
        language: language || 'english',
        demo_type: 'video_chat',
        replica_id: 'rf4703150052',
        persona_id: 'p27863328583',
        timestamp: new Date().toISOString(),
      });

      console.log('Dispatching agent', {
        roomName,
        agentName: process.env.LIVEKIT_AGENT_NAME || 'tavus-agent',
        metadata
      });

      const dispatch = await this.agentDispatchClient.createDispatch(
        roomName,
        process.env.LIVEKIT_AGENT_NAME || 'tavus-agent',
        { metadata }
      );
      
      console.log('Agent dispatch created successfully', {
        dispatchId: dispatch.id,
        roomName: dispatch.room,
        agentName: dispatch.agentName
      });
      
    } catch (error) {
      console.error('Failed to dispatch agent:', error);
      console.warn('Failed to dispatch agent, continuing without agent');
    }
  }
}

export async function POST(request: NextRequest): Promise<NextResponse<VoiceTokenResponse | { error: string }>> {
  const startTime = Date.now();
  const requestId = `voice_token_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

  console.log(`[${requestId}] POST /api/voice-token - Request started`);

  try {
    const body: VoiceTokenRequest = await request.json();
    const { roomName, participantName, scenario = 'assistant', language = 'english' } = body;

    console.log(`[${requestId}] Voice token request received`, { roomName, participantName, scenario, language });

    if (!roomName || !participantName) {
      console.warn(`[${requestId}] Missing required fields`, { roomName: !!roomName, participantName: !!participantName });
      return NextResponse.json(
        { error: 'Room name and participant name are required' },
        { status: 400 }
      );
    }

    const tokenService = new LiveKitTokenService();
    const dispatchService = new AgentDispatchService();

    if (!tokenService.isServiceConfigured()) {
      console.error(`[${requestId}] LiveKit credentials not configured`);
      return NextResponse.json(
        { error: 'LiveKit credentials not configured' },
        { status: 500 }
      );
    }

    console.log(`[${requestId}] LiveKit credentials validated`);

    const token = await tokenService.createAccessToken(participantName, roomName);
    const wsUrl = tokenService.getWebSocketUrl();

    // Dispatch the agent with the real credentials
    await dispatchService.dispatchAgent(roomName, participantName, scenario, language);

    const response: VoiceTokenResponse = {
      token,
      wsUrl,
      roomName,
      participantName,
    };

    console.log(`[${requestId}] Voice token response prepared`, { duration: Date.now() - startTime });

    return NextResponse.json(response);
  } catch (error) {
    console.error(`[${requestId}] Error generating LiveKit token:`, error);
    
    return NextResponse.json(
      { error: 'Failed to generate access token' },
      { status: 500 }
    );
  }
}