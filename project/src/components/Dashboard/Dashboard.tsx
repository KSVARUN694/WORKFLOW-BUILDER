import React from 'react'
import { motion } from 'framer-motion'
import CountUp from 'react-countup'
import { 
  Plus, Workflow, Play, TrendingUp, Clock, Calendar, 
  Brain, Zap, Users, CheckCircle, AlertCircle, ArrowUp,
  ArrowDown, Activity, Target
} from 'lucide-react'
import { useWorkflows } from '../../hooks/useWorkflows'
import { useExecutions } from '../../hooks/useExecutions'
import { useCalendar } from '../../hooks/useCalendar'

interface DashboardProps {
  onCreateWorkflow: () => void
  onCreateBookingPage: () => void
}

export function Dashboard({ onCreateWorkflow, onCreateBookingPage }: DashboardProps) {
  const { workflows } = useWorkflows()
  const { executions } = useExecutions()
  const { events } = useCalendar()

  // Calculate real-time stats
  const activeWorkflows = workflows.filter(w => w.status === 'active').length
  const totalExecutions = executions.length
  const successfulExecutions = executions.filter(e => e.status === 'completed').length
  const upcomingBookings = events.filter(e => new Date(e.start_time) > new Date()).length
  const successRate = totalExecutions > 0 ? Math.round((successfulExecutions / totalExecutions) * 100) : 0

  const stats = [
    {
      label: 'Active Workflows',
      value: activeWorkflows,
      icon: Workflow,
      color: 'bg-blue-500',
      change: '+12%',
      trend: 'up' as const
    },
    {
      label: 'Total Executions',
      value: totalExecutions,
      icon: Play,
      color: 'bg-green-500',
      change: '+23%',
      trend: 'up' as const
    },
    {
      label: 'Upcoming Bookings',
      value: upcomingBookings,
      icon: Calendar,
      color: 'bg-purple-500',
      change: '+8%',
      trend: 'up' as const
    },
    {
      label: 'Success Rate',
      value: successRate,
      icon: Target,
      color: 'bg-orange-500',
      change: '+5%',
      trend: 'up' as const,
      suffix: '%'
    }
  ]

  const quickActions = [
    {
      title: 'Create Workflow',
      description: 'Build a new automation workflow',
      icon: Workflow,
      color: 'from-blue-500 to-blue-600',
      action: onCreateWorkflow
    },
    {
      title: 'New Booking Page',
      description: 'Set up calendar scheduling',
      icon: Calendar,
      color: 'from-purple-500 to-purple-600',
      action: onCreateBookingPage
    },
    {
      title: 'View Analytics',
      description: 'Check performance metrics',
      icon: TrendingUp,
      color: 'from-green-500 to-green-600',
      action: () => {
        // Use proper navigation instead of hash
        const event = new CustomEvent('navigate-to-analytics')
        window.dispatchEvent(event)
      }
    }
  ]

  // Generate recent activity from real data
  const recentActivity = [
    ...executions
      .filter(execution => {
        // Only show executions from the last 24 hours
        const executionTime = new Date(execution.started_at)
        const now = new Date()
        const timeDiff = now.getTime() - executionTime.getTime()
        return timeDiff <= 24 * 60 * 60 * 1000 // 24 hours in milliseconds
      })
      .slice(0, 3)
      .map(execution => {
      const workflow = workflows.find(w => w.id === execution.workflow_id)
      return {
        type: 'workflow_executed',
        title: `${workflow?.name || 'Workflow'} ${execution.status === 'completed' ? 'completed' : 'failed'}`,
        time: new Date(execution.started_at).toLocaleString(),
        status: execution.status === 'completed' ? 'success' : 'error',
        icon: execution.status === 'completed' ? CheckCircle : AlertCircle
      }
    }),
    ...events
      .filter(event => {
        // Only show upcoming events (future events)
        const eventTime = new Date(event.start_time)
        const now = new Date()
        return eventTime > now
      })
      .slice(0, 2)
      .map(event => ({
      type: 'booking_created',
      title: `Upcoming: ${event.title}`,
      time: new Date(event.start_time).toLocaleString(),
      status: 'info',
      icon: Calendar
    }))
  ].slice(0, 5)

  return (
    <div className="p-6 space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <motion.h1 
            className="text-3xl font-bold text-gray-900 dark:text-white"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            Welcome back! 👋
          </motion.h1>
          <motion.p 
            className="text-gray-600 dark:text-gray-400 mt-1"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            Here's what's happening with your automations today.
          </motion.p>
        </div>
        
        <motion.button
          onClick={onCreateWorkflow}
          className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 py-3 rounded-lg font-semibold flex items-center space-x-2 transition-all shadow-lg hover:shadow-xl"
          whileHover={{ scale: 1.05, y: -2 }}
          whileTap={{ scale: 0.95 }}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <Plus className="w-5 h-5" />
          <span>Create Workflow</span>
        </motion.button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon
          const TrendIcon = stat.trend === 'up' ? ArrowUp : ArrowDown
          
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-all duration-200"
              whileHover={{ scale: 1.02, y: -4 }}
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`${stat.color} p-3 rounded-lg`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <div className={`flex items-center space-x-1 text-sm font-medium ${
                  stat.trend === 'up' ? 'text-green-600' : 'text-red-600'
                }`}>
                  <TrendIcon className="w-4 h-4" />
                  <span>{stat.change}</span>
                </div>
              </div>
              
              <div>
                <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                  <CountUp end={stat.value} duration={2} delay={index * 0.2} />
                  {stat.suffix && <span>{stat.suffix}</span>}
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {stat.label}
                </p>
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((action, index) => {
            const Icon = action.icon
            
            return (
              <motion.button
                key={action.title}
                onClick={action.action}
                className="p-6 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-all duration-200 text-left group"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 + index * 0.1 }}
                whileHover={{ scale: 1.02, y: -4 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className={`w-12 h-12 bg-gradient-to-r ${action.color} rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                  {action.title}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {action.description}
                </p>
              </motion.button>
            )
          })}
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Workflows */}
        <div className="lg:col-span-2">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                Recent Workflows
              </h2>
              <button className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 text-sm font-medium">
                View all
              </button>
            </div>
            
            {workflows.length === 0 ? (
              <div className="text-center py-12">
                <Workflow className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  No workflows yet
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  Get started by creating your first automation workflow
                </p>
                <button
                  onClick={onCreateWorkflow}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
                >
                  Create Workflow
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {workflows.slice(0, 5).map((workflow, index) => (
                  <motion.div
                    key={workflow.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors group"
                    whileHover={{ scale: 1.01, x: 4 }}
                  >
                    <div className="flex items-center space-x-4">
                      <div className={`w-3 h-3 rounded-full ${
                        workflow.status === 'active' ? 'bg-green-500' :
                        workflow.status === 'error' ? 'bg-red-500' :
                        workflow.status === 'paused' ? 'bg-yellow-500' : 'bg-gray-500'
                      }`} />
                      <div>
                        <h3 className="font-medium text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                          {workflow.name}
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {workflow.description || 'No description'}
                        </p>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {executions.filter(e => e.workflow_id === workflow.id).length} runs
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {new Date(workflow.updated_at).toLocaleDateString()}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Activity Feed */}
        <div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
              Recent Activity
            </h2>
            
            {recentActivity.length === 0 ? (
              <div className="text-center py-8">
                <Activity className="w-8 h-8 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-500 dark:text-gray-400 text-sm">
                  No recent activity
                </p>
              </div>
            ) : (
            <div className="space-y-4">
              {recentActivity.map((activity, index) => {
                const Icon = activity.icon
                
                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 + index * 0.1 }}
                    className="flex items-start space-x-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  >
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                      activity.status === 'success' ? 'bg-green-100 dark:bg-green-900' :
                      activity.status === 'error' ? 'bg-red-100 dark:bg-red-900' :
                      activity.status === 'warning' ? 'bg-orange-100 dark:bg-orange-900' :
                      'bg-blue-100 dark:bg-blue-900'
                    }`}>
                      <Icon className={`w-4 h-4 ${
                        activity.status === 'success' ? 'text-green-600 dark:text-green-400' :
                        activity.status === 'error' ? 'text-red-600 dark:text-red-400' :
                        activity.status === 'warning' ? 'text-orange-600 dark:text-orange-400' :
                        'text-blue-600 dark:text-blue-400'
                      }`} />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {activity.title}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {activity.time}
                      </p>
                    </div>
                  </motion.div>
                )
              })}
            </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}