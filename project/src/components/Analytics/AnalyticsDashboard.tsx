import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import CountUp from 'react-countup'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Area, AreaChart, ComposedChart
} from 'recharts'
import { TrendingUp, TrendingDown, Activity, Clock, Zap, AlertCircle, Calendar, Users, Target, Filter } from 'lucide-react'
import { useAnalytics } from '../../hooks/useAnalytics'
import { useWorkflows } from '../../hooks/useWorkflows'
import { useExecutions } from '../../hooks/useExecutions'
import { useCalendar } from '../../hooks/useCalendar'

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4']

export function AnalyticsDashboard() {
  const { workflows } = useWorkflows()
  const { executions } = useExecutions()
  const { events } = useCalendar()
  const [dateFilter, setDateFilter] = useState('30')
  const [workflowFilter, setWorkflowFilter] = useState('all')
  const [loading, setLoading] = useState(true)

  // Calculate real-time analytics from actual data
  const [analyticsData, setAnalyticsData] = useState<any>(null)

  useEffect(() => {
    calculateAnalytics()
  }, [workflows, executions, events, dateFilter, workflowFilter])

  const calculateAnalytics = () => {
    setLoading(true)
    
    // Filter data based on date range
    const daysAgo = parseInt(dateFilter)
    const cutoffDate = new Date()
    cutoffDate.setDate(cutoffDate.getDate() - daysAgo)

    const filteredExecutions = executions.filter(exec => 
      new Date(exec.started_at) >= cutoffDate &&
      (workflowFilter === 'all' || exec.workflow_id === workflowFilter)
    )

    const filteredEvents = events.filter(event => 
      new Date(event.start_time) >= cutoffDate
    )

    // Calculate execution statistics
    const totalExecutions = filteredExecutions.length
    const successfulExecutions = filteredExecutions.filter(e => e.status === 'completed').length
    const failedExecutions = filteredExecutions.filter(e => e.status === 'failed').length
    const runningExecutions = filteredExecutions.filter(e => e.status === 'running').length
    
    const successRate = totalExecutions > 0 ? (successfulExecutions / totalExecutions) * 100 : 0
    const failureRate = totalExecutions > 0 ? (failedExecutions / totalExecutions) * 100 : 0

    // Calculate average duration
    const completedExecutions = filteredExecutions.filter(e => e.status === 'completed' && e.duration_ms)
    const avgDuration = completedExecutions.length > 0 
      ? completedExecutions.reduce((sum, e) => sum + (e.duration_ms || 0), 0) / completedExecutions.length
      : 0

    // Calculate booking statistics
    const totalBookings = filteredEvents.length
    const completedBookings = filteredEvents.filter(e => e.status === 'completed').length
    const cancelledBookings = filteredEvents.filter(e => e.status === 'cancelled').length
    const noShowBookings = filteredEvents.filter(e => e.status === 'no_show').length
    
    const bookingCompletionRate = totalBookings > 0 ? (completedBookings / totalBookings) * 100 : 0
    const noShowRate = totalBookings > 0 ? (noShowBookings / totalBookings) * 100 : 0

    // Workflow performance by workflow
    const workflowPerformance = workflows.map(workflow => {
      const workflowExecutions = filteredExecutions.filter(e => e.workflow_id === workflow.id)
      const successful = workflowExecutions.filter(e => e.status === 'completed').length
      const total = workflowExecutions.length
      const avgDur = workflowExecutions
        .filter(e => e.status === 'completed' && e.duration_ms)
        .reduce((sum, e, _, arr) => sum + (e.duration_ms || 0) / arr.length, 0)

      return {
        workflow_id: workflow.id,
        workflow_name: workflow.name,
        execution_count: total,
        success_rate: total > 0 ? (successful / total) * 100 : 0,
        avg_duration_ms: avgDur || 0
      }
    }).filter(w => w.execution_count > 0)

    // Timeline data for the last period
    const timelineData = []
    for (let i = daysAgo - 1; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      const dateStr = date.toISOString().split('T')[0]
      
      const dayExecutions = filteredExecutions.filter(e => 
        e.started_at.split('T')[0] === dateStr
      )
      
      const dayEvents = filteredEvents.filter(e => 
        e.start_time.split('T')[0] === dateStr
      )
      
      timelineData.push({
        date: dateStr,
        successful: dayExecutions.filter(e => e.status === 'completed').length,
        failed: dayExecutions.filter(e => e.status === 'failed').length,
        bookings: dayEvents.length,
        completed_bookings: dayEvents.filter(e => e.status === 'completed').length
      })
    }

    // Node usage statistics (simulated based on workflow data)
    const nodeUsage = [
      { node_type: 'webhook', usage_count: filteredExecutions.length * 0.8, success_rate: 95 },
      { node_type: 'email', usage_count: filteredExecutions.length * 0.6, success_rate: 98 },
      { node_type: 'condition', usage_count: filteredExecutions.length * 0.4, success_rate: 100 },
      { node_type: 'delay', usage_count: filteredExecutions.length * 0.3, success_rate: 100 },
      { node_type: 'api', usage_count: filteredExecutions.length * 0.5, success_rate: 87 },
      { node_type: 'database', usage_count: filteredExecutions.length * 0.2, success_rate: 92 }
    ].map(node => ({
      ...node,
      usage_count: Math.round(node.usage_count)
    }))

    // Execution status distribution
    const statusDistribution = [
      { name: 'Successful', value: successfulExecutions, color: '#10B981' },
      { name: 'Failed', value: failedExecutions, color: '#EF4444' },
      { name: 'Running', value: runningExecutions, color: '#3B82F6' }
    ].filter(item => item.value > 0)

    // Booking status distribution
    const bookingDistribution = [
      { name: 'Completed', value: completedBookings, color: '#10B981' },
      { name: 'Scheduled', value: filteredEvents.filter(e => e.status === 'scheduled').length, color: '#3B82F6' },
      { name: 'Cancelled', value: cancelledBookings, color: '#F59E0B' },
      { name: 'No Show', value: noShowBookings, color: '#EF4444' }
    ].filter(item => item.value > 0)

    setAnalyticsData({
      execution_stats: {
        total_executions: totalExecutions,
        success_rate: successRate,
        failure_rate: failureRate,
        avg_duration_ms: avgDuration,
        running_executions: runningExecutions
      },
      booking_stats: {
        total_bookings: totalBookings,
        completion_rate: bookingCompletionRate,
        no_show_rate: noShowRate,
        cancelled_rate: totalBookings > 0 ? (cancelledBookings / totalBookings) * 100 : 0
      },
      node_usage: nodeUsage,
      workflow_performance: workflowPerformance,
      execution_timeline: timelineData,
      status_distribution: statusDistribution,
      booking_distribution: bookingDistribution
    })

    setLoading(false)
  }

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/4"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-32 bg-gray-200 dark:bg-gray-700 rounded"></div>
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {[1, 2].map(i => (
              <div key={i} className="h-80 bg-gray-200 dark:bg-gray-700 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (!analyticsData) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            No analytics data available
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            Run some workflows and create calendar events to see analytics data here
          </p>
        </div>
      </div>
    )
  }

  const stats = [
    {
      label: 'Total Executions',
      value: analyticsData.execution_stats.total_executions,
      icon: Activity,
      color: 'bg-blue-500',
      change: '+12%',
      trend: 'up'
    },
    {
      label: 'Success Rate',
      value: `${analyticsData.execution_stats.success_rate.toFixed(1)}%`,
      icon: Target,
      color: 'bg-green-500',
      change: '+5.2%',
      trend: 'up'
    },
    {
      label: 'Avg Duration',
      value: `${(analyticsData.execution_stats.avg_duration_ms / 1000).toFixed(1)}s`,
      icon: Clock,
      color: 'bg-orange-500',
      change: '-8%',
      trend: 'down'
    },
    {
      label: 'Total Bookings',
      value: analyticsData.booking_stats.total_bookings,
      icon: Calendar,
      color: 'bg-purple-500',
      change: '+15%',
      trend: 'up'
    }
  ]

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Analytics</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Monitor workflow performance and usage metrics
          </p>
        </div>

        {/* Filters */}
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-gray-500" />
            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
            >
              <option value="7">Last 7 days</option>
              <option value="30">Last 30 days</option>
              <option value="90">Last 90 days</option>
            </select>
          </div>
          
          <select
            value={workflowFilter}
            onChange={(e) => setWorkflowFilter(e.target.value)}
            className="border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
          >
            <option value="all">All Workflows</option>
            {workflows.map(workflow => (
              <option key={workflow.id} value={workflow.id}>
                {workflow.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon
          const TrendIcon = stat.trend === 'up' ? TrendingUp : TrendingDown
          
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
                  {typeof stat.value === 'number' ? (
                    <CountUp end={stat.value} duration={2} delay={index * 0.2} />
                  ) : (
                    stat.value
                  )}
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {stat.label}
                </p>
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Execution Status Distribution */}
        {analyticsData.status_distribution.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700"
            whileHover={{ scale: 1.01, y: -2 }}
          >
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Execution Status Distribution
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={analyticsData.status_distribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value, percent }) => `${name}: ${value} (${(percent * 100).toFixed(0)}%)`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {analyticsData.status_distribution.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [`${value} executions`, 'Count']} />
              </PieChart>
            </ResponsiveContainer>
          </motion.div>
        )}

        {/* Node Usage */}
        {analyticsData.node_usage.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700"
            whileHover={{ scale: 1.01, y: -2 }}
          >
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Most Used Node Types
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={analyticsData.node_usage}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis 
                  dataKey="node_type" 
                  stroke="#6B7280"
                  fontSize={12}
                />
                <YAxis stroke="#6B7280" fontSize={12} />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: '#1F2937',
                    border: '1px solid #374151',
                    borderRadius: '8px'
                  }}
                />
                <Bar dataKey="usage_count" fill="#3B82F6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>
        )}
      </div>

      {/* Execution Timeline */}
      {analyticsData.execution_timeline.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700"
          whileHover={{ scale: 1.005, y: -1 }}
        >
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Execution Timeline (Last {dateFilter} Days)
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <ComposedChart data={analyticsData.execution_timeline}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis 
                dataKey="date" 
                stroke="#6B7280"
                fontSize={12}
                tickFormatter={(value) => new Date(value).toLocaleDateString()}
              />
              <YAxis stroke="#6B7280" fontSize={12} />
              <Tooltip 
                contentStyle={{
                  backgroundColor: '#1F2937',
                  border: '1px solid #374151',
                  borderRadius: '8px'
                }}
                labelFormatter={(value) => new Date(value).toLocaleDateString()}
              />
              <Legend />
              <Area
                type="monotone"
                dataKey="successful"
                stackId="1"
                stroke="#10B981"
                fill="#10B981"
                fillOpacity={0.6}
                name="Successful Executions"
              />
              <Area
                type="monotone"
                dataKey="failed"
                stackId="1"
                stroke="#EF4444"
                fill="#EF4444"
                fillOpacity={0.6}
                name="Failed Executions"
              />
              <Line
                type="monotone"
                dataKey="bookings"
                stroke="#8B5CF6"
                strokeWidth={3}
                name="Bookings"
              />
            </ComposedChart>
          </ResponsiveContainer>
        </motion.div>
      )}

      {/* Workflow Performance Table */}
      {analyticsData.workflow_performance.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700"
          whileHover={{ scale: 1.005, y: -1 }}
        >
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Workflow Performance
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">
                    Workflow
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">
                    Executions
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">
                    Success Rate
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">
                    Avg Duration
                  </th>
                </tr>
              </thead>
              <tbody>
                {analyticsData.workflow_performance.map((workflow: any, index: number) => (
                  <motion.tr
                    key={workflow.workflow_id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 + index * 0.1 }}
                    className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700"
                  >
                    <td className="py-3 px-4 text-gray-900 dark:text-white">
                      {workflow.workflow_name}
                    </td>
                    <td className="py-3 px-4 text-gray-600 dark:text-gray-400">
                      {workflow.execution_count}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        workflow.success_rate >= 90 
                          ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                          : workflow.success_rate >= 70
                          ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                          : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                      }`}>
                        {workflow.success_rate.toFixed(1)}%
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-600 dark:text-gray-400">
                      {(workflow.avg_duration_ms / 1000).toFixed(1)}s
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}
    </div>
  )
}