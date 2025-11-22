'use client'

import React, { useState, useRef, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Bot, Send, User, Stethoscope } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import { apiClient } from '@/lib/api'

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

interface AiAssistantProps {
  patientId: number
  patientData?: {
    age: number
    gender: string
    medicalHistory?: string
  }
  cleanFunction?: (content: string) => string
  messages?: Message[]
  setMessages?: React.Dispatch<React.SetStateAction<Message[]>>
}

export default function AiAssistant({ patientId, patientData: initialPatientData, cleanFunction, messages: initialMessages, setMessages: externalSetMessages }: AiAssistantProps) {
  const [internalMessages, setInternalMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'ai',
      content: 'Hello! I\'m your AI health assistant. I can help you with medical consultations. Please describe your symptoms and I\'ll provide guidance.',
      timestamp: new Date()
    }
  ])

  const messages = initialMessages || internalMessages
  const setMessages = externalSetMessages || setInternalMessages
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [patientData, setPatientData] = useState(initialPatientData)
  const [medicalHistory, setMedicalHistory] = useState<string>('')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const defaultCleanMarkdown = (content: string) => {
    if (!content) return '';
    let cleaned = content;
    
    // 1. Fix specific pattern where a number is followed by a newline and then Bold text
    // Example: "1. \n **Title**" -> "1. **Title**"
    cleaned = cleaned.replace(/(\d+)\.\s*[\r\n]+\s*(\*\*)/g, '$1. $2');

    // 2. General fix for numbered lists broken by newlines
    // Example: "1. \n Text" -> "1. Text"
    cleaned = cleaned.replace(/(\d+)\.\s*[\r\n]+\s*/g, '$1. ');
    
    // 3. Fix mid-text occurrences where a number might have been orphaned
    cleaned = cleaned.replace(/([^\n])(\d+)\.\s*[\n\r]+\s*([^\n\d])/g, '$1\n\n$2. $3');
    
    // 4. Clean up excessive newlines (more than 2 becomes 2)
    cleaned = cleaned.replace(/\n{3,}/g, '\n\n');
    
    return cleaned;
  }


  const cleanFunctionToUse = cleanFunction || defaultCleanMarkdown

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    const fetchPatientData = async () => {
      if (!patientData) {
        try {
          const response = await apiClient.getPatientById(patientId)
          if (response.data) {
            setPatientData({
              age: response.data.age,
              gender: response.data.gender,
              medicalHistory: undefined // Will be fetched separately
            })
          }
        } catch (error) {
          console.error('Failed to fetch patient data:', error)
        }
      }

      // Fetch medical details
      try {
        const medicalResponse = await apiClient.getMedicalDetailsByPatient(patientId)
        if (medicalResponse.data) {
          setMedicalHistory(medicalResponse.data.medicalHistory || '')
        }
      } catch (error) {
        console.error('Failed to fetch medical details:', error)
      }
    }

    fetchPatientData()
  }, [patientId, patientData])

  const handleSendMessage = async () => {
    if (!input.trim() || isLoading) return

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: input,
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setIsLoading(true)

    try {
      // Build conversation context
      const conversationHistory = messages.slice(1).map(msg => `${msg.type === 'user' ? 'User' : 'AI'}: ${msg.content}`).join('\n')
      const fullSymptoms = conversationHistory ? `${conversationHistory}\nUser: ${input}` : input

      // AI Doctor Consultation
      const response = await apiClient.aiDoctorConsultation({
        symptoms: fullSymptoms,
        medicalHistory: medicalHistory || patientData?.medicalHistory,
        age: patientData?.age,
        gender: patientData?.gender,
        additionalInfo: ''
      })

      if (response.data) {
        const aiMessage: Message = {
          id: (Date.now() + 1).toString(),
          type: 'ai',
          content: response.data.response || 'I apologize, but I couldn\'t process your request. Please try again.',
          timestamp: new Date(),
          diagnosis: response.data.diagnosis,
          recommendations: response.data.recommendations,
          suggestedDoctors: response.data.suggestedDoctors,
          appointments: response.data.appointments
        }

        setMessages(prev => [...prev, aiMessage])
      } else {
        const errorMessage: Message = {
          id: (Date.now() + 1).toString(),
          type: 'ai',
          content: 'I apologize, but I encountered an error. Please try again.',
          timestamp: new Date()
        }
        setMessages(prev => [...prev, errorMessage])
      }
    } catch (error) {
      console.error('AI Assistant error:', error)
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'ai',
        content: 'I apologize, but I\'m having trouble connecting. Please check your connection and try again.',
        timestamp: new Date()
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
      setInput('')
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  return (
    <div className="w-full h-[500px] flex flex-col">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-2">
        {messages.map((message) => (
          <div key={message.id} className={`flex gap-3 ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`flex gap-2 max-w-[85%] ${message.type === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                message.type === 'user' ? 'bg-primary' : 'bg-secondary'
              }`}>
                {message.type === 'user' ? (
                  <User className="w-4 h-4 text-primary-foreground" />
                ) : (
                  <Bot className="w-4 h-4 text-secondary-foreground" />
                )}
              </div>
              <div className="flex flex-col gap-1">
                <div className={`rounded-lg p-3 shadow-sm ${
                  message.type === 'user'
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-white border border-border text-foreground'
                }`}>
                {message.type === 'ai' ? (
                  <div className="text-sm markdown-content">
                    <ReactMarkdown
                      components={{
                        p: ({ children }) => <p className="mb-2 last:mb-0 leading-relaxed">{children}</p>,
                        strong: ({ children }) => <strong className="font-semibold text-foreground/90">{children}</strong>,
                        // Changed from list-inside to list-outside and added pl-4 for better text alignment
                        ul: ({ children }) => <ul className="list-disc list-outside mb-2 space-y-1 pl-4">{children}</ul>,
                        ol: ({ children, ...props }) => <ol className="list-decimal list-outside mb-2 space-y-1 pl-4" {...props}>{children}</ol>,
                        li: ({ children }) => <li className="pl-1">{children}</li>,
                        h1: ({ children }) => <h1 className="text-lg font-bold mb-2 mt-1">{children}</h1>,
                        h2: ({ children }) => <h2 className="text-base font-bold mb-2 mt-1">{children}</h2>,
                        h3: ({ children }) => <h3 className="text-sm font-bold mb-1 mt-1">{children}</h3>,
                        code: ({ children }) => <code className="bg-muted px-1 py-0.5 rounded text-xs font-mono">{children}</code>,
                        blockquote: ({ children }) => <blockquote className="border-l-4 border-muted pl-3 italic text-muted-foreground my-2">{children}</blockquote>,
                      }}
                    >
                      {cleanFunctionToUse(message.content)}
                    </ReactMarkdown>
                  </div>
                ) : (
                  <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                )}

                {/* Additional AI response fields */}
                {message.type === 'ai' && (
                  <div className="mt-3 space-y-2">
                    {message.diagnosis && (
                      <div className="bg-red-50 border border-red-100 rounded-md p-2.5">
                        <p className="text-xs font-semibold text-red-800 mb-1 flex items-center gap-1">
                          <Stethoscope className="w-3 h-3" /> Possible Diagnosis
                        </p>
                        <p className="text-xs text-red-700 leading-relaxed">{message.diagnosis}</p>
                      </div>
                    )}

                    {message.recommendations && (
                      <div className="bg-blue-50 border border-blue-100 rounded-md p-2.5">
                        <p className="text-xs font-semibold text-blue-800 mb-1">Recommendations</p>
                        <p className="text-xs text-blue-700 leading-relaxed">{message.recommendations}</p>
                      </div>
                    )}

                    {message.suggestedDoctors && (
                      <div className="bg-green-50 border border-green-100 rounded-md p-2.5">
                        <p className="text-xs font-semibold text-green-800 mb-1">Suggested Doctors</p>
                        <p className="text-xs text-green-700 leading-relaxed">{message.suggestedDoctors}</p>
                      </div>
                    )}

                    {message.appointments && (
                      <div className="bg-purple-50 border border-purple-100 rounded-md p-2.5">
                        <p className="text-xs font-semibold text-purple-800 mb-1">Appointment Info</p>
                        <p className="text-xs text-purple-700 leading-relaxed">{message.appointments}</p>
                      </div>
                    )}
                  </div>
                )}

                </div>
                <span className="text-[10px] text-muted-foreground mt-1 px-1">
                  {message.timestamp.toLocaleTimeString('en-US', { hour: 'numeric', minute: 'numeric', hour12: true })}
                </span>
              </div>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex gap-3 justify-start">
            <div className="flex gap-2 max-w-[80%]">
              <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center">
                <Bot className="w-4 h-4 text-secondary-foreground" />
              </div>
              <div className="bg-white border border-border text-foreground rounded-lg p-3 shadow-sm">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-primary/60 rounded-full animate-bounce" />
                  <div className="w-1.5 h-1.5 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                  <div className="w-1.5 h-1.5 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                  <span className="text-xs text-muted-foreground ml-1">Analyzing symptoms...</span>
                </div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-border bg-background">
        <div className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Describe your symptoms..."
            disabled={isLoading}
            className="flex-1"
          />
          <Button
            onClick={handleSendMessage}
            disabled={!input.trim() || isLoading}
            size="icon"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}