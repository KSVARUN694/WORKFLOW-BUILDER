import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import toast from 'react-hot-toast'
import type { AnalyticsData } from '../types/workflow'

export function useAnalytics() {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()

  useEffect(() => {
    if (user) {
      fetchAnalytics()
    }
  }, [user])

  const fetchAnalytics = async () => {
    try {
      // Fetch execution statistics
      const { data: executions, error: executionsError } = await supabase
        .from('workflow_executions')
        .select(`
          *,
          workflows!inner(user_id, name)
        `)
        .eq('workflows.user_id', user?.id)

      if (executionsError) throw executionsError

      // Calculate analytics
      const totalExecutions = executions?.length || 0
      const successfulExecutions = executions?.filter(e => e.status === 'completed').length || 0
      const failedExecutions = executions?.filter(e => e.status === 'failed').length || 0
      
      const successRate = totalExecutions > 0 ? (successfulExecutions / totalExecutions) * 100 : 0
      const failureRate = totalExecutions > 0 ? (failedExecutions / totalExecutions) * 100 : 0

      // Calculate average duration
      const completedExecutions = executions?.filter(e => e.status === 'completed' && e.duration_ms) || []
      const avgDuration = completedExecutions.length > 0 
        ? completedExecutions.reduce((sum, e) => sum + (e.duration_ms || 0), 0) / completedExecutions.length
        : 0

      // Group by workflow for performance metrics
      const workflowPerformance = Object.values(
        executions?.reduce((acc: any, execution) => {
          const workflowId = execution.workflow_id
          if (!acc[workflowId]) {
            acc[workflowId] = {
              workflow_id: workflowId,
              workflow_name: execution.workflows?.name || 'Unknown',
              execution_count: 0,
              successful_count: 0,
              total_duration: 0,
              completed_count: 0
            }
          }
          acc[workflowId].execution_count++
          if (execution.status === 'completed') {
            acc[workflowId].successful_count++
            acc[workflowId].completed_count++
            acc[workflowId].total_duration += execution.duration_ms || 0
          }
          return acc
        }, {}) || {}
      ).map((workflow: any) => ({
        workflow_id: workflow.workflow_id,
        workflow_name: workflow.workflow_name,
        execution_count: workflow.execution_count,
        success_rate: workflow.execution_count > 0 ? (workflow.successful_count / workflow.execution_count) * 100 : 0,
        avg_duration_ms: workflow.completed_count > 0 ? workflow.total_duration / workflow.completed_count : 0
      }))

      // Create timeline data (last 30 days)
      const thirtyDaysAgo = new Date()
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
      
      const timelineData = []
      for (let i = 0; i < 30; i++) {
        const date = new Date(thirtyDaysAgo)
        date.setDate(date.getDate() + i)
        const dateStr = date.toISOString().split('T')[0]
        
        const dayExecutions = executions?.filter(e => 
          e.started_at.split('T')[0] === dateStr
        ) || []
        
        timelineData.push({
          date: dateStr,
          successful: dayExecutions.filter(e => e.status === 'completed').length,
          failed: dayExecutions.filter(e => e.status === 'failed').length
        })
      }

      // Mock node usage data (would be calculated from actual workflow nodes)
      const nodeUsage = [
        { node_type: 'webhook', usage_count: 45, success_rate: 95 },
        { node_type: 'email', usage_count: 38, success_rate: 98 },
        { node_type: 'condition', usage_count: 32, success_rate: 100 },
        { node_type: 'delay', usage_count: 28, success_rate: 100 },
        { node_type: 'api', usage_count: 22, success_rate: 87 },
        { node_type: 'database', usage_count: 15, success_rate: 92 }
      ]

      const analyticsData: AnalyticsData = {
        execution_stats: {
          total_executions: totalExecutions,
          success_rate: successRate,
          failure_rate: failureRate,
          avg_duration_ms: avgDuration
        },
        node_usage: nodeUsage,
        workflow_performance: workflowPerformance,
        execution_timeline: timelineData
      }

      setAnalytics(analyticsData)
    } catch (error) {
      console.error('Error fetching analytics:', error)
      toast.error('Failed to fetch analytics data')
    } finally {
      setLoading(false)
    }
  }

  return {
    analytics,
    loading,
    fetchAnalytics
  }
}