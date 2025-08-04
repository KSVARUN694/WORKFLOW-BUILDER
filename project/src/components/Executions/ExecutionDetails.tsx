import React from 'react'
import { motion } from 'framer-motion'
import { X, Clock, CheckCircle, XCircle, Play, AlertCircle } from 'lucide-react'
import type { WorkflowExecution } from '../../types/workflow'
import type { Tables } from '../../lib/supabase'

interface ExecutionDetailsProps {
  execution: WorkflowExecution
  workflow?: Tables<'workflows'>
  onClose: () => void
}

export function ExecutionDetails({ execution, workflow, onClose }: ExecutionDetailsProps) {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'running': return <Clock className="w-5 h-5 text-blue-500" />
      case 'completed': return <CheckCircle className="w-5 h-5 text-green-500" />
      case 'failed': return <XCircle className="w-5 h-5 text-red-500" />
      case 'cancelled': return <XCircle className="w-5 h-5 text-gray-500" />
      default: return <Clock className="w-5 h-5 text-gray-500" />
    }
  }

  const formatDuration = (ms?: number) => {
    if (!ms) return 'N/A'
    if (ms < 1000) return `${ms}ms`
    if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`
    return `${(ms / 60000).toFixed(1)}m`
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-3">
            {getStatusIcon(execution.status)}
            <div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                Execution Details
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {workflow?.name || 'Unknown Workflow'}
              </p>
            </div>
          </div>
          
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Execution Info */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                Execution Information
              </h3>
              
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Status:</span>
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                    execution.status === 'completed' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                    execution.status === 'failed' ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' :
                    execution.status === 'running' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' :
                    'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
                  }`}>
                    {execution.status}
                  </span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Started:</span>
                  <span className="text-sm text-gray-900 dark:text-white">
                    {new Date(execution.started_at).toLocaleString()}
                  </span>
                </div>
                
                {execution.completed_at && (
                  <div className="flex justify-between">
                    <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Completed:</span>
                    <span className="text-sm text-gray-900 dark:text-white">
                      {new Date(execution.completed_at).toLocaleString()}
                    </span>
                  </div>
                )}
                
                <div className="flex justify-between">
                  <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Duration:</span>
                  <span className="text-sm text-gray-900 dark:text-white">
                    {formatDuration(execution.duration_ms)}
                  </span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Triggered by:</span>
                  <span className="text-sm text-gray-900 dark:text-white capitalize">
                    {execution.triggered_by || 'manual'}
                  </span>
                </div>
              </div>
            </div>

            {/* Execution Flow */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                Execution Flow
              </h3>
              
              <div className="space-y-2">
                {execution.execution_data?.nodes_executed?.map((nodeId, index) => (
                  <div
                    key={nodeId}
                    className="flex items-center space-x-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg"
                  >
                    <div className="w-6 h-6 bg-green-500 text-white rounded-full flex items-center justify-center text-xs font-medium">
                      {index + 1}
                    </div>
                    <span className="text-sm text-gray-900 dark:text-white">
                      Node: {nodeId}
                    </span>
                    <CheckCircle className="w-4 h-4 text-green-500 ml-auto" />
                  </div>
                )) || (
                  <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                    No execution flow data available
                  </div>
                )}
                
                {execution.execution_data?.current_node && execution.status === 'running' && (
                  <div className="flex items-center space-x-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    <div className="w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center">
                      <Play className="w-3 h-3" />
                    </div>
                    <span className="text-sm text-gray-900 dark:text-white">
                      Currently executing: {execution.execution_data.current_node}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Error Details */}
          {execution.error_message && (
            <div className="mt-6">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                Error Details
              </h3>
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                <div className="flex items-start space-x-3">
                  <AlertCircle className="w-5 h-5 text-red-500 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-medium text-red-800 dark:text-red-200">
                      Execution Failed
                    </h4>
                    <p className="text-sm text-red-700 dark:text-red-300 mt-1">
                      {execution.error_message}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Execution Errors */}
          {execution.execution_data?.errors && execution.execution_data.errors.length > 0 && (
            <div className="mt-6">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                Node Errors
              </h3>
              <div className="space-y-3">
                {execution.execution_data.errors.map((error, index) => (
                  <div
                    key={index}
                    className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4"
                  >
                    <div className="flex items-start space-x-3">
                      <XCircle className="w-5 h-5 text-red-500 mt-0.5" />
                      <div className="flex-1">
                        <h4 className="text-sm font-medium text-red-800 dark:text-red-200">
                          Node: {error.node_id}
                        </h4>
                        <p className="text-sm text-red-700 dark:text-red-300 mt-1">
                          {error.message}
                        </p>
                        <p className="text-xs text-red-600 dark:text-red-400 mt-2">
                          {new Date(error.timestamp).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Output Data */}
          {execution.execution_data?.outputs && Object.keys(execution.execution_data.outputs).length > 0 && (
            <div className="mt-6">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                Output Data
              </h3>
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                <pre className="text-sm text-gray-900 dark:text-white overflow-x-auto">
                  {JSON.stringify(execution.execution_data.outputs, null, 2)}
                </pre>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}