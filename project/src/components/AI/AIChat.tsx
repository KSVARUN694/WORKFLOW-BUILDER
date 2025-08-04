import React, { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MessageCircle, Send, X, Minimize2, Maximize2, Trash2, Mic, MicOff, Loader, Sparkles, Bot } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { useWorkflows } from '../../hooks/useWorkflows'
import { useCalendar } from '../../hooks/useCalendar'
import { useExecutions } from '../../hooks/useExecutions'
import { supabase } from '../../lib/supabase'
import toast from 'react-hot-toast'

interface AIMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
  actions?: Array<{
    type: 'workflow_created' | 'event_created' | 'data_fetched'
    data: any
  }>
}

export function AIChat() {
  const [isOpen, setIsOpen] = useState(false)
  const [isMinimized, setIsMinimized] = useState(false)
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState<AIMessage[]>([
    {
      id: '1',
      role: 'assistant',
      content: 'Hello! I\'m your AI assistant. I can help you create workflows, schedule events, analyze your data, and answer questions about your automation platform. What would you like to do today?',
      timestamp: new Date()
    }
  ])
  const [loading, setLoading] = useState(false)
  const [isListening, setIsListening] = useState(false)
  
  const { user } = useAuth()
  const { workflows, createWorkflow } = useWorkflows()
  const { events, createEvent } = useCalendar()
  const { executions } = useExecutions()
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const addMessage = (role: 'user' | 'assistant', content: string, actions?: any[]) => {
    const newMessage: AIMessage = {
      id: Date.now().toString(),
      role,
      content,
      timestamp: new Date(),
      actions
    }
    
    if (role === 'assistant') {
      // Add empty message first, then stream the content
      const emptyMessage = { ...newMessage, content: '' }
      setMessages(prev => [...prev, emptyMessage])
      
      // Stream the content with typewriter effect
      streamMessage(content, newMessage.id)
    } else {
      setMessages(prev => [...prev, newMessage])
    }
  }

  const streamMessage = (content: string, messageId: string) => {
    let currentIndex = 0
    const streamInterval = setInterval(() => {
      if (currentIndex <= content.length) {
        setMessages(prev => prev.map(msg => 
          msg.id === messageId 
            ? { ...msg, content: content.slice(0, currentIndex) }
            : msg
        ))
        currentIndex += Math.random() > 0.7 ? 2 : 1 // Variable speed for natural effect
      } else {
        clearInterval(streamInterval)
      }
    }, 30) // Adjust speed as needed
  }

  const processAICommand = async (userMessage: string): Promise<string> => {
    const lowerMessage = userMessage.toLowerCase()
    
    try {
      // Calendar/Event Commands
      if (lowerMessage.includes('schedule') || lowerMessage.includes('meeting') || lowerMessage.includes('event') || lowerMessage.includes('book')) {
        return await handleCalendarCommand(userMessage)
      }
      
      // Workflow Commands
      if (lowerMessage.includes('workflow') || lowerMessage.includes('automation') || lowerMessage.includes('create flow')) {
        return await handleWorkflowCommand(userMessage)
      }
      
      // Analytics/Data Commands
      if (lowerMessage.includes('analytics') || lowerMessage.includes('performance') || lowerMessage.includes('stats') || lowerMessage.includes('data')) {
        return await handleAnalyticsCommand(userMessage)
      }
      
      // Help Commands
      if (lowerMessage.includes('help') || lowerMessage.includes('how to') || lowerMessage.includes('guide')) {
        return handleHelpCommand(userMessage)
      }
      
      // General conversation
      return handleGeneralConversation(userMessage)
      
    } catch (error) {
      console.error('AI Command Error:', error)
      return "I encountered an error processing your request. Please try again or contact support if the issue persists."
    }
  }

  const handleCalendarCommand = async (message: string): Promise<string> => {
    const lowerMessage = message.toLowerCase()
    
    // Extract event details using natural language processing
    const eventDetails = parseEventFromMessage(message)
    
    if (eventDetails.shouldCreate) {
      try {
        const newEvent = await createEvent({
          title: eventDetails.title,
          description: eventDetails.description,
          start_time: eventDetails.start_time,
          end_time: eventDetails.end_time,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          attendees: eventDetails.attendees || [],
          status: 'scheduled'
        })
        
        toast.success(`Event "${eventDetails.title}" created successfully!`)
        
        return `✅ Perfect! I've created your event "${eventDetails.title}" for ${new Date(eventDetails.start_time).toLocaleDateString()} at ${new Date(eventDetails.start_time).toLocaleTimeString()}. 

📅 **Event Details:**
- **Title:** ${eventDetails.title}
- **Date:** ${new Date(eventDetails.start_time).toLocaleDateString()}
- **Time:** ${new Date(eventDetails.start_time).toLocaleTimeString()} - ${new Date(eventDetails.end_time).toLocaleTimeString()}
- **Status:** Scheduled

The event has been added to your calendar and you can view it in the Calendar section. Would you like me to help you with anything else?`
      } catch (error) {
        return `❌ I encountered an error creating your event. Please check your calendar permissions and try again. Error: ${error}`
      }
    }
    
    // If not creating, provide calendar insights
    const upcomingEvents = events.filter(e => new Date(e.start_time) > new Date()).slice(0, 5)
    
    if (lowerMessage.includes('upcoming') || lowerMessage.includes('next')) {
      if (upcomingEvents.length === 0) {
        return "📅 You don't have any upcoming events scheduled. Would you like me to help you create one?"
      }
      
      const eventsList = upcomingEvents.map(e => 
        `• ${e.title} - ${new Date(e.start_time).toLocaleDateString()} at ${new Date(e.start_time).toLocaleTimeString()}`
      ).join('\n')
      
      return `📅 **Your Upcoming Events:**\n\n${eventsList}\n\nWould you like me to help you schedule another event or modify any existing ones?`
    }
    
    return `📅 I can help you with calendar management! Here's what I can do:

🔹 **Schedule Events:** "Schedule a meeting tomorrow at 2 PM"
🔹 **View Upcoming:** "Show my upcoming events"
🔹 **Event Analysis:** "How many meetings do I have this week?"

You currently have ${events.length} total events and ${upcomingEvents.length} upcoming events. What would you like me to help you with?`
  }

  const handleWorkflowCommand = async (message: string): Promise<string> => {
    const lowerMessage = message.toLowerCase()
    
    if (lowerMessage.includes('create') || lowerMessage.includes('build') || lowerMessage.includes('make')) {
      const workflowDetails = parseWorkflowFromMessage(message)
      
      try {
        const newWorkflow = await createWorkflow({
          name: workflowDetails.name,
          description: workflowDetails.description,
          nodes: workflowDetails.nodes,
          edges: workflowDetails.edges,
          status: 'draft'
        })
        
        toast.success(`Workflow "${workflowDetails.name}" created successfully!`)
        
        return `🚀 Excellent! I've created your "${workflowDetails.name}" workflow with ${workflowDetails.nodes.length} nodes.

**Workflow Details:**
- **Name:** ${workflowDetails.name}
- **Type:** ${workflowDetails.type}
- **Nodes:** ${workflowDetails.nodes.length} automation steps
- **Status:** Draft (ready for testing)

The workflow has been saved to your Workflows section. You can now:
1. Test the workflow with sample data
2. Activate it to start processing real events
3. Monitor its performance in Analytics

Would you like me to help you activate it or create another workflow?`
      } catch (error) {
        return `❌ I encountered an error creating your workflow. Please try again. Error: ${error}`
      }
    }
    
    // Workflow analysis
    const activeWorkflows = workflows.filter(w => w.status === 'active')
    const draftWorkflows = workflows.filter(w => w.status === 'draft')
    
    if (lowerMessage.includes('status') || lowerMessage.includes('list') || lowerMessage.includes('show')) {
      if (workflows.length === 0) {
        return "🔧 You don't have any workflows yet. Would you like me to help you create your first automation workflow?"
      }
      
      return `🔧 **Your Workflow Summary:**

📊 **Statistics:**
- Total Workflows: ${workflows.length}
- Active: ${activeWorkflows.length}
- Draft: ${draftWorkflows.length}

🚀 **Recent Workflows:**
${workflows.slice(0, 5).map(w => `• ${w.name} (${w.status})`).join('\n')}

I can help you create new workflows, optimize existing ones, or troubleshoot any issues. What would you like to work on?`
    }
    
    return `🔧 **Workflow Automation Assistant**

I can help you with:
🔹 **Create Workflows:** "Build a sales automation workflow"
🔹 **Optimize Performance:** "How can I improve my workflows?"
🔹 **Troubleshoot Issues:** "Why did my workflow fail?"
🔹 **Templates:** "Show me workflow templates"

You currently have ${workflows.length} workflows (${activeWorkflows.length} active). What would you like me to help you with?`
  }

  const handleAnalyticsCommand = async (message: string): Promise<string> => {
    const lowerMessage = message.toLowerCase()
    
    // Calculate real-time analytics
    const totalExecutions = executions.length
    const successfulExecutions = executions.filter(e => e.status === 'completed').length
    const failedExecutions = executions.filter(e => e.status === 'failed').length
    const successRate = totalExecutions > 0 ? ((successfulExecutions / totalExecutions) * 100).toFixed(1) : '0'
    
    const recentExecutions = executions.slice(0, 10)
    const avgDuration = executions
      .filter(e => e.duration_ms)
      .reduce((sum, e, _, arr) => sum + (e.duration_ms || 0) / arr.length, 0)
    
    if (lowerMessage.includes('performance') || lowerMessage.includes('stats')) {
      return `📊 **Performance Analytics**

🎯 **Execution Statistics:**
- Total Executions: ${totalExecutions}
- Success Rate: ${successRate}%
- Failed Executions: ${failedExecutions}
- Average Duration: ${(avgDuration / 1000).toFixed(1)}s

📈 **Recent Activity:**
${recentExecutions.slice(0, 5).map(e => {
  const workflow = workflows.find(w => w.id === e.workflow_id)
  return `• ${workflow?.name || 'Unknown'}: ${e.status} (${new Date(e.started_at).toLocaleDateString()})`
}).join('\n')}

🔍 **Insights:**
${successRate >= '90' ? '✅ Excellent performance! Your workflows are running smoothly.' : 
  successRate >= '70' ? '⚠️ Good performance, but there\'s room for improvement.' : 
  '🔧 Consider optimizing your workflows to improve success rates.'}

Would you like me to analyze specific workflows or provide optimization suggestions?`
    }
    
    if (lowerMessage.includes('calendar') || lowerMessage.includes('booking')) {
      const upcomingEvents = events.filter(e => new Date(e.start_time) > new Date())
      const completedEvents = events.filter(e => e.status === 'completed')
      const cancelledEvents = events.filter(e => e.status === 'cancelled')
      
      return `📅 **Calendar Analytics**

📊 **Booking Statistics:**
- Total Events: ${events.length}
- Upcoming: ${upcomingEvents.length}
- Completed: ${completedEvents.length}
- Cancelled: ${cancelledEvents.length}

📈 **Performance Metrics:**
- Completion Rate: ${events.length > 0 ? ((completedEvents.length / events.length) * 100).toFixed(1) : '0'}%
- Cancellation Rate: ${events.length > 0 ? ((cancelledEvents.length / events.length) * 100).toFixed(1) : '0'}%

Would you like me to analyze booking patterns or suggest optimization strategies?`
    }
    
    return `📊 **Analytics Dashboard**

I can provide insights on:
🔹 **Workflow Performance:** Success rates, execution times, error analysis
🔹 **Calendar Analytics:** Booking patterns, completion rates, scheduling optimization
🔹 **Usage Statistics:** Most used features, productivity metrics
🔹 **Trend Analysis:** Performance over time, seasonal patterns

Current Overview:
- ${workflows.length} workflows (${workflows.filter(w => w.status === 'active').length} active)
- ${executions.length} total executions (${successRate}% success rate)
- ${events.length} calendar events

What specific analytics would you like me to show you?`
  }

  const handleHelpCommand = (message: string): string => {
    const lowerMessage = message.toLowerCase()
    
    if (lowerMessage.includes('workflow') || lowerMessage.includes('automation')) {
      return `🔧 **Workflow Help Guide**

**Getting Started:**
1. Go to Workflows → New Workflow
2. Drag nodes from the toolbar to the canvas
3. Connect nodes to create your automation flow
4. Configure each node's settings
5. Test and activate your workflow

**Node Types:**
🔹 **Triggers:** Webhook, Schedule, Form submission
🔹 **Actions:** Email, API calls, Database operations
🔹 **Logic:** Conditions, Delays, Loops
🔹 **Integrations:** Calendar, CRM, Payment systems

**Pro Tips:**
- Start with simple workflows and add complexity gradually
- Use conditions to create smart branching logic
- Test workflows with sample data before going live
- Monitor performance in the Analytics section

Need help with a specific workflow type? Just ask!`
    }
    
    if (lowerMessage.includes('calendar') || lowerMessage.includes('booking')) {
      return `📅 **Calendar Help Guide**

**Creating Events:**
1. Go to Calendar → New Event
2. Fill in event details (title, time, attendees)
3. Set reminders and notifications
4. Save and share with attendees

**Booking Pages:**
1. Go to Booking Pages → New Page
2. Configure availability and duration
3. Customize booking form and branding
4. Share your booking link with clients

**Smart Features:**
- AI-powered scheduling optimization
- Automatic conflict detection
- Timezone handling for global teams
- Integration with popular calendar apps

**Voice Commands:**
- "Schedule a meeting tomorrow at 2 PM"
- "Show my upcoming events"
- "Create a booking page for consultations"

What specific calendar feature do you need help with?`
    }
    
    return `🤖 **AI Assistant Help**

**What I Can Do:**
🔹 **Create & Manage:** Workflows, calendar events, booking pages
🔹 **Analyze:** Performance data, usage statistics, trends
🔹 **Optimize:** Suggest improvements, troubleshoot issues
🔹 **Guide:** Step-by-step instructions, best practices

**How to Talk to Me:**
- Use natural language: "Create a sales workflow"
- Ask specific questions: "Why did my workflow fail?"
- Request analysis: "Show me my calendar analytics"
- Get help: "How do I create a booking page?"

**Voice Commands:**
Click the microphone icon to use voice input for hands-free interaction.

**Quick Actions:**
- "Schedule a meeting tomorrow"
- "Create a workflow for lead nurturing"
- "Show my performance stats"
- "Help me optimize my automations"

What would you like me to help you with today?`
  }

  const handleGeneralConversation = (message: string): string => {
    const lowerMessage = message.toLowerCase()
    
    if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
      return `👋 Hello! I'm your AI automation assistant. I'm here to help you build powerful workflows, manage your calendar, and optimize your business processes.

**Quick Start Options:**
🔹 "Create a workflow" - Build custom automations
🔹 "Schedule a meeting" - Add calendar events
🔹 "Show my analytics" - View performance data
🔹 "Help me get started" - Learn the platform

What would you like to work on today?`
    }
    
    if (lowerMessage.includes('thank') || lowerMessage.includes('thanks')) {
      return `You're very welcome! I'm always here to help you automate and optimize your workflows. Feel free to ask me anything about creating automations, managing your calendar, or analyzing your data. 

Is there anything else I can help you with today? 🚀`
    }
    
    if (lowerMessage.includes('what can you do') || lowerMessage.includes('capabilities')) {
      return `🤖 **My Capabilities:**

**🔧 Workflow Automation:**
- Create custom workflows with drag-and-drop builder
- Set up triggers, actions, and conditional logic
- Integrate with external APIs and services
- Monitor and optimize workflow performance

**📅 Calendar Management:**
- Schedule meetings and events
- Create booking pages for clients
- Manage availability and time zones
- Send automated reminders

**📊 Analytics & Insights:**
- Track workflow performance and success rates
- Analyze calendar booking patterns
- Provide optimization recommendations
- Generate custom reports

**🎯 Smart Assistance:**
- Natural language command processing
- Voice input support
- Real-time data analysis
- Step-by-step guidance

I can perform real actions in your account, not just provide information. Try saying something like "Create a sales workflow" or "Schedule a team meeting tomorrow"!`
    }
    
    // Default response for unrecognized input
    return `I understand you're asking about "${message}". While I can help with many things, I specialize in:

🔹 **Workflow Creation & Management**
🔹 **Calendar & Event Scheduling** 
🔹 **Performance Analytics & Optimization**
🔹 **Platform Guidance & Support**

Try asking me something like:
- "Create a workflow for customer onboarding"
- "Schedule a meeting for next Friday"
- "Show me my workflow performance"
- "How do I set up automated emails?"

What specific task can I help you accomplish today?`
  }

  // Helper functions for parsing natural language
  const parseEventFromMessage = (message: string) => {
    const lowerMessage = message.toLowerCase()
    const now = new Date()
    
    // Determine if this should create an event
    const shouldCreate = lowerMessage.includes('schedule') || lowerMessage.includes('book') || lowerMessage.includes('create event')
    
    if (!shouldCreate) {
      return { shouldCreate: false }
    }
    
    // Extract title
    let title = 'AI Generated Meeting'
    if (lowerMessage.includes('meeting with')) {
      const match = message.match(/meeting with ([^,\n]+)/i)
      if (match) title = `Meeting with ${match[1].trim()}`
    } else if (lowerMessage.includes('call')) {
      title = 'Phone Call'
    } else if (lowerMessage.includes('demo')) {
      title = 'Product Demo'
    } else if (lowerMessage.includes('interview')) {
      title = 'Interview'
    } else if (lowerMessage.includes('consultation')) {
      title = 'Consultation'
    }
    
    // Extract timing
    let start_time = new Date(now.getTime() + 60 * 60 * 1000) // Default: 1 hour from now
    let end_time = new Date(start_time.getTime() + 60 * 60 * 1000) // Default: 1 hour duration
    
    if (lowerMessage.includes('tomorrow')) {
      start_time = new Date(now)
      start_time.setDate(start_time.getDate() + 1)
      start_time.setHours(14, 0, 0, 0) // 2 PM default
      end_time = new Date(start_time.getTime() + 60 * 60 * 1000)
    } else if (lowerMessage.includes('next week')) {
      start_time = new Date(now)
      start_time.setDate(start_time.getDate() + 7)
      start_time.setHours(14, 0, 0, 0)
      end_time = new Date(start_time.getTime() + 60 * 60 * 1000)
    } else if (lowerMessage.includes('friday')) {
      start_time = new Date(now)
      const daysUntilFriday = (5 - start_time.getDay() + 7) % 7 || 7
      start_time.setDate(start_time.getDate() + daysUntilFriday)
      start_time.setHours(15, 0, 0, 0)
      end_time = new Date(start_time.getTime() + 60 * 60 * 1000)
    }
    
    // Extract time if specified
    const timeMatch = message.match(/(\d{1,2})\s*(am|pm|:)/i)
    if (timeMatch) {
      const hour = parseInt(timeMatch[1])
      const isPM = timeMatch[2].toLowerCase().includes('pm') || timeMatch[2].includes(':')
      start_time.setHours(isPM && hour !== 12 ? hour + 12 : hour, 0, 0, 0)
      end_time = new Date(start_time.getTime() + 60 * 60 * 1000)
    }
    
    return {
      shouldCreate: true,
      title,
      description: `Created via AI assistant: "${message}"`,
      start_time: start_time.toISOString(),
      end_time: end_time.toISOString(),
      attendees: []
    }
  }

  const parseWorkflowFromMessage = (message: string) => {
    const lowerMessage = message.toLowerCase()
    
    let name = 'AI Generated Workflow'
    let type = 'general'
    let nodes: any[] = []
    let edges: any[] = []
    
    if (lowerMessage.includes('sales')) {
      name = 'Sales Automation Workflow'
      type = 'sales'
      nodes = [
        {
          id: 'trigger-1',
          type: 'trigger',
          position: { x: 100, y: 100 },
          data: { label: 'Lead Capture Form', config: { form_type: 'lead_capture' } }
        },
        {
          id: 'action-1',
          type: 'action',
          position: { x: 300, y: 100 },
          data: { label: 'Update CRM', config: { crm_action: 'create_contact' } }
        },
        {
          id: 'email-1',
          type: 'email',
          position: { x: 500, y: 100 },
          data: { label: 'Welcome Email', config: { template: 'welcome_sales' } }
        },
        {
          id: 'delay-1',
          type: 'delay',
          position: { x: 700, y: 100 },
          data: { label: '2 Day Follow-up', config: { duration: '2d' } }
        },
        {
          id: 'email-2',
          type: 'email',
          position: { x: 900, y: 100 },
          data: { label: 'Follow-up Email', config: { template: 'sales_followup' } }
        }
      ]
      edges = [
        { id: 'e1-2', source: 'trigger-1', target: 'action-1', type: 'sequence' },
        { id: 'e2-3', source: 'action-1', target: 'email-1', type: 'sequence' },
        { id: 'e3-4', source: 'email-1', target: 'delay-1', type: 'sequence' },
        { id: 'e4-5', source: 'delay-1', target: 'email-2', type: 'sequence' }
      ]
    } else if (lowerMessage.includes('onboarding') || lowerMessage.includes('customer')) {
      name = 'Customer Onboarding Workflow'
      type = 'onboarding'
      nodes = [
        {
          id: 'trigger-1',
          type: 'trigger',
          position: { x: 100, y: 100 },
          data: { label: 'New Customer Signup', config: {} }
        },
        {
          id: 'email-1',
          type: 'email',
          position: { x: 300, y: 100 },
          data: { label: 'Welcome Package', config: { template: 'onboarding_welcome' } }
        },
        {
          id: 'delay-1',
          type: 'delay',
          position: { x: 500, y: 100 },
          data: { label: '1 Day Delay', config: { duration: '1d' } }
        },
        {
          id: 'email-2',
          type: 'email',
          position: { x: 700, y: 100 },
          data: { label: 'Getting Started Guide', config: { template: 'getting_started' } }
        }
      ]
      edges = [
        { id: 'e1-2', source: 'trigger-1', target: 'email-1', type: 'sequence' },
        { id: 'e2-3', source: 'email-1', target: 'delay-1', type: 'sequence' },
        { id: 'e3-4', source: 'delay-1', target: 'email-2', type: 'sequence' }
      ]
    } else if (lowerMessage.includes('support') || lowerMessage.includes('ticket')) {
      name = 'Support Ticket Workflow'
      type = 'support'
      nodes = [
        {
          id: 'trigger-1',
          type: 'trigger',
          position: { x: 100, y: 100 },
          data: { label: 'Support Ticket Created', config: {} }
        },
        {
          id: 'condition-1',
          type: 'condition',
          position: { x: 300, y: 100 },
          data: { label: 'Priority Check', config: { condition: 'priority === "high"' } }
        },
        {
          id: 'email-1',
          type: 'email',
          position: { x: 500, y: 50 },
          data: { label: 'Urgent Alert', config: { template: 'urgent_ticket' } }
        },
        {
          id: 'email-2',
          type: 'email',
          position: { x: 500, y: 150 },
          data: { label: 'Standard Response', config: { template: 'standard_ticket' } }
        }
      ]
      edges = [
        { id: 'e1-2', source: 'trigger-1', target: 'condition-1', type: 'sequence' },
        { id: 'e2-3', source: 'condition-1', target: 'email-1', type: 'dependency', sourceHandle: 'true' },
        { id: 'e2-4', source: 'condition-1', target: 'email-2', type: 'dependency', sourceHandle: 'false' }
      ]
    } else {
      // Generic workflow
      nodes = [
        {
          id: 'trigger-1',
          type: 'trigger',
          position: { x: 100, y: 100 },
          data: { label: 'Webhook Trigger', config: {} }
        },
        {
          id: 'action-1',
          type: 'action',
          position: { x: 300, y: 100 },
          data: { label: 'Process Data', config: {} }
        },
        {
          id: 'email-1',
          type: 'email',
          position: { x: 500, y: 100 },
          data: { label: 'Send Notification', config: {} }
        }
      ]
      edges = [
        { id: 'e1-2', source: 'trigger-1', target: 'action-1', type: 'sequence' },
        { id: 'e2-3', source: 'action-1', target: 'email-1', type: 'sequence' }
      ]
    }
    
    return {
      name,
      type,
      description: `AI-generated ${type} workflow created from: "${message}"`,
      nodes,
      edges
    }
  }

  const handleSend = async () => {
    if (!message.trim() || loading) return
    
    const userMessage = message.trim()
    setMessage('')
    setLoading(true)
    
    // Add user message
    addMessage('user', userMessage)
    
    try {
      // Process the command and get AI response
      const response = await processAICommand(userMessage)
      
      // Add AI response
      addMessage('assistant', response)
      
    } catch (error) {
      console.error('AI Error:', error)
      addMessage('assistant', 'I encountered an error processing your request. Please try again or contact support if the issue persists.')
    } finally {
      setLoading(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const startVoiceRecognition = () => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition
      const recognition = new SpeechRecognition()
      
      recognition.continuous = false
      recognition.interimResults = false
      recognition.lang = 'en-US'
      
      recognition.onstart = () => {
        setIsListening(true)
      }
      
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript
        setMessage(transcript)
        setIsListening(false)
      }
      
      recognition.onerror = () => {
        setIsListening(false)
        toast.error('Voice recognition failed')
      }
      
      recognition.onend = () => {
        setIsListening(false)
      }
      
      recognition.start()
    } else {
      toast.error('Voice recognition not supported in this browser')
    }
  }

  const clearMessages = () => {
    setMessages([{
      id: '1',
      role: 'assistant',
      content: 'Hello! I\'m your AI assistant. I can help you create workflows, schedule events, analyze your data, and answer questions about your automation platform. What would you like to do today?',
      timestamp: new Date()
    }])
  }

  const quickActions = [
    {
      text: "Create a sales workflow",
      action: () => setMessage("Create a sales workflow with lead capture and follow-up emails")
    },
    {
      text: "Schedule a meeting tomorrow",
      action: () => setMessage("Schedule a team meeting tomorrow at 2 PM")
    },
    {
      text: "Show my analytics",
      action: () => setMessage("Show me my workflow performance analytics")
    },
    {
      text: "Help me get started",
      action: () => setMessage("Help me get started with workflow automation")
    }
  ]

  return (
    <>
      {/* Floating Chat Button */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            onClick={() => setIsOpen(true)}
            className="fixed bottom-6 right-6 w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center z-50 group"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <Bot className="w-7 h-7" />
            <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
              <Sparkles className="w-3 h-3 text-white" />
            </div>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 100, scale: 0.8 }}
            animate={{ 
              opacity: 1, 
              y: 0, 
              scale: 1,
              height: isMinimized ? 60 : 600
            }}
            exit={{ opacity: 0, y: 100, scale: 0.8 }}
            className="fixed bottom-6 right-6 w-96 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 z-50 overflow-hidden"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-4 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                  <Bot className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm">AI Assistant</h3>
                  <p className="text-xs opacity-90">
                    {loading ? 'Processing...' : 'Ready to help'}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <button
                  onClick={clearMessages}
                  className="p-1 hover:bg-white/20 rounded transition-colors"
                  title="Clear chat"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setIsMinimized(!isMinimized)}
                  className="p-1 hover:bg-white/20 rounded transition-colors"
                >
                  {isMinimized ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1 hover:bg-white/20 rounded transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Messages */}
            {!isMinimized && (
              <>
                <div className="h-96 overflow-y-auto p-4 space-y-4">
                  {messages.length === 1 && (
                    <div className="space-y-2 mb-4">
                      <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">Quick actions:</p>
                      {quickActions.map((action, index) => (
                        <button
                          key={index}
                          onClick={action.action}
                          className="w-full text-left p-2 text-xs bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                        >
                          {action.text}
                        </button>
                      ))}
                    </div>
                  )}

                  {messages.map((msg) => (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[80%] p-3 rounded-lg ${
                          msg.role === 'user'
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white'
                        }`}
                      >
                        <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                        <p className="text-xs opacity-70 mt-1">
                          {msg.timestamp.toLocaleTimeString()}
                        </p>
                      </div>
                    </motion.div>
                  ))}
                  
                  {loading && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex justify-start"
                    >
                      <div className="bg-gray-100 dark:bg-gray-700 p-3 rounded-lg flex items-center space-x-2">
                        <Loader className="w-4 h-4 animate-spin text-blue-500" />
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          AI is thinking...
                        </span>
                      </div>
                    </motion.div>
                  )}
                  
                  <div ref={messagesEndRef} />
                </div>

                {/* Input */}
                <div className="p-4 border-t border-gray-200 dark:border-gray-700">
                  <div className="flex space-x-2">
                    <div className="flex-1 relative">
                      <textarea
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        onKeyPress={handleKeyPress}
                        placeholder="Ask me anything or give me a command..."
                        className="w-full resize-none border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 pr-10 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        rows={2}
                        disabled={loading}
                      />
                      <button
                        onClick={startVoiceRecognition}
                        disabled={loading}
                        className={`absolute right-2 top-2 p-1 rounded-lg transition-colors ${
                          isListening 
                            ? 'text-red-500 bg-red-50 dark:bg-red-900/20' 
                            : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
                        }`}
                        title="Voice input"
                      >
                        {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                      </button>
                    </div>
                    <motion.button
                      onClick={handleSend}
                      disabled={loading || !message.trim()}
                      className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white p-2 rounded-lg transition-colors flex items-center justify-center"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      {loading ? (
                        <Loader className="w-4 h-4 animate-spin" />
                      ) : (
                        <Send className="w-4 h-4" />
                      )}
                    </motion.button>
                  </div>
                  
                  <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                    Try: "Schedule a meeting", "Create a workflow", "Show analytics"
                  </div>
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}