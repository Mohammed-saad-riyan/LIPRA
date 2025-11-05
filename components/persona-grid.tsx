import { PersonaCard } from "./persona-card"

const personas = [
  {
    id: "1",
    name: "Charlie",
    role: "",
    description: "Here to answer your questions about our platform and help resolve any issues.",
    avatar: "/professional-customer-support-agent.jpg",
    capabilities: ["Knowledge Base", "Troubleshooting", "Product Info"],
    status: "online" as const,
  },
  {
    id: "2",
    name: "Alex",
    role: "Technical Consultant",
    description: "Expert in technical implementations and system integrations.",
    avatar: "/technical-consultant-professional.jpg",
    capabilities: ["API Integration", "System Design", "Code Review"],
    status: "online" as const,
  },
  {
    id: "3",
    name: "Morgan",
    role: "Business Analyst",
    description: "Specialized in business strategy and process optimization.",
    avatar: "/business-analyst-professional.jpg",
    capabilities: ["Strategy", "Analytics", "Process Optimization"],
    status: "busy" as const,
  },
  {
    id: "4",
    name: "Jordan",
    role: "Creative Director",
    description: "Focused on design thinking and creative problem solving.",
    avatar: "/creative-director-professional.png",
    capabilities: ["Design Thinking", "Branding", "Creative Strategy"],
    status: "offline" as const,
  },
]

export function PersonaGrid() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {personas.map((persona) => (
        <PersonaCard key={persona.id} {...persona} />
      ))}
    </div>
  )
}
