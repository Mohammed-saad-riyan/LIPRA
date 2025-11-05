"use client"

import type React from "react"

import { useState } from "react"
import { cn } from "@/lib/utils"
import { useAuth } from "@/hooks/use-auth"
import { Home, Users, Settings, MessageSquare, BarChart3, User, ChevronLeft, ChevronRight, LogOut } from "lucide-react"

interface SidebarItem {
  icon: React.ComponentType<{ className?: string }>
  label: string
  href: string
}

const sidebarItems: SidebarItem[] = [
  { icon: Home, label: "Home", href: "/" },
  { icon: Users, label: "Personas", href: "/personas" },
  { icon: MessageSquare, label: "Conversations", href: "/conversations" },
  { icon: BarChart3, label: "Analytics", href: "/analytics" },
  { icon: User, label: "Profile", href: "/profile" },
  { icon: Settings, label: "Settings", href: "/settings" },
]

export function CollapsibleSidebar() {
  const [isExpanded, setIsExpanded] = useState(false)
  const [isHovered, setIsHovered] = useState(false)
  const { user, signOut } = useAuth()

  const shouldShowExpanded = isExpanded || isHovered

  return (
    <>
      {/* Overlay when sidebar is expanded on hover */}
      {isHovered && !isExpanded && (
        <div className="fixed inset-0 bg-black/20 z-40 lg:hidden" onClick={() => setIsHovered(false)} />
      )}

      <div
        className={cn(
          "fixed left-0 top-0 h-full bg-sidebar border-r border-sidebar-border z-50 transition-all duration-300 ease-in-out",
          shouldShowExpanded ? "w-64" : "w-16",
        )}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-sidebar-border">
          <div
            className={cn(
              "flex items-center gap-3 transition-opacity duration-200",
              shouldShowExpanded ? "opacity-100" : "opacity-0",
            )}
          >
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-sm">AI</span>
            </div>
            <span className="text-sidebar-foreground font-semibold">Persona Hub</span>
          </div>

          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className={cn("p-1 rounded-md hover:bg-sidebar-accent transition-colors", !shouldShowExpanded && "mx-auto")}
          >
            {shouldShowExpanded ? (
              <ChevronLeft className="w-4 h-4 text-sidebar-foreground" />
            ) : (
              <ChevronRight className="w-4 h-4 text-sidebar-foreground" />
            )}
          </button>
        </div>

        {/* Navigation */}
        <nav className="p-2 space-y-1">
          {sidebarItems.map((item) => {
            const Icon = item.icon
            return (
              <a
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-md text-sidebar-foreground hover:bg-sidebar-accent transition-colors group",
                  !shouldShowExpanded && "justify-center",
                )}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                <span
                  className={cn(
                    "transition-opacity duration-200 text-sm",
                    shouldShowExpanded ? "opacity-100" : "opacity-0 w-0",
                  )}
                >
                  {item.label}
                </span>

                {/* Tooltip for collapsed state */}
                {!shouldShowExpanded && (
                  <div className="absolute left-16 bg-sidebar-accent text-sidebar-accent-foreground px-2 py-1 rounded-md text-xs opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-60">
                    {item.label}
                  </div>
                )}
              </a>
            )
          })}
        </nav>

        {/* User info and logout at bottom */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-sidebar-border">
          {user && (
            <div className="space-y-2">
              {/* User info */}
              <div className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-md bg-sidebar-accent/50",
                !shouldShowExpanded && "justify-center"
              )}>
                <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center flex-shrink-0">
                  <User className="w-4 h-4 text-primary" />
                </div>
                <div className={cn(
                  "transition-opacity duration-200 min-w-0",
                  shouldShowExpanded ? "opacity-100" : "opacity-0 w-0"
                )}>
                  <p className="text-xs font-medium text-sidebar-foreground truncate">
                    {user.user_metadata?.full_name || user.email}
                  </p>
                  <p className="text-xs text-sidebar-foreground/60 truncate">
                    {user.email}
                  </p>
                </div>
              </div>

              {/* Logout button */}
              <button
                onClick={signOut}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-md text-sidebar-foreground hover:bg-destructive/20 hover:text-destructive transition-colors group w-full",
                  !shouldShowExpanded && "justify-center"
                )}
              >
                <LogOut className="w-5 h-5 flex-shrink-0" />
                <span
                  className={cn(
                    "transition-opacity duration-200 text-sm",
                    shouldShowExpanded ? "opacity-100" : "opacity-0 w-0"
                  )}
                >
                  Sign Out
                </span>

                {/* Tooltip for collapsed state */}
                {!shouldShowExpanded && (
                  <div className="absolute left-16 bg-destructive text-destructive-foreground px-2 py-1 rounded-md text-xs opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-60">
                    Sign Out
                  </div>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
