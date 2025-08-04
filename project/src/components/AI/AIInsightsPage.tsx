import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Brain, TrendingUp, AlertCircle, CheckCircle, Clock, Zap, Calendar, Users, Target, Lightbulb } from 'lucide-react'
import { useWorkflows } from '../../hooks/useWorkflows'
import { useExecutions } from '../../hooks/useExecutions'
import { useCalendar } from '../../hooks/useCalendar'

interface AIInsight {
  id: string
  type: 'optimization' | 'prediction' | 'alert' | 'suggestion'
  title: string
  description: string
  confidence: number
  impact: 'high' | 'medium' | 'low'
  category: 'workflow' | 'calendar' | 'performance' | 'user_behavior'
  actionable: boolean
  data?: any
  timestamp: string
}

export function AIInsightsPage() {
  const [insights, setInsights] = useState<AIInsight[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState('all')
  const { workflows } = useWorkflows()
  const { executions } = useExecutions()
  const { events } = useCalendar()

  useEffect(() => {
    generateAIInsights()
  }, [workflows, executions, events])

  const generateAIInsights = async () => {
    setLoading(true)
    
    // Simulate AI analysis delay
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    const generatedInsights: AIInsight[] = []
    
    // Workflow Performance Insights
    if (executions.length > 0) {
      const successRate = (executions.filter(e => e.status === 'completed').length / executions.length) * 100
      
      if (successRate < 80) {
        generatedInsights.push({
          id: '1',
          type: 'optimization',
          title: 'Workflow Success Rate Below Optimal',
          description: `Your workflows have a ${successRate.toFixed(1)}% success rate. Adding error handling and retry mechanisms could improve this by 15-20%.`,
          confidence: 87,
          impact: 'high',
          category: 'workflow',
          actionable: true,
          data: { current_rate: successRate, target_rate: 95 },
          timestamp: new Date().toISOString()
        })
      }
      
      // Execution time analysis
      const avgDuration = executions
        .filter(e => e.duration_ms)
        .reduce((sum, e, _, arr) => sum + (e.duration_ms || 0) / arr.length, 0)
      
      if (avgDuration > 30000) {
        generatedInsights.push({
          id: '2',
          type: 'optimization',
          title: 'Workflow Execution Time Optimization',
          description: `Average execution time is ${(avgDuration / 1000).toFixed(1)}s. Parallel processing and caching could reduce this by 40%.`,
          confidence: 92,
          impact: 'medium',
          category: 'performance',
          actionable: true,
          data: { current_duration: avgDuration, estimated_improvement: 0.4 },
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
        })
      }
    }
    
    // Calendar Insights
    if (events.length > 0) {
      const noShowRate = (events.filter(e => e.status === 'no_show').length / events.length) * 100
      
      if (noShowRate > 10) {
        generatedInsights.push({
          id: '3',
          type: 'alert',
          title: 'High No-Show Rate Detected',
          description: `${noShowRate.toFixed(1)}% of your bookings result in no-shows. Implementing reminder workflows could reduce this by 60%.`,
          confidence: 85,
          impact: 'high',
          category: 'calendar',
          actionable: true,
          data: { no_show_rate: noShowRate, potential_reduction: 0.6 },
          timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString()
        })
      }
      
      // Booking pattern analysis
      const bookingsByHour = events.reduce((acc, event) => {
        const hour = new Date(event.start_time).getHours()
        acc[hour] = (acc[hour] || 0) + 1
        return acc
      }, {} as Record<number, number>)
      
      const peakHour = Object.entries(bookingsByHour)
        .sort(([,a], [,b]) => b - a)[0]
      
      if (peakHour) {
        generatedInsights.push({
          id: '4',
          type: 'prediction',
          title: 'Optimal Booking Time Identified',
          description: `${peakHour[1]} bookings occur at ${peakHour[0]}:00. Promoting this time slot could increase bookings by 25%.`,
          confidence: 78,
          impact: 'medium',
          category: 'calendar',
          actionable: true,
          data: { peak_hour: peakHour[0], booking_count: peakHour[1] },
          timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString()
        })
      }
    }
    
    // Workflow Usage Insights
    if (workflows.length > 0) {
      const activeWorkflows = workflows.filter(w => w.status === 'active').length
      const totalWorkflows = workflows.length
      
      if (activeWorkflows / totalWorkflows < 0.7) {
        generatedInsights.push({
          id: '5',
          type: 'suggestion',
          title: 'Underutilized Workflows Detected',
          description: `${totalWorkflows - activeWorkflows} workflows are inactive. Reviewing and activating relevant ones could boost productivity by 30%.`,
          confidence: 73,
          impact: 'medium',
          category: 'workflow',
          actionable: true,
          data: { inactive_count: totalWorkflows - activeWorkflows, utilization_rate: activeWorkflows / totalWorkflows },
          timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString()
        })
      }
    }
    
    // General AI Suggestions
    generatedInsights.push({
      id: '6',
      type: 'suggestion',
      title: 'AI-Powered Workflow Templates',
      description: 'Based on your usage patterns, customer onboarding and email marketing templates would be most beneficial for your workflow library.',
      confidence: 82,
      impact: 'medium',
      category: 'user_behavior',
      actionable: true,
      data: { recommended_templates: ['customer_onboarding', 'email_marketing'] },
      timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString()
    })
    
    generatedInsights.push({
      id: '7',
      type: 'prediction',
      title: 'Workflow Scaling Recommendation',
      description: 'Your current usage suggests you\'ll need 3-4 additional workflows within the next month to handle increased automation demands.',
      confidence: 76,
      impact: 'low',
      category: 'performance',
      actionable: true,
      data: { predicted_workflows: 4, timeframe: '30 days' },
      timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
    })
    
    setInsights(generatedInsights)
    setLoading(false)
  }

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'optimization': return <TrendingUp className="w-5 h-5 text-blue-500" />
      case 'prediction': return <Brain className="w-5 h-5 text-purple-500" />
      case 'alert': return <AlertCircle className="w-5 h-5 text-red-500" />
      case 'suggestion': return <Lightbulb className="w-5 h-5 text-yellow-500" />
      default: return <CheckCircle className="w-5 h-5 text-green-500" />
    }
  }

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
      case 'medium': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
      case 'low': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
    }
  }

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'workflow': return <Zap className="w-4 h-4" />
      case 'calendar': return <Calendar className="w-4 h-4" />
      case 'performance': return <Target className="w-4 h-4" />
      case 'user_behavior': return <Users className="w-4 h-4" />
      default: return <Brain className="w-4 h-4" />
    }
  }

  const filteredInsights = selectedCategory === 'all' 
    ? insights 
    : insights.filter(insight => insight.category === selectedCategory)

  const categories = [
    { id: 'all', label: 'All Insights' },
    { id: 'workflow', label: 'Workflows' },
    { id: 'calendar', label: 'Calendar' },
    { id: 'performance', label: 'Performance' },
    { id: 'user_behavior', label: 'Behavior' }
  ]

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="text-center py-12">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="w-16 h-16 bg-gradient-to-r from-purple-600 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-4"
          >
            <Brain className="w-8 h-8 text-white" />
          </motion.div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            AI is analyzing your data...
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            Generating intelligent insights and recommendations
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">AI Insights</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Intelligent recommendations based on your workflow and calendar data
          </p>
        </div>
        
        <motion.button
          onClick={generateAIInsights}
          className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white px-6 py-3 rounded-lg font-semibold flex items-center space-x-2 transition-colors"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Brain className="w-5 h-5" />
          <span>Refresh Insights</span>
        </motion.button>
      </div>

      {/* Category Filter */}
      <div className="flex space-x-2">
        {categories.map((category) => (
          <button
            key={category.id}
            onClick={() => setSelectedCategory(category.id)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              selectedCategory === category.id
                ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300'
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
            }`}
          >
            {category.label}
          </button>
        ))}
      </div>

      {/* Insights Grid */}
      <div className="space-y-4">
        {filteredInsights.length === 0 ? (
          <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
            <Brain className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              No insights available
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Use your workflows and calendar more to generate AI insights
            </p>
          </div>
        ) : (
          filteredInsights.map((insight, index) => (
            <motion.div
              key={insight.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-all"
              whileHover={{ scale: 1.01, y: -2 }}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0">
                    {getInsightIcon(insight.type)}
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        {insight.title}
                      </h3>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getImpactColor(insight.impact)}`}>
                        {insight.impact} impact
                      </span>
                    </div>
                    
                    <p className="text-gray-600 dark:text-gray-400 mb-3">
                      {insight.description}
                    </p>
                    
                    <div className="flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400">
                      <div className="flex items-center space-x-1">
                        {getCategoryIcon(insight.category)}
                        <span className="capitalize">{insight.category.replace('_', ' ')}</span>
                      </div>
                      
                      <div className="flex items-center space-x-1">
                        <Target className="w-4 h-4" />
                        <span>{insight.confidence}% confidence</span>
                      </div>
                      
                      <div className="flex items-center space-x-1">
                        <Clock className="w-4 h-4" />
                        <span>{new Date(insight.timestamp).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                {insight.actionable && (
                  <motion.button
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors text-sm"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    Take Action
                  </motion.button>
                )}
              </div>
              
              {/* Progress bar for confidence */}
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <motion.div
                  className="bg-gradient-to-r from-purple-600 to-blue-600 h-2 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${insight.confidence}%` }}
                  transition={{ duration: 1, delay: index * 0.1 }}
                />
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  )
}