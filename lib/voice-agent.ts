import { toast } from "@/components/ui/use-toast";

export interface VoiceAgentConfig {
  participantName: string;
  scenario?: string;
  language?: string;
  onConnected?: () => void;
  onDisconnected?: () => void;
  onError?: (error: Error) => void;
}

export interface VoiceTokenResponse {
  token: string;
  wsUrl: string;
  roomName: string;
  participantName: string;
}

export async function getVoiceToken(
  participantName: string,
  scenario: string = "assistant",
  language: string = "english"
): Promise<VoiceTokenResponse> {
  try {
    const roomName = `persona-${language}-${scenario}-${Date.now()}`;
    const response = await fetch('/api/voice-token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        roomName,
        participantName,
        scenario,
        language,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to get voice token');
    }

    return await response.json();
  } catch (error) {
    console.error('Error getting voice token:', error);
    toast({
      title: "Connection Error",
      description: error instanceof Error ? error.message : "Failed to connect to voice agent",
      variant: "destructive",
    });
    throw error;
  }
}
