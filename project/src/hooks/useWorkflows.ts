import { useState, useEffect } from 'react'
import { supabase, Tables } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import toast from 'react-hot-toast'
import type { WorkflowNode, WorkflowEdge } from '../types/workflow'

export function useWorkflows() {
  const [workflows, setWorkflows] = useState<Tables<'workflows'>[]>([])
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()

  useEffect(() => {
    if (user) {
      fetchWorkflows()
      // Set up real-time subscription
      const subscription = supabase
        .channel('workflows')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'workflows' }, () => {
          fetchWorkflows()
        })
        .subscribe()

      return () => {
        subscription.unsubscribe()
      }
    }
  }, [user])

  const fetchWorkflows = async () => {
    try {
      const { data, error } = await supabase
        .from('workflows')
        .select('*')
        .eq('user_id', user?.id)
        .order('updated_at', { ascending: false })

      if (error) throw error
      setWorkflows(data || [])
    } catch (error) {
      console.error('Error fetching workflows:', error)
      toast.error('Failed to fetch workflows')
    } finally {
      setLoading(false)
    }
  }

  const createWorkflow = async (workflow: {
    name: string
    description?: string
    nodes?: WorkflowNode[]
    edges?: WorkflowEdge[]
    status?: 'draft' | 'active' | 'paused' | 'error'
  }) => {
    try {
      const { data, error } = await supabase
        .from('workflows')
        .insert({
          ...workflow,
          user_id: user?.id!,
          nodes: workflow.nodes || [],
          edges: workflow.edges || [],
          status: workflow.status || 'draft'
        })
        .select()
        .single()

      if (error) throw error
      setWorkflows(prev => [data, ...prev])
      toast.success('Workflow created successfully')
      return data
    } catch (error) {
      console.error('Error creating workflow:', error)
      toast.error('Failed to create workflow')
      throw error
    }
  }

  const createFromTemplate = async (template: any) => {
    try {
      const { data, error } = await supabase
        .from('workflows')
        .insert({
          name: `${template.name} (Copy)`,
          description: template.description,
          nodes: template.workflow_data.nodes,
          edges: template.workflow_data.edges,
          user_id: user?.id!,
          status: 'draft'
        })
        .select()
        .single()

      if (error) throw error
      setWorkflows(prev => [data, ...prev])
      toast.success('Template imported successfully')
      return data
    } catch (error) {
      console.error('Error creating from template:', error)
      toast.error('Failed to import template')
      throw error
    }
  }
  const updateWorkflow = async (id: string, updates: Partial<Tables<'workflows'>>) => {
    try {
      const { data, error } = await supabase
        .from('workflows')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      setWorkflows(prev => prev.map(w => w.id === id ? data : w))
      toast.success('Workflow updated successfully')
      return data
    } catch (error) {
      console.error('Error updating workflow:', error)
      toast.error('Failed to update workflow')
      throw error
    }
  }

  const deleteWorkflow = async (id: string) => {
    try {
      const { error } = await supabase
        .from('workflows')
        .delete()
        .eq('id', id)

      if (error) throw error
      setWorkflows(prev => prev.filter(w => w.id !== id))
      toast.success('Workflow deleted successfully')
    } catch (error) {
      console.error('Error deleting workflow:', error)
      toast.error('Failed to delete workflow')
      throw error
    }
  }

  return {
    workflows,
    loading,
    fetchWorkflows,
    createWorkflow,
    createFromTemplate,
    updateWorkflow,
    deleteWorkflow
  }
}