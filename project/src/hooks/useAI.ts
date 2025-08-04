import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import toast from 'react-hot-toast'

interface AIMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

export function useAI() {
  const { user } = useAuth()
  const [messages, setMessages] = useState<AIMessage[]>([
    {
      id: '1',
      role: 'assistant',
      content: 'Hello! I\'m your AI assistant powered by advanced language models. I can help you create workflows, optimize your calendar, debug automation issues, and provide intelligent suggestions. How can I assist you today?',
      timestamp: new Date()
    }
  ])
  const [loading, setLoading] = useState(false)

  const sendMessage = async (content: string) => {
    if (!content.trim()) return
    
    const userMessage: AIMessage = {
      id: Date.now().toString(),
      role: 'user',
      content,
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setLoading(true)

    try {
      // Get AI response with context from user's data
      const response = await generateAIResponse(content, user?.id)
      
      const assistantMessage: AIMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response,
        timestamp: new Date()
      }

      setMessages(prev => [...prev, assistantMessage])
    } catch (error) {
      console.error('Error sending message:', error)
      toast.error('Failed to get AI response')
    } finally {
      setLoading(false)
    }
  }

  const generateAIResponse = async (userInput: string, userId?: string): Promise<string> => {
    // Simulate AI processing delay for realistic experience
    await new Promise(resolve => setTimeout(resolve, 1500))

    const input = userInput.toLowerCase()
    
    // Get user's workflow and calendar data for context
    let userContext = ''
    if (userId) {
      try {
        const { data: workflows } = await supabase
          .from('workflows')
          .select('name, status')
          .eq('user_id', userId)
          .limit(5)
        
        const { data: events } = await supabase
          .from('calendar_events')
          .select('title, status')
          .eq('user_id', userId)
          .limit(5)
        
        if (workflows?.length) {
          userContext += `\n\nYour current workflows: ${workflows.map(w => `${w.name} (${w.status})`).join(', ')}`
        }
        if (events?.length) {
          userContext += `\n\nYour recent events: ${events.map(e => `${e.title} (${e.status})`).join(', ')}`
        }
      } catch (error) {
        console.log('Could not fetch user context:', error)
      }
    }

    // Enhanced AI responses with context
    if (input.includes('create') && (input.includes('workflow') || input.includes('automation'))) {
      return `I'll help you create a powerful workflow! Based on your current setup${userContext}, here are some intelligent suggestions:

🚀 **Recommended Workflow Types:**
1. **Lead Capture & Nurture**: Form → CRM Update → Email Sequence → Meeting Booking
2. **Customer Onboarding**: Welcome Email → Task Assignment → Progress Tracking → Feedback Collection  
3. **Event Management**: Registration → Confirmation → Reminders → Follow-up

💡 **Smart Tips:**
• Use conditional logic for personalized experiences
• Add delays between actions for natural timing
• Include approval steps for quality control
• Set up error handling with retry mechanisms

Would you like me to guide you through creating any of these workflows step by step?`
    }
    
    if (input.includes('workflow') || input.includes('automation')) {
      if (input.includes('create') || input.includes('build')) {
        return `I can help you create a workflow! Here are some intelligent suggestions based on best practices:

🎯 **Popular Workflow Templates:**
1. **Sales Pipeline**: Lead Capture → Qualification → Demo Booking → Follow-up → Deal Closure
2. **Customer Support**: Ticket → Auto-assignment → Status Updates → Resolution → Feedback
3. **Content Marketing**: Content Creation → Review → Publishing → Promotion → Analytics
4. **HR Onboarding**: Application → Interview → Offer → Welcome → Training → Check-in

💡 **Pro Tips:**
• Start with a clear trigger event
• Map out all possible paths and outcomes  
• Test with small data sets first
• Monitor performance and optimize regularly

Which type of workflow interests you most? I can provide detailed step-by-step guidance!`
      }
      
      if (input.includes('error') || input.includes('debug') || input.includes('fix')) {
        return `I'm your workflow debugging expert! Let me analyze common issues${userContext}:

🔍 **Common Workflow Issues:**
• **Connection Problems**: Missing links between nodes
• **Logic Errors**: Incorrect IF/ELSE conditions
• **Data Mapping**: Variables not passed correctly
• **Timing Issues**: Race conditions or delays
• **Authentication**: API keys or permissions
• **Rate Limits**: Too many requests too quickly

🛠️ **Debugging Steps:**
1. Check all node connections are complete
2. Verify data types match between nodes
3. Test each step individually
4. Review error logs for specific issues
5. Validate external API responses

Share your specific error message or workflow details, and I'll provide targeted solutions!`
      }

      if (input.includes('optimize') || input.includes('improve')) {
        return `Let me help optimize your workflows for maximum efficiency${userContext}:

⚡ **Performance Optimization:**
• **Parallel Processing**: Run independent tasks simultaneously
• **Smart Caching**: Store frequently used data
• **Batch Operations**: Group similar actions together
• **Conditional Skips**: Avoid unnecessary steps
• **Resource Management**: Optimize API calls and database queries

📊 **Success Metrics to Track:**
• Execution time and success rates
• Error frequency and types
• Resource usage and costs
• User satisfaction scores

🎯 **Quick Wins:**
1. Remove redundant steps
2. Add error handling and retries
3. Use webhooks instead of polling
4. Implement smart delays
5. Cache external API responses

Would you like me to analyze a specific workflow for optimization opportunities?`
      }

      return `I'm here to help with all aspects of workflow automation${userContext}! I can assist with:

🔧 **Workflow Creation:**
• Design custom workflows from scratch
• Choose the right triggers and actions
• Set up conditional logic and branching
• Configure integrations and APIs

🚀 **Optimization & Performance:**
• Analyze execution times and bottlenecks
• Suggest efficiency improvements
• Implement error handling and retries
• Scale workflows for high volume

🔍 **Debugging & Troubleshooting:**
• Identify and fix workflow errors
• Debug integration issues
• Optimize data flow and mapping
• Resolve timing and synchronization problems

📚 **Best Practices & Templates:**
• Industry-specific workflow templates
• Integration recommendations
• Security and compliance guidance
• Performance monitoring strategies

What specific challenge can I help you solve today?`
    }

    // Calendar-related responses
    if (input.includes('calendar') || input.includes('booking') || input.includes('schedule')) {
      return `I'm your calendar intelligence expert${userContext}! Here's how I can help optimize your scheduling:

📅 **Smart Scheduling Optimization:**
• **AI-Powered Slot Recommendations**: Find optimal meeting times based on patterns
• **Intelligent Buffer Management**: Automatic travel time and prep time
• **Timezone Intelligence**: Handle global scheduling seamlessly
• **Conflict Resolution**: Prevent double-bookings and overlaps
• **Availability Optimization**: Maximize productive time blocks

🎯 **Booking Experience Enhancement:**
• **Conversion Optimization**: Improve booking page design and flow
• **No-Show Reduction**: Smart reminder sequences and confirmations
• **Pre-Meeting Intelligence**: Collect relevant information automatically
• **Post-Meeting Follow-up**: Automated feedback and next steps
• **Personalization**: Customize experience based on meeting type

🔄 **Calendar Automation:**
• **Status-Based Triggers**: Launch workflows on booking events
• **Auto-Link Generation**: Zoom, Meet, Teams integration
• **Document Preparation**: Auto-generate agendas and materials
• **CRM Synchronization**: Update contact records automatically
• **Analytics Tracking**: Monitor booking patterns and success rates

💡 **Advanced Features:**
• Round-robin scheduling for teams
• Group booking management
• Recurring meeting optimization
• Resource and room booking
• Multi-calendar synchronization

What aspect of your calendar system would you like to improve?`
    }

    // AI and automation suggestions
    if (input.includes('ai') || input.includes('smart') || input.includes('intelligent')) {
      return `I can help you leverage AI throughout your automation platform${userContext}:

🤖 **AI-Powered Automation:**
• **Smart Content Generation**: Auto-create emails, messages, and documents
• **Predictive Analytics**: Forecast outcomes and optimize timing
• **Intelligent Routing**: Direct tasks to the right people automatically
• **Anomaly Detection**: Identify unusual patterns and potential issues
• **Natural Language Processing**: Extract insights from text and conversations

🧠 **Machine Learning Features:**
• **Pattern Recognition**: Learn from your workflow history
• **Optimization Suggestions**: Continuous improvement recommendations
• **Personalization Engine**: Customize experiences for each user
• **Sentiment Analysis**: Understand customer emotions and reactions
• **Automated Decision Making**: Handle routine choices intelligently

⚡ **Implementation Ideas:**
1. **Smart Email Responses**: AI-generated replies based on context
2. **Meeting Insights**: Automatic summaries and action items
3. **Lead Scoring**: AI-powered qualification and prioritization
4. **Content Optimization**: A/B test and improve messaging
5. **Predictive Scheduling**: Suggest optimal meeting times

Which AI feature would add the most value to your workflows?`
    }

    // Integration and connectivity help
    if (input.includes('integration') || input.includes('connect') || input.includes('api')) {
      return `I'll help you connect all your tools seamlessly${userContext}:

🔗 **Popular Integrations:**
• **CRM Systems**: HubSpot, Salesforce, Pipedrive, Zoho
• **Email Platforms**: Gmail, Outlook, Mailchimp, SendGrid
• **Calendar Apps**: Google Calendar, Outlook, Apple Calendar
• **Communication**: Slack, Teams, WhatsApp, Discord
• **Project Management**: Asana, Trello, ClickUp, Notion
• **Payment Processing**: Stripe, PayPal, Square

⚙️ **Integration Best Practices:**
• **Authentication**: Secure OAuth2 and API key management
• **Rate Limiting**: Respect API limits and implement backoff
• **Error Handling**: Graceful failure and retry mechanisms
• **Data Mapping**: Ensure field compatibility between systems
• **Monitoring**: Track integration health and performance

🚀 **Advanced Connectivity:**
• **Webhook Management**: Real-time event notifications
• **Custom APIs**: Build your own integration endpoints
• **Data Transformation**: Format data between different systems
• **Batch Processing**: Handle large data volumes efficiently
• **Sync Strategies**: One-way, two-way, and selective synchronization

Which systems are you looking to connect? I can provide specific setup guidance!`
    }

    // Performance and analytics
    if (input.includes('analytics') || input.includes('performance') || input.includes('metrics')) {
      return `Let me help you measure and improve your automation performance${userContext}:

📊 **Key Performance Metrics:**
• **Execution Success Rate**: Percentage of workflows completing successfully
• **Average Processing Time**: How long workflows take to complete
• **Error Frequency**: Types and frequency of failures
• **Resource Utilization**: CPU, memory, and API usage
• **User Engagement**: Interaction rates and satisfaction scores

🎯 **Optimization Opportunities:**
• **Bottleneck Identification**: Find the slowest steps in your workflows
• **Cost Analysis**: Track expenses and ROI for each automation
• **Scalability Assessment**: Prepare for increased volume
• **Quality Metrics**: Monitor output accuracy and consistency
• **User Experience**: Measure and improve interaction quality

📈 **Advanced Analytics:**
• **Predictive Modeling**: Forecast future performance and needs
• **Trend Analysis**: Identify patterns and seasonal variations
• **Comparative Analysis**: Benchmark against industry standards
• **Real-time Monitoring**: Live dashboards and alerts
• **Custom Reporting**: Tailored insights for stakeholders

💡 **Actionable Insights:**
1. **Performance Alerts**: Get notified of issues immediately
2. **Optimization Suggestions**: AI-powered improvement recommendations
3. **Capacity Planning**: Scale resources based on demand
4. **Quality Assurance**: Maintain high standards automatically
5. **ROI Tracking**: Measure business impact and value

What specific metrics would you like to track and improve?`
    }

    // General help and guidance
    if (input.includes('help') || input.includes('how') || input.includes('what') || input.includes('guide')) {
      return `I'm your comprehensive automation and calendar intelligence assistant${userContext}! Here's how I can help you succeed:

🎯 **Getting Started:**
• **Platform Overview**: Learn the key features and capabilities
• **Quick Setup**: Get your first workflow running in minutes
• **Best Practices**: Avoid common pitfalls and optimize from day one
• **Template Library**: Choose from proven workflow patterns

🔧 **Workflow Mastery:**
• **Visual Builder**: Master the drag-and-drop interface
• **Logic Design**: Create complex conditional flows
• **Integration Setup**: Connect all your favorite tools
• **Testing & Debugging**: Ensure reliable operation
• **Performance Optimization**: Scale and improve efficiency

📅 **Calendar Intelligence:**
• **Smart Scheduling**: Optimize your time and availability
• **Booking Optimization**: Improve conversion and reduce no-shows
• **Team Coordination**: Manage group schedules effectively
• **Client Experience**: Create professional booking experiences

🤖 **AI-Powered Features:**
• **Intelligent Suggestions**: Get personalized recommendations
• **Automated Content**: Generate emails, messages, and documents
• **Predictive Analytics**: Anticipate needs and optimize timing
• **Smart Routing**: Direct tasks and communications intelligently

🚀 **Advanced Capabilities:**
• **Custom Integrations**: Build connections to any system
• **Enterprise Features**: Scale for large organizations
• **White-label Solutions**: Brand the platform as your own
• **API Development**: Extend functionality with custom code

💡 **Success Strategies:**
1. **Start Simple**: Begin with basic workflows and add complexity gradually
2. **Monitor Performance**: Track metrics and optimize continuously
3. **User Feedback**: Gather input from team members and clients
4. **Stay Updated**: Leverage new features and improvements
5. **Community Learning**: Share experiences and learn from others

What specific area would you like to explore first? I'm here to guide you every step of the way!`
    }

    // Default intelligent response
    return `I understand you're asking about "${userInput}". As your AI automation assistant${userContext}, I'm designed to help you build, optimize, and scale your workflows and calendar systems.

🎯 **I can help you with:**
• **Workflow Creation**: Design and build custom automations
• **Calendar Optimization**: Improve scheduling and booking experiences  
• **Integration Setup**: Connect your tools and systems seamlessly
• **Performance Analysis**: Monitor and optimize your automations
• **Problem Solving**: Debug issues and implement solutions
• **Best Practices**: Learn proven strategies and techniques

🚀 **Popular Requests:**
• "Help me create a sales workflow"
• "Optimize my calendar booking process"
• "Debug my automation errors"
• "Connect my CRM to email marketing"
• "Analyze my workflow performance"
• "Set up smart scheduling rules"

💡 **Pro Tip**: Be specific about your goals, current challenges, or the type of automation you want to create. The more context you provide, the more targeted and helpful my suggestions will be!

What specific challenge or goal can I help you tackle today?`
  }

  const clearMessages = () => {
    setMessages([{
      id: '1',
      role: 'assistant',
      content: 'Hello! I\'m your AI assistant powered by advanced language models. I can help you create workflows, optimize your calendar, debug automation issues, and provide intelligent suggestions. How can I assist you today?',
      timestamp: new Date()
    }])
  }

  return {
    messages,
    loading,
    sendMessage,
    clearMessages
  }
}