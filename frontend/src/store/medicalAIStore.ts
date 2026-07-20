import { create } from 'zustand'
import { MockMedicalAIService } from '@/services/mockMedicalAIService'

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: string
}

interface MedicalAIState {
  messages: Record<string, ChatMessage[]> // Keyed by reportId
  isTyping: boolean
  
  // Actions
  sendMessage: (reportId: string, content: string) => Promise<void>
  clearChat: (reportId: string) => void
}

export const useMedicalAIStore = create<MedicalAIState>((set, get) => ({
  messages: {},
  isTyping: false,
  
  sendMessage: async (reportId, content) => {
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content,
      timestamp: new Date().toISOString()
    }
    
    set(state => {
      const prevMsgs = state.messages[reportId] || []
      return { 
        messages: { ...state.messages, [reportId]: [...prevMsgs, userMsg] },
        isTyping: true 
      }
    })
    
    try {
      const responseContent = await MockMedicalAIService.askQuestion(reportId, content)
      
      const assistantMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: responseContent,
        timestamp: new Date().toISOString()
      }
      
      set(state => {
        const prevMsgs = state.messages[reportId] || []
        return { 
          messages: { ...state.messages, [reportId]: [...prevMsgs, assistantMsg] },
          isTyping: false 
        }
      })
    } catch (err) {
      set({ isTyping: false })
      console.error('AI Chat Error:', err)
    }
  },
  
  clearChat: (reportId) => {
    set(state => ({
      messages: { ...state.messages, [reportId]: [] }
    }))
  }
}))
