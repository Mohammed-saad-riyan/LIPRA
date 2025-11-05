'use client';

import React, { useState, useEffect } from 'react';
import { 
  LiveKitRoom, 
  VideoConference,
  RoomAudioRenderer,
  ControlBar,
  GridLayout,
  ParticipantTile,
  useParticipants,
  useTracks,
  useRoomContext,
  useLocalParticipant
} from '@livekit/components-react';
import '@livekit/components-styles';
import { Track, ConnectionState } from 'livekit-client';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Video, Mic, PhoneOff, Settings } from 'lucide-react';

interface VideoChatProps {
  personaName: string;
  personaRole: string;
  participantName: string;
  onClose: () => void;
}

export default function VideoChat({ 
  personaName, 
  personaRole, 
  participantName, 
  onClose 
}: VideoChatProps) {
  const [token, setToken] = useState('');
  const [wsUrl, setWsUrl] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Determine scenario based on persona role
  const getScenario = (role: string): string => {
    const roleLower = role.toLowerCase();
    if (roleLower.includes('support') || roleLower.includes('customer')) {
      return 'support';
    } else if (roleLower.includes('tech') || roleLower.includes('consultant')) {
      return 'technical';
    } else if (roleLower.includes('business') || roleLower.includes('analyst')) {
      return 'business';
    } else if (roleLower.includes('creative') || roleLower.includes('design')) {
      return 'creative';
    }
    return 'assistant';
  };

  const connectToAgent = async () => {
    setIsLoading(true);
    setError('');
    
    try {
      // Request token from your backend
      const response = await fetch('/api/voice-token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomName: `chat-${personaName.toLowerCase()}-${Date.now()}`,
          participantName: participantName,
          scenario: getScenario(personaRole),
          language: 'english'
        })
      });
      
      if (!response.ok) {
        throw new Error('Failed to get access token');
      }

      const { token, wsUrl } = await response.json();
      setToken(token);
      setWsUrl(wsUrl);
      setIsConnected(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to connect');
    } finally {
      setIsLoading(false);
    }
  };

  // Custom Video Conference Layout
  const CustomVideoConference = () => {
    const participants = useParticipants();
    const room = useRoomContext();
    
    return (
      <div className="relative w-full h-full bg-black">
        {/* Main video area with grid layout */}
        <div className="w-full h-full">
          <GridLayout tracks={useTracks([Track.Source.Camera])}>
            <ParticipantTile />
          </GridLayout>
        </div>
        
        {/* Participant info overlay */}
        <div className="absolute top-4 left-4 space-y-2">
          {participants.map((participant) => (
            <div 
              key={participant.identity} 
              className="bg-black/50 text-white px-3 py-1 rounded-lg text-sm"
            >
              {participant.identity === room?.localParticipant?.identity 
                ? 'You' 
                : participant.name || participant.identity
              }
            </div>
          ))}
        </div>

        {/* Custom control bar */}
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2">
          <ControlBar 
            variation="minimal"
            controls={{
              microphone: true,
              camera: true,
              leave: true,
            }}
          />
        </div>
      </div>
    );
  };

  // Loading state
  if (isLoading) {
    return (
      <Card className="flex flex-col items-center justify-center h-[600px] max-w-4xl mx-auto">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-t-transparent border-primary rounded-full animate-spin mx-auto"></div>
          <h3 className="text-xl font-semibold">Connecting to {personaName}...</h3>
          <p className="text-muted-foreground">Setting up your video chat session</p>
        </div>
      </Card>
    );
  }

  // Error state
  if (error) {
    return (
      <Card className="flex flex-col items-center justify-center h-[600px] max-w-4xl mx-auto">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center mx-auto">
            <PhoneOff className="w-8 h-8 text-destructive" />
          </div>
          <h3 className="text-xl font-semibold">Connection Failed</h3>
          <p className="text-destructive">{error}</p>
          <div className="flex gap-2">
            <Button onClick={connectToAgent} variant="outline">
              Try Again
            </Button>
            <Button onClick={onClose} variant="secondary">
              Back
            </Button>
          </div>
        </div>
      </Card>
    );
  }

  // Initial connection screen
  if (!isConnected) {
    return (
      <Card className="flex flex-col items-center justify-center h-[600px] max-w-4xl mx-auto">
        <div className="text-center space-y-6">
          <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
            <Video className="w-10 h-10 text-primary" />
          </div>
          
          <div className="space-y-2">
            <h2 className="text-2xl font-bold">Start Video Chat with {personaName}</h2>
            <p className="text-muted-foreground max-w-md mx-auto">
              Connect with {personaName}, your {personaRole.toLowerCase()}, for an interactive video conversation.
            </p>
          </div>

          <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <Mic className="w-4 h-4" />
            <span>Camera and microphone access required</span>
          </div>

          <div className="flex gap-3">
            <Button 
              onClick={connectToAgent}
              size="lg"
              className="bg-primary hover:bg-primary/90"
            >
              <Video className="w-5 h-5 mr-2" />
              🎥 Start Video Chat
            </Button>
            <Button onClick={onClose} variant="outline" size="lg">
              Cancel
            </Button>
          </div>
        </div>
      </Card>
    );
  }

  // Connected video chat interface
  return (
    <div className="w-full h-[600px] rounded-lg overflow-hidden bg-black">
      <LiveKitRoom
        token={token}
        serverUrl={wsUrl}
        connect={true}
        audio={true}
        video={true}
        style={{ height: '100%', width: '100%' }}
        options={{
          publishDefaults: {
            audioPreset: {
              maxBitrate: 128_000,
            },
            videoPreset: {
              width: 1280,
              height: 720,
              maxBitrate: 2_500_000,
            }
          },
          adaptiveStream: true,
          dynacast: true,
        }}
        onConnected={() => {
          console.log('🎬 Video chat connected - Tavus avatar should join soon!');
        }}
        onDisconnected={() => {
          console.log('Video chat disconnected');
          onClose();
        }}
        onError={(error) => {
          console.error('LiveKit error:', error);
          setError('Connection error occurred');
        }}
      >
        {/* This shows the Tavus avatar + video chat interface */}
        <CustomVideoConference />
        <RoomAudioRenderer />
        
        {/* Connection status indicator */}
        <div className="absolute top-4 right-4 bg-green-500/20 text-green-400 px-3 py-1 rounded-full text-sm">
          🟢 Live with {personaName}
        </div>
      </LiveKitRoom>
    </div>
  );
}