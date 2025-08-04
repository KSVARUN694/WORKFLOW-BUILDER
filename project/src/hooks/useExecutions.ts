import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import toast from 'react-hot-toast'
import type { WorkflowExecution } from '../types/workflow'

export function useExecutions(workflowId?: string) {
  const [executions, setExecutions] = useState<WorkflowExecution[]>([])
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()

  useEffect(() => {
    if (user) {
      fetchExecutions()
    }
  }, [user, workflowId])

  const fetchExecutions = async () => {
    try {
      let query = supabase
        .from('workflow_executions')
        .select(`
          *,
          workflows!inner(user_id)
        `)
        .eq('workflows.user_id', user?.id)
        .order('started_at', { ascending: false })

      if (workflowId) {
        query = query.eq('workflow_id', workflowId)
      }

      const { data, error } = await query

      if (error) throw error
      setExecutions(data || [])
    } catch (error) {
      console.error('Error fetching executions:', error)
      toast.error('Failed to fetch executions')
    } finally {
      setLoading(false)
    }
  }

  const createExecution = async (workflowId: string, triggeredBy: 'manual' | 'webhook' | 'schedule' = 'manual') => {
    try {
      const { data, error } = await supabase
        .from('workflow_executions')
        .insert({
          workflow_id: workflowId,
          status: 'running',
          execution_data: {
            nodes_executed: [],
            outputs: {},
            errors: []
          },
          triggered_by: triggeredBy
        })
        .select()
        .single()

      if (error) throw error
      setExecutions(prev => [data, ...prev])
      toast.success('Workflow execution started')
      return data
    } catch (error) {
      console.error('Error creating execution:', error)
      toast.error('Failed to start workflow execution')
      throw error
    }
  }

  const updateExecution = async (
    executionId: string, 
    updates: Partial<WorkflowExecution>
  ) => {
    try {
      const { data, error } = await supabase
        .from('workflow_executions')
        .update(updates)
        .eq('id', executionId)
        .select()
        .single()

      if (error) throw error
      setExecutions(prev => prev.map(e => e.id === executionId ? data : e))
      return data
    } catch (error) {
      console.error('Error updating execution:', error)
      throw error
    }
  }

  const rerunExecution = async (execution: WorkflowExecution) => {
    try {
      const newExecution = await createExecution(execution.workflow_id, 'manual')
      toast.success('Workflow re-execution started')
      return newExecution
    } catch (error) {
      console.error('Error re-running execution:', error)
      toast.error('Failed to re-run workflow')
      throw error
    }
  }

  return {
    executions,
    loading,
    fetchExecutions,
    createExecution,
    updateExecution,
    rerunExecution
  }
}