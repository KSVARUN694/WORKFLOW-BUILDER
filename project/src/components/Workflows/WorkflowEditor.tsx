import React, { useState, useCallback, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Save, Play, ArrowLeft, Settings } from 'lucide-react'
import { NodeToolbar } from './NodeToolbar'
import { AdvancedWorkflowCanvasWrapper } from './AdvancedWorkflowCanvas'
import { useWorkflows } from '../../hooks/useWorkflows'
import { useExecutions } from '../../hooks/useExecutions'
import { useSettings } from '../../hooks/useSettings'
import type { WorkflowNode, WorkflowEdge } from '../../types/workflow'
import type { Tables } from '../../lib/supabase'
import toast from 'react-hot-toast'

interface WorkflowEditorProps {
  workflow?: Tables<'workflows'>
  onBack: () => void
}

export function WorkflowEditor({ workflow, onBack }: WorkflowEditorProps) {
  const [name, setName] = useState(workflow?.name || 'New Workflow')
  const [description, setDescription] = useState(workflow?.description || '')
  const [nodes, setNodes] = useState<WorkflowNode[]>(workflow?.nodes || [])
  const [edges, setEdges] = useState<WorkflowEdge[]>(workflow?.edges || [])
  const [saving, setSaving] = useState(false)
  const [running, setRunning] = useState(false)
  const { createWorkflow, updateWorkflow } = useWorkflows()
  const { createExecution } = useExecutions()
  const { settings } = useSettings()

  const handleSave = async () => {
    if (!name.trim()) {
      toast.error('Please enter a workflow name')
      return
    }

    setSaving(true)
    try {
      const workflowData = {
        name: name.trim(),
        description: description.trim(),
        nodes,
        edges,
        status: 'draft' as const,
      }

      if (workflow) {
        await updateWorkflow(workflow.id, workflowData)
      } else {
        await createWorkflow(workflowData)
      }
      
      onBack()
    } catch (error) {
      console.error('Error saving workflow:', error)
    } finally {
      setSaving(false)
    }
  }

  const handleRun = async () => {
    if (nodes.length === 0) {
      toast.error('Add some nodes to run the workflow')
      return
    }

    if (!workflow?.id) {
      toast.error('Please save the workflow before running it')
      return
    }

    setRunning(true)
    try {
      await createExecution(workflow.id, 'manual')
    } catch (error) {
      console.error('Error running workflow:', error)
    } finally {
      setRunning(false)
    }
  }

  return (
    <div className="h-full flex flex-col bg-gray-50 dark:bg-gray-900">
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={onBack}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-gray-600 dark:text-gray-300" />
            </button>
            
            <div className="flex-1">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="text-xl font-semibold bg-transparent border-none outline-none text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                placeholder="Workflow name"
              />
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="block w-full text-sm bg-transparent border-none outline-none text-gray-600 dark:text-gray-400 placeholder-gray-400 dark:placeholder-gray-500 mt-1"
                placeholder="Add a description..."
              />
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <motion.button
              onClick={handleRun}
              disabled={running || !workflow?.id}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium flex items-center space-x-2 transition-colors disabled:opacity-50"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Play className="w-4 h-4" />
              <span>{running ? 'Running...' : 'Run'}</span>
            </motion.button>
            
            <motion.button
              onClick={handleSave}
              disabled={saving}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium flex items-center space-x-2 transition-colors disabled:opacity-50"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving...' : 'Save'}</span>
            </motion.button>
          </div>
        </div>
      </div>

      <div className="flex-1 flex">
        <NodeToolbar onAddNode={(node) => setNodes(prev => [...prev, node])} />
        <AdvancedWorkflowCanvasWrapper
          nodes={nodes}
          edges={edges}
          onNodesChange={setNodes}
          onEdgesChange={setEdges}
          onSave={handleSave}
          onRun={handleRun}
          snapToGrid={settings.editor_preferences.snap_to_grid}
          showMinimap={settings.editor_preferences.show_minimap}
        />
      </div>
    </div>
  )
}