'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Mic, MicOff, PhoneOff, Video, VideoOff } from 'lucide-react';

interface MockVideoPlayerProps {
  onClose: () => void;
  personaName: string;
  scenario: string;
}

export function MockVideoPlayer({ onClose, personaName, scenario }: MockVideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  
  // Determine which video to show based on persona
  const getVideoSource = () => {
    // For a hackathon demo, we're using a pre-recorded video
    // In a real implementation, this would be a stream from Tavus
    switch (personaName.toLowerCase()) {
      case 'charlie':
        return 'https://storage.googleapis.com/livekit-examples/ai-avatars/charlie_talking.mp4';
      case 'alex':
        return 'https://storage.googleapis.com/livekit-examples/ai-avatars/alex_talking.mp4';
      case 'morgan':
        return 'https://storage.googleapis.com/livekit-examples/ai-avatars/morgan_talking.mp4';
      case 'jordan':
        return 'https://storage.googleapis.com/livekit-examples/ai-avatars/jordan_talking.mp4';
      default:
        return 'https://storage.googleapis.com/livekit-examples/ai-avatars/charlie_talking.mp4';
    }
  };

  useEffect(() => {
    // Simulate loading
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!isLoading && videoRef.current) {
      videoRef.current.play().catch(err => {
        console.error('Error playing video:', err);
      });
    }
  }, [isLoading]);

  const toggleMute = () => {
    setIsMuted(!isMuted);
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
    }
  };

  const toggleVideo = () => {
    setIsVideoOff(!isVideoOff);
  };

  if (isLoading) {
    return (
      <div className="relative w-full h-[600px] bg-black rounded-lg overflow-hidden flex items-center justify-center">
        <div className="flex flex-col items-center justify-center text-white">
          <div className="w-16 h-16 border-4 border-t-transparent border-white rounded-full animate-spin mb-4"></div>
          <p className="text-xl">Connecting to {personaName}...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-[600px] bg-black rounded-lg overflow-hidden">
      {!isVideoOff ? (
        <video 
          ref={videoRef}
          className="w-full h-full object-cover"
          src={getVideoSource()}
          muted={isMuted}
          loop
          playsInline
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-gray-800">
          <div className="text-white text-xl">Video paused</div>
        </div>
      )}
      
      {/* Controls overlay */}
      <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-4 z-10">
        <Button
          onClick={toggleMute}
          variant={isMuted ? "destructive" : "secondary"}
          size="icon"
          className="rounded-full h-12 w-12"
        >
          {isMuted ? <MicOff /> : <Mic />}
        </Button>
        
        <Button
          onClick={toggleVideo}
          variant={isVideoOff ? "destructive" : "secondary"}
          size="icon"
          className="rounded-full h-12 w-12"
        >
          {isVideoOff ? <VideoOff /> : <Video />}
        </Button>
        
        <Button
          onClick={onClose}
          variant="destructive"
          size="icon"
          className="rounded-full h-12 w-12"
        >
          <PhoneOff />
        </Button>
      </div>

      {/* Persona name and scenario overlay */}
      <div className="absolute top-4 left-4 bg-black/50 text-white px-4 py-2 rounded-lg">
        <p className="font-bold">{personaName}</p>
        <p className="text-sm opacity-80">{scenario}</p>
      </div>
    </div>
  );
}