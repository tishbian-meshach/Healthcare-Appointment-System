'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Bot, MessageCircle, Sparkles } from 'lucide-react'
import AiAssistant from '@/components/patient/ai-assistant'
import { auth } from '@/lib/auth'
import { usePathname } from 'next/navigation'

interface Message {
  id: string
  type: 'user' | 'ai'
  content: string
  timestamp: Date
  diagnosis?: string
  recommendations?: string
  suggestedDoctors?: string
  appointments?: string
}

export default function FloatingAiAssistant() {
  const [isOpen, setIsOpen] = useState(false)
  const [isHovered, setIsHovered] = useState(false)
  const [isMounted, setIsMounted] = useState(false)
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'ai',
      content: 'Hello! I\'m your AI health assistant. I can help you with medical consultations. Please describe your symptoms and I\'ll provide guidance.',
      timestamp: new Date()
    }
  ])
  const pathname = usePathname()

  useEffect(() => {
    setIsMounted(true)
  }, [])

  // Only show on patient pages
  if (!pathname.includes('/patient')) return null

  const patientId = parseInt(auth.getUserId() || '0')

  const defaultCleanMarkdown = (content: string) => {
    let cleaned = content;
    
    // Fix numbered list items that have content on next line(s)
    // This preserves the original number while joining with content
    cleaned = cleaned.replace(/^(\d+)\.\s*[\n\r]+\s*/gm, '$1. ');
    
    // Also fix mid-text occurrences (preserve the actual number)
    cleaned = cleaned.replace(/([^\n])(\d+)\.\s*[\n\r]+\s*([^\n\d])/g, '$1\n\n$2. $3');
    
    // Clean up any resulting excessive newlines
    cleaned = cleaned.replace(/\n{4,}/g, '\n\n\n');
    
    return cleaned;
  }

  if (!isMounted || !patientId) return null // Don't show if not logged in or not mounted

  return (
    <>
      {/* Floating Button */}
      <div className="fixed bottom-6 right-6 z-50">
        <div
          onClick={() => setIsOpen(true)}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          className={`
            relative group cursor-pointer transition-all duration-300 ease-out
            hover:scale-105 active:scale-95
          `}
        >
          {/* Main button */}
          <div className={`
            relative h-16 w-16 rounded-2xl shadow-2xl transition-all duration-300
            bg-gradient-to-br from-blue-500 via-indigo-600 to-purple-700
            hover:from-blue-600 hover:via-indigo-700 hover:to-purple-800
            border border-white/20 backdrop-blur-sm
            ${isHovered ? 'shadow-blue-500/25 shadow-3xl' : 'shadow-black/20'}
          `}>
            {/* Animated background pulse */}
            <div className={`
              absolute inset-0 rounded-2xl transition-opacity duration-300
              bg-gradient-to-br from-blue-400/30 via-indigo-500/30 to-purple-600/30
              ${isHovered ? 'opacity-100 animate-pulse' : 'opacity-0'}
            `} />

            {/* Icon container */}
            <div className="relative z-10 h-full w-full flex items-center justify-center">
              <Bot className="h-7 w-7 text-white drop-shadow-sm" />
            </div>

            {/* Subtle glow effect */}
            <div className={`
              absolute inset-0 rounded-2xl transition-opacity duration-500
              bg-gradient-to-br from-blue-400/10 to-purple-600/10 blur-sm
              ${isHovered ? 'opacity-100' : 'opacity-0'}
            `} />
          </div>

          {/* Floating notification dot */}
          <div className="absolute -top-1 -right-1 h-4 w-4 bg-green-400 rounded-full border-2 border-white animate-pulse">
            <div className="absolute inset-0 bg-green-400 rounded-full animate-ping opacity-75" />
          </div>
        </div>

        {/* Enhanced tooltip */}
        <div className={`
          absolute bottom-full right-0 mb-3 px-4 py-2
          bg-gray-900/95 backdrop-blur-sm text-white text-sm rounded-xl shadow-xl
          border border-gray-700/50 whitespace-nowrap
          transition-all duration-300 pointer-events-none
          ${isHovered ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-2 scale-95'}
        `}>
          <div className="flex items-center gap-2">
            <Bot className="h-4 w-4 text-blue-400" />
            <span className="font-medium">AI Health Assistant</span>
          </div>
          <div className="absolute top-full right-4 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900/95" />
        </div>
      </div>

      {/* Dialog */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden p-0">
          <DialogHeader className="p-6 pb-0">
            <DialogTitle className="flex items-center gap-2">
              <div className="p-2 rounded-full bg-gradient-to-r from-blue-500 to-purple-500">
                <Bot className="h-5 w-5 text-white" />
              </div>
              AI Health Assistant
            </DialogTitle>
          </DialogHeader>
          <div className="p-6 pt-4">
            <AiAssistant patientId={patientId} cleanFunction={defaultCleanMarkdown } messages={messages} setMessages={setMessages} />
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}