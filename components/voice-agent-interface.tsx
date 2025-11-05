'use client';

import React, { useEffect, useState } from 'react';
import { 
  LiveKitRoom, 
  VideoTrack,
  AudioTrack, 
  useParticipants, 
  useTracks, 
  useRoomContext,
  useLocalParticipant,
  ParticipantTile,
  RoomAudioRenderer,
  ControlBar,
  GridLayout,
  ParticipantTileProps
} from '@livekit/components-react';
import { Track, ConnectionState, Participant } from 'livekit-client';
import { Mic, MicOff, PhoneOff, Video, VideoOff, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { getVoiceToken } from '@/lib/voice-agent';
import { useIsMobile } from '@/hooks/use-mobile';
import { toast } from '@/components/ui/use-toast';

interface VoiceAgentInterfaceProps {
  onClose: () => void;
  participantName: string;
  personaName: string;
  scenario?: string;
  language?: string;
}

// Permission Request Component
const PermissionRequest = ({ onPermissionGranted, onPermissionDenied }: { 
  onPermissionGranted: (stream: MediaStream) => void;
  onPermissionDenied: () => void;
}) => {
  const [isRequesting, setIsRequesting] = useState(false);

  const requestPermission = async () => {
    setIsRequesting(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true });
      console.log('Microphone and camera permission granted');
      onPermissionGranted(stream);
    } catch (error) {
      console.error('Permission denied:', error);
      onPermissionDenied();
    } finally {
      setIsRequesting(false);
    }
  };

  return (
    <Card className="bg-card p-6 max-w-md mx-auto">
      <div className="text-center space-y-6">
        <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
          <Mic className="w-8 h-8 text-primary" />
        </div>
        
        <div className="space-y-2">
          <h3 className="text-xl font-semibold">Microphone & Camera Access</h3>
          <p className="text-muted-foreground">
            To start your conversation with {personaName}, we need access to your microphone and camera.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button
            onClick={requestPermission}
            disabled={isRequesting}
            className="flex items-center justify-center gap-2"
          >
            {isRequesting ? (
              <>
                <div className="h-4 w-4 border-2 border-t-transparent border-white rounded-full animate-spin"></div>
                <span>Requesting...</span>
              </>
            ) : (
              <>
                <Mic className="w-4 h-4 mr-1" />
                <span>Allow Access</span>
              </>
            )}
          </Button>
          <Button onClick={onPermissionDenied} variant="outline">
            Cancel
          </Button>
        </div>
      </div>
    </Card>
  );
};

// Permission Denied Component
const PermissionDenied = ({ onRetry, onClose }: { onRetry: () => void; onClose: () => void }) => {
  return (
    <Card className="bg-card p-6 max-w-md mx-auto">
      <div className="text-center space-y-6">
        <div className="w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center mx-auto">
          <MicOff className="w-8 h-8 text-destructive" />
        </div>
        
        <div className="space-y-2">
          <h3 className="text-xl font-semibold">Access Denied</h3>
          <p className="text-muted-foreground">
            Please allow microphone and camera access in your browser settings to continue.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button onClick={onRetry} className="flex items-center justify-center gap-2">
            <Mic className="w-4 h-4 mr-1" />
            <span>Try Again</span>
          </Button>
          <Button onClick={onClose} variant="outline">
            Cancel
          </Button>
        </div>
      </div>
    </Card>
  );
};

// Custom Video Conference Layout
const VideoConferenceLayout = ({ onClose }: { onClose: () => void }) => {
  const participants = useParticipants();
  const room = useRoomContext();
  const localParticipant = useLocalParticipant();
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);

  // Get video tracks for all participants
  const tracks = useTracks([Track.Source.Camera], { onlySubscribed: false });

  useEffect(() => {
    if (localParticipant.localParticipant) {
      const micEnabled = localParticipant.localParticipant.isMicrophoneEnabled;
      const videoEnabled = localParticipant.localParticipant.isCameraEnabled;
      setIsMuted(!micEnabled);
      setIsVideoOff(!videoEnabled);
    }
  }, [
    localParticipant.localParticipant?.isMicrophoneEnabled, 
    localParticipant.localParticipant?.isCameraEnabled
  ]);

  const toggleMute = async () => {
    if (localParticipant.localParticipant) {
      try {
        const currentMicState = localParticipant.localParticipant.isMicrophoneEnabled;
        await localParticipant.localParticipant.setMicrophoneEnabled(!currentMicState);
        setIsMuted(currentMicState);
      } catch (error) {
        console.error('Failed to toggle microphone:', error);
        toast({
          title: "Microphone Error",
          description: "Unable to toggle microphone. Please check your permissions.",
          variant: "destructive",
        });
      }
    }
  };

  const toggleVideo = async () => {
    if (localParticipant.localParticipant) {
      try {
        const currentVideoState = localParticipant.localParticipant.isCameraEnabled;
        await localParticipant.localParticipant.setCameraEnabled(!currentVideoState);
        setIsVideoOff(currentVideoState);
      } catch (error) {
        console.error('Failed to toggle camera:', error);
        toast({
          title: "Camera Error",
          description: "Unable to toggle camera. Please check your permissions.",
          variant: "destructive",
        });
      }
    }
  };

  const endCall = () => {
    if (room) {
      room.disconnect();
    }
    onClose();
  };

  return (
    <div className="relative w-full h-[600px] bg-black rounded-lg overflow-hidden">
      {/* Main video area */}
      <div className="w-full h-full relative">
        {/* Grid layout for participants */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-2 h-full p-4">
          {participants.map((participant) => (
            <div key={participant.identity} className="relative bg-gray-900 rounded-lg overflow-hidden">
              <ParticipantTile
                participant={participant}
                className="w-full h-full"
              />
              {/* Participant name overlay */}
              <div className="absolute bottom-2 left-2 bg-black/50 text-white px-2 py-1 rounded text-sm">
                {participant.identity === localParticipant.localParticipant?.identity 
                  ? 'You' 
                  : participant.name || participant.identity
                }
              </div>
            </div>
          ))}
          
          {/* Show placeholder if no remote participants yet */}
          {participants.length === 1 && (
            <div className="bg-gray-800 rounded-lg flex items-center justify-center">
              <div className="text-center text-white">
                <div className="w-16 h-16 border-4 border-t-transparent border-white rounded-full animate-spin mx-auto mb-4"></div>
                <p>Waiting for AI agent to join...</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Control bar at bottom */}
      <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-4 z-20">
        <Button
          onClick={toggleMute}
          variant={isMuted ? "destructive" : "secondary"}
          size="icon"
          className="rounded-full h-12 w-12 bg-white/20 backdrop-blur-sm hover:bg-white/30"
        >
          {isMuted ? <MicOff className="text-white" /> : <Mic className="text-white" />}
        </Button>
        
        <Button
          onClick={toggleVideo}
          variant={isVideoOff ? "destructive" : "secondary"}
          size="icon"
          className="rounded-full h-12 w-12 bg-white/20 backdrop-blur-sm hover:bg-white/30"
        >
          {isVideoOff ? <VideoOff className="text-white" /> : <Video className="text-white" />}
        </Button>
        
        <Button
          onClick={endCall}
          variant="destructive"
          size="icon"
          className="rounded-full h-12 w-12"
        >
          <PhoneOff />
        </Button>
      </div>

      {/* Room audio renderer for audio tracks */}
      <RoomAudioRenderer />
    </div>
  );
};

// Main Voice Agent Interface Component
export const VoiceAgentInterface: React.FC<VoiceAgentInterfaceProps> = ({ 
  onClose, 
  participantName,
  personaName,
  scenario = "assistant",
  language = "english"
}) => {
  const [token, setToken] = useState<string>('');
  const [wsUrl, setWsUrl] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string>('');
  const [permissionState, setPermissionState] = useState<'requesting' | 'granted' | 'denied'>('requesting');
  const [mediaStream, setMediaStream] = useState<MediaStream | null>(null);

  const handlePermissionGranted = async (stream: MediaStream) => {
    setMediaStream(stream);
    setPermissionState('granted');
    setIsLoading(true);
    
    try {
      const data = await getVoiceToken(participantName, scenario, language);
      setToken(data.token);
      setWsUrl(data.wsUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to connect');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePermissionDenied = () => {
    setPermissionState('denied');
  };

  const handleRetryPermission = () => {
    setPermissionState('requesting');
    setError('');
  };

  // Cleanup media stream on unmount
  useEffect(() => {
    return () => {
      if (mediaStream) {
        mediaStream.getTracks().forEach(track => track.stop());
      }
    };
  }, [mediaStream]);

  // Step 1: Request permissions first
  if (permissionState === 'requesting') {
    return <PermissionRequest onPermissionGranted={handlePermissionGranted} onPermissionDenied={handlePermissionDenied} />;
  }

  // Step 2: Show permission denied if user denied access
  if (permissionState === 'denied') {
    return <PermissionDenied onRetry={handleRetryPermission} onClose={onClose} />;
  }

  // Step 3: Show loading while getting token
  if (isLoading) {
    return (
      <Card className="bg-card p-6 max-w-md mx-auto">
        <div className="flex flex-col items-center justify-center text-center">
          <div className="w-16 h-16 flex items-center justify-center mb-4">
            <div className="h-8 w-8 border-4 border-t-transparent border-primary rounded-full animate-spin"></div>
          </div>
          <h3 className="text-xl font-semibold mb-2">Connecting</h3>
          <p className="text-muted-foreground">Setting up your conversation with {personaName}...</p>
        </div>
      </Card>
    );
  }
  
  // Step 4: Show error if connection fails
  if (error) {
    return (
      <Card className="bg-card p-6 max-w-md mx-auto">
        <div className="text-center">
          <div className="w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <PhoneOff className="w-8 h-8 text-destructive" />
          </div>
          <h3 className="text-xl font-semibold mb-2">Connection Failed</h3>
          <p className="text-destructive mb-4">{error}</p>
          <Button onClick={onClose} variant="outline">
            Back
          </Button>
        </div>
      </Card>
    );
  }

  // Step 5: Show the video conference interface
  return (
    <div className="w-full">
      <LiveKitRoom
        token={token}
        serverUrl={wsUrl}
        connect={true}
        audio={true}
        video={true}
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
          console.log('LiveKit room connected successfully');
          setIsConnected(true);
        }}
        onDisconnected={() => {
          console.log('LiveKit room disconnected');
          setIsConnected(false);
          onClose();
        }}
        onError={(error) => {
          console.error('LiveKit error:', error);
          setError('Connection error occurred');
        }}
      >
        <VideoConferenceLayout onClose={onClose} />
      </LiveKitRoom>
    </div>
  );
};