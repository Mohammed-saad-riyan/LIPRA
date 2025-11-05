'use client';

import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import VideoChat from './video-chat';

interface VoiceAgentModalProps {
  isOpen: boolean;
  onClose: () => void;
  personaName: string;
  personaRole: string;
  participantName: string;
}

export function VoiceAgentModal({
  isOpen,
  onClose,
  personaName,
  personaRole,
  participantName,
}: VoiceAgentModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[1200px] max-h-[90vh] p-0">
        <DialogHeader className="p-6 pb-0">
          <DialogTitle>🎥 Video Chat with AI {personaRole}</DialogTitle>
          <DialogDescription>
            Interactive video conversation with {personaName} - powered by Tavus AI avatars
          </DialogDescription>
        </DialogHeader>
        <div className="p-6">
          <VideoChat
            personaName={personaName}
            personaRole={personaRole}
            participantName={participantName}
            onClose={onClose}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}