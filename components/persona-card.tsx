"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MessageSquare, User, Video } from "lucide-react"
import { cn } from "@/lib/utils"
import { VoiceAgentModal } from "./voice-agent-modal"

interface PersonaCardProps {
  id: string
  name: string
  role: string
  description: string
  avatar: string
  capabilities: string[]
  status: "online" | "offline" | "busy"
}

export function PersonaCard({ id, name, role, description, avatar, capabilities, status }: PersonaCardProps) {
  const [isHovered, setIsHovered] = useState(false)
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false)
  const [userName, setUserName] = useState("User")

  // Generate a random user name for demo purposes
  const generateUserName = () => {
    return `User${Math.floor(Math.random() * 1000)}`
  }

  const statusColors = {
    online: "bg-green-500",
    offline: "bg-gray-500",
    busy: "bg-yellow-500",
  }

  const handleStartVoiceChat = () => {
    setUserName(generateUserName())
    setIsVoiceModalOpen(true)
  }

  return (
    <>
      <Card
        className={cn(
          "relative overflow-hidden transition-all duration-300 cursor-pointer group",
          "bg-card border-border hover:border-primary/50",
          isHovered && "transform scale-105 shadow-2xl",
        )}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Main Card Content */}
        <div className="p-6">
          <div className="flex items-start gap-4">
            {/* Avatar */}
            <div className="relative flex-shrink-0">
              <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center overflow-hidden">
                {avatar ? (
                  <img src={avatar || "/placeholder.svg"} alt={name} className="w-full h-full object-cover" />
                ) : (
                  <User className="w-6 h-6 text-muted-foreground" />
                )}
              </div>
              {/* Status indicator */}
              <div
                className={cn(
                  "absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-card",
                  statusColors[status],
                )}
              />
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-card-foreground text-lg mb-1">{name}</h3>
              <p className="text-muted-foreground text-sm mb-2">{role}</p>
              <p className="text-card-foreground text-sm leading-relaxed">{description}</p>
            </div>
          </div>

          {/* Capabilities */}
          <div className="mt-4 flex flex-wrap gap-2">
            {capabilities.slice(0, 3).map((capability) => (
              <Badge key={capability} variant="secondary" className="text-xs bg-secondary/50 text-secondary-foreground">
                {capability}
              </Badge>
            ))}
            {capabilities.length > 3 && (
              <Badge variant="outline" className="text-xs">
                +{capabilities.length - 3} more
              </Badge>
            )}
          </div>
        </div>

        {/* Hover Overlay */}
        <div
          className={cn(
            "absolute inset-0 bg-card/95 backdrop-blur-sm transition-all duration-300 flex items-center justify-center",
            isHovered ? "opacity-100" : "opacity-0 pointer-events-none",
          )}
        >
          <div className="text-center space-y-4 p-6">
            <div>
              <h4 className="font-semibold text-card-foreground mb-2">Agent Information</h4>
              <p className="text-muted-foreground text-sm mb-3">{description}</p>
              <div className="space-y-2">
                <div className="flex items-center justify-center gap-2 text-sm">
                  <span className="text-muted-foreground">Status:</span>
                  <span
                    className={cn(
                      "capitalize font-medium",
                      status === "online" && "text-green-400",
                      status === "offline" && "text-gray-400",
                      status === "busy" && "text-yellow-400",
                    )}
                  >
                    {status}
                  </span>
                </div>
                <div className="text-sm text-muted-foreground">Specializes in {capabilities.slice(0, 2).join(", ")}</div>
              </div>
            </div>

            <div className="flex gap-2 justify-center">
              <Button 
                size="sm" 
                className="bg-primary text-primary-foreground hover:bg-primary/90"
                onClick={handleStartVoiceChat}
                disabled={status !== "online"}
              >
                <Video className="w-4 h-4 mr-2" />
                Video Chat
              </Button>
              <Button 
                size="sm" 
                variant="outline"
              >
                <MessageSquare className="w-4 h-4 mr-2" />
                Text Chat
              </Button>
            </div>
          </div>
        </div>
      </Card>

      {/* Voice Agent Modal */}
      <VoiceAgentModal
        isOpen={isVoiceModalOpen}
        onClose={() => setIsVoiceModalOpen(false)}
        personaName={name}
        personaRole={role}
        participantName={userName}
      />
    </>
  )
}