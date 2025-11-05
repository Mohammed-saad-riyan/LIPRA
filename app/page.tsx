import { CollapsibleSidebar } from "@/components/collapsible-sidebar"
import { PersonaGrid } from "@/components/persona-grid"
import { Button } from "@/components/ui/button"
import { MessageSquare, Plus, Video } from "lucide-react"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <CollapsibleSidebar />

      {/* Main Content */}
      <div className="ml-16 transition-all duration-300">
        <div className="container mx-auto px-6 py-8">
          {/* Header Section */}
          <div className="text-center mb-12">
            <div className="mb-6">
              <h1 className="text-4xl font-bold text-foreground mb-4 text-balance">
                Welcome to LIPRA
              </h1>
              <p className="text-muted-foreground text-lg max-w-2xl mx-auto text-pretty">
                Experience interactive video conversations with specialized AI agents powered by LIPRA. 
                Each persona is designed to help Better care for your patients.
              </p>
            </div>

          </div>

          {/* Navigation Tabs */}
          <div className="flex justify-center mb-8">
            <div className="bg-card border border-border rounded-lg p-1 flex">
              <button className="px-4 py-2 text-sm font-medium bg-primary text-primary-foreground rounded-md">
                Available Personas
              </button>
            </div>
          </div>

          {/* Persona Grid */}
          <PersonaGrid />

          {/* Create Persona Button */}
          <div className="text-center mt-12">
            <Button variant="outline" size="lg">
              <Plus className="w-5 h-5 mr-2" />
              Create Custom Persona
            </Button>
          </div>

        </div>
      </div>
    </div>
  )
}