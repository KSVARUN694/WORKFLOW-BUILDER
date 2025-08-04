import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Brain, Send, Mic, Sparkles, Lightbulb, TrendingUp, Zap } from 'lucide-react'

export function AIAssistant() {
  const [message, setMessage] = useState('')
  const [isListening, setIsListening] = useState(false)

  const suggestions = [
    {
      icon: Lightbulb,
      title: 'Optimize my sales workflow',
      description: 'Get AI suggestions to improve conversion rates'
    },
    {
      icon: TrendingUp,
      title: 'Analyze booking patterns',
      description: 'Understand your calendar performance'
    },
    {
      icon: Zap,
      title: 'Create automation from voice',
      description: 'Describe your process and I\'ll build it'
    }
  ]

  const insights = [
    {
      type: 'optimization',
      title: 'Workflow Performance Alert',
      description: 'Your "Lead Nurturing" workflow has a 23% higher success rate when emails are sent on Tuesdays.',
      confidence: 92
    },
    {
      type: 'prediction',
      title: 'Booking Forecast',
      description: 'Based on current trends, you\'ll likely receive 15-20 new bookings this week.',
      confidence: 87
    }
  ]

  return (
    <div className="p-6 space-y-6 max-w-4xl mx-auto">
      <div className="text-center">
        <motion.div
          className="w-20 h-20 bg-gradient-to-br from-purple-600 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4"
          animate={{ rotate: [0, 5, -5, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        >
          <Brain className="w-10 h-10 text-white" />
        </motion.div>
        
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          AI Assistant
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Your intelligent automation companion powered by advanced AI
        </p>
      </div>

      {/* Chat Interface */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-blue-500 rounded-lg flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white">
                AI Chat
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Ask me anything about your workflows and automations
              </p>
            </div>
          </div>
        </div>

        <div className="p-6 min-h-[300px] max-h-[400px] overflow-y-auto">
          <div className="space-y-4">
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-blue-500 rounded-lg flex items-center justify-center">
                <Brain className="w-4 h-4 text-white" />
              </div>
              <div className="bg-gray-100 dark:bg-gray-700 rounded-lg p-3 max-w-md">
                <p className="text-gray-900 dark:text-white text-sm">
                  Hello! I'm your AI assistant. I can help you optimize workflows, analyze performance, and create automations. What would you like to work on today?
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-3">
            <div className="flex-1 relative">
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Ask me anything about your workflows..."
                className="w-full px-4 py-3 pr-12 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              />
              <button
                onClick={() => setIsListening(!isListening)}
                className={`absolute right-3 top-1/2 transform -translate-y-1/2 p-1 rounded-lg transition-colors ${
                  isListening 
                    ? 'text-red-500 bg-red-50 dark:bg-red-900/20' 
                    : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
                }`}
              >
                <Mic className="w-4 h-4" />
              </button>
            </div>
            
            <motion.button
              className="bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-lg transition-colors"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Send className="w-4 h-4" />
            </motion.button>
          </div>
        </div>
      </div>

      {/* Quick Suggestions */}
      <div>
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {suggestions.map((suggestion, index) => {
            const Icon = suggestion.icon
            return (
              <motion.button
                key={index}
                className="p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-all text-left group"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.02, y: -4 }}
              >
                <div className="flex items-center space-x-3 mb-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-purple-100 to-blue-100 dark:from-purple-900 dark:to-blue-900 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Icon className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                  </div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    {suggestion.title}
                  </h3>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {suggestion.description}
                </p>
              </motion.button>
            )
          })}
        </div>
      </div>

      {/* AI Insights */}
      <div>
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
          AI Insights
        </h2>
        <div className="space-y-4">
          {insights.map((insight, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      {insight.title}
                    </h3>
                    <span className="px-2 py-1 bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 text-xs font-medium rounded-full">
                      {insight.confidence}% confidence
                    </span>
                  </div>
                  <p className="text-gray-600 dark:text-gray-400">
                    {insight.description}
                  </p>
                </div>
                
                <div className="w-12 h-12 bg-gradient-to-br from-purple-100 to-blue-100 dark:from-purple-900 dark:to-blue-900 rounded-lg flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}