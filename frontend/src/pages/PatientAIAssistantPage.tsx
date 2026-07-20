import { useState, useRef, useEffect } from 'react'
import { Bot, Send, Paperclip, AlertTriangle, FileText, Calendar, CheckCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

type Message = {
  id: string
  role: 'user' | 'assistant'
  content: string | React.ReactNode
  type?: 'text' | 'emergency' | 'report' | 'booking'
}

export default function PatientAIAssistantPage() {
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', role: 'assistant', content: 'Hello! I am MediPulse AI. How can I assist you with your health today?', type: 'text' }
  ])
  const [input, setInput] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSend = () => {
    if (!input.trim()) return

    const userMsg = input.trim()
    const newMessages: Message[] = [...messages, { id: Date.now().toString(), role: 'user', content: userMsg, type: 'text' }]
    
    setMessages(newMessages)
    setInput('')

    // Mock AI Responses based on keywords
    setTimeout(() => {
      let aiResponse: Message

      const lowerInput = userMsg.toLowerCase()
      if (lowerInput.includes('chest pain')) {
        aiResponse = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          type: 'emergency',
          content: (
            <div className="space-y-3">
              <div className="flex items-start gap-2 text-danger font-bold">
                <AlertTriangle size={18} className="mt-0.5 flex-shrink-0" />
                <span>Chest pain may require urgent medical attention.</span>
              </div>
              <p className="text-sm">
                If symptoms are severe or accompanied by difficulty breathing, sweating, or pain radiating to the arm or jaw, seek emergency medical care immediately or call your local emergency services.
              </p>
              <p className="text-sm font-medium mt-2">Would you like me to help you locate the nearest hospital?</p>
              <div className="flex gap-2 mt-2">
                <button className="btn btn-sm bg-danger text-white hover:bg-danger/90 border-none">Call 911</button>
                <button className="btn btn-sm btn-outline border-danger text-danger hover:bg-danger/10">Find Hospital</button>
              </div>
            </div>
          )
        }
      } else if (lowerInput.includes('headache and fever')) {
        aiResponse = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          type: 'text',
          content: (
            <div className="space-y-3 text-sm">
              <p className="font-semibold text-text-primary">Possible causes</p>
              <ul className="list-disc pl-4 space-y-1 text-text-secondary">
                <li>Viral infection</li>
                <li>Flu</li>
                <li>Dehydration</li>
              </ul>
              <p className="font-semibold text-text-primary mt-3">Recommended</p>
              <div className="space-y-1 text-text-secondary">
                <p className="flex items-center gap-2"><CheckCircle size={14} className="text-success" /> Drink fluids</p>
                <p className="flex items-center gap-2"><CheckCircle size={14} className="text-success" /> Monitor temperature</p>
              </div>
              <p className="text-text-muted mt-2 text-xs italic">
                Book physician consultation if fever persists over 48 hours.
              </p>
              <button className="btn btn-sm btn-primary w-full mt-2">Book Appointment</button>
            </div>
          )
        }
      } else if (lowerInput.includes('paracetamol after dinner')) {
        aiResponse = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          type: 'text',
          content: (
            <div className="space-y-2 text-sm">
              <p className="font-bold text-success text-base">Yes.</p>
              <p className="text-text-secondary">Take it after food with water.</p>
              <p className="text-text-secondary">Avoid exceeding the prescribed dosage.</p>
            </div>
          )
        }
      } else if (lowerInput.includes('cardiologist tomorrow')) {
        aiResponse = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          type: 'booking',
          content: (
            <div className="space-y-3 text-sm">
              <p className="text-text-primary">Found 4 available doctors.</p>
              <div className="card p-3 bg-bg-secondary border-bg-border">
                <p className="font-bold text-text-primary flex items-center gap-2">
                  <Calendar size={14} className="text-brand" /> Dr. Sarah Chen
                </p>
                <p className="text-xs text-text-muted mb-2">Tomorrow</p>
                <div className="flex gap-2">
                  <button className="btn btn-sm btn-outline flex-1">2:00 PM</button>
                  <button className="btn btn-sm btn-outline flex-1">2:30 PM</button>
                  <button className="btn btn-sm btn-outline flex-1">3:00 PM</button>
                </div>
              </div>
              <p className="text-xs text-text-muted text-center">Choose a slot.</p>
            </div>
          )
        }
      } else if (lowerInput.includes('report') || lowerInput.includes('cbc')) {
         aiResponse = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          type: 'report',
          content: (
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-2 p-2 bg-brand/10 text-brand rounded border border-brand/20">
                <FileText size={16} /> <span>CBC_Report.pdf analyzed</span>
              </div>
              <div>
                <p className="font-semibold text-text-primary">Your Hemoglobin: 13.2</p>
                <p className="text-success text-xs font-medium">Normal</p>
              </div>
              <div>
                <p className="font-semibold text-text-primary">White Blood Cell Count</p>
                <p className="text-warning text-xs font-medium">Slightly elevated</p>
                <p className="text-text-secondary text-xs mt-1">May indicate mild infection.</p>
              </div>
              <p className="text-text-muted text-xs italic mt-2 border-t border-bg-border pt-2">
                No critical abnormalities detected.
              </p>
            </div>
          )
        }
      } else {
        aiResponse = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          type: 'text',
          content: "I'm a demo AI assistant. Try asking me about 'chest pain', 'headache and fever', 'paracetamol after dinner', or 'book a cardiologist tomorrow'."
        }
      }

      setMessages(prev => [...prev, aiResponse])
    }, 1000)
  }

  const suggestedActions = [
    'Book appointment', 'Symptoms checker', 'Explain blood report', 'Diet advice'
  ]

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in pb-20 h-full flex flex-col">
      <div>
        <h1 className="text-2xl font-bold text-text-primary flex items-center gap-2">
          <Bot className="text-brand" /> AI Health Assistant
        </h1>
        <p className="text-sm text-text-muted mt-1">Get instant answers about your health, medications, and reports.</p>
      </div>

      <div className="flex-1 card-elevated border-brand/20 bg-bg-card flex flex-col min-h-[500px]">
        
        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {messages.map((msg) => (
            <div key={msg.id} className={cn("flex", msg.role === 'user' ? "justify-end" : "justify-start")}>
              <div className={cn(
                "max-w-[80%] rounded-2xl p-4",
                msg.role === 'user' 
                  ? "bg-brand text-white rounded-br-sm shadow-brand/20 shadow-lg" 
                  : msg.type === 'emergency' 
                    ? "bg-danger/10 border border-danger/20 text-text-primary rounded-bl-sm"
                    : "bg-bg-secondary border border-bg-border text-text-primary rounded-bl-sm"
              )}>
                {typeof msg.content === 'string' ? (
                  <p className="text-base">{msg.content}</p>
                ) : (
                  msg.content
                )}
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Suggestions */}
        {messages.length === 1 && (
          <div className="px-6 pb-4 flex flex-wrap gap-2">
            {suggestedActions.map(action => (
              <button 
                key={action}
                onClick={() => { setInput(action); setTimeout(handleSend, 0) }}
                className="text-sm bg-bg-secondary border border-bg-border hover:border-brand/50 hover:text-brand text-text-secondary px-4 py-2 rounded-full transition-all"
              >
                {action}
              </button>
            ))}
          </div>
        )}

        {/* Input Area */}
        <div className="p-4 bg-bg-secondary border-t border-bg-border rounded-b-xl">
          <div className="flex items-center gap-3 bg-bg-card border border-bg-border rounded-xl px-4 py-3 focus-within:border-brand/50 transition-colors shadow-sm">
            <button className="text-text-muted hover:text-brand transition-colors p-1">
              <Paperclip size={20} />
            </button>
            <input 
              type="text" 
              placeholder="Ask me anything..."
              className="flex-1 bg-transparent border-none focus:outline-none text-base text-text-primary"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            />
            <button 
              onClick={handleSend}
              disabled={!input.trim()}
              className="w-10 h-10 rounded-lg bg-brand text-white flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:scale-105"
            >
              <Send size={18} className="ml-0.5" />
            </button>
          </div>
          <p className="text-center text-xs text-text-muted mt-3">
            MediPulse AI can make mistakes. Always consult your doctor for medical advice.
          </p>
        </div>
      </div>
    </div>
  )
}
