import React, { memo } from 'react'
import { Handle, Position } from 'react-flow-renderer'
import { motion } from 'framer-motion'
import { 
  Webhook, Mail, Clock, GitBranch, Zap, Database, 
  Settings, Trash2, Copy, MoreHorizontal 
} from 'lucide-react'

const nodeIcons = {
  trigger: Webhook,
  email: Mail,
  delay: Clock,
  condition: GitBranch,
  action: Zap,
  webhook: Database,
  database: Database,
  api: Zap
}

const nodeColors = {
  trigger: 'bg-green-500',
  email: 'bg-blue-500',
  delay: 'bg-orange-500',
  condition: 'bg-purple-500',
  action: 'bg-red-500',
  webhook: 'bg-indigo-500',
  database: 'bg-gray-500',
  api: 'bg-pink-500',
  timer: 'bg-yellow-500'
}

interface CustomNodeProps {
  data: {
    label: string
    nodeType: string
    selected?: boolean
    onSelect?: () => void
    onDelete?: () => void
    onEdit?: () => void
    config?: any
    inputs?: Record<string, any>
    outputs?: Record<string, any>
  }
  selected?: boolean
}

export const CustomNode = memo(({ data, selected }: CustomNodeProps) => {
  const Icon = nodeIcons[data.nodeType as keyof typeof nodeIcons] || Zap
  const colorClass = nodeColors[data.nodeType as keyof typeof nodeColors] || 'bg-gray-500'

  return (
    <motion.div
      className={`relative bg-white dark:bg-gray-800 rounded-lg shadow-lg border-2 transition-all duration-200 ${
        selected || data.selected 
          ? 'border-blue-500 shadow-blue-200 dark:shadow-blue-900' 
          : 'border-gray-200 dark:border-gray-600'
      }`}
      onClick={data.onSelect}
      whileHover={{ scale: 1.05, y: -2 }}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.2 }}
    >
      {/* Input Handle */}
      {data.nodeType !== 'trigger' && (
        <Handle
          type="target"
          position={Position.Top}
          className="w-3 h-3 bg-gray-400 border-2 border-white dark:border-gray-800"
        />
      )}

      {/* Node Header */}
      <div className={`${colorClass} p-3 rounded-t-lg flex items-center justify-between`}>
        <div className="flex items-center space-x-2">
          <Icon className="w-4 h-4 text-white" />
          <span className="text-white font-medium text-sm">{data.label}</span>
        </div>
        
        <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={(e) => {
              e.stopPropagation()
              data.onEdit?.()
            }}
            className="p-1 hover:bg-white/20 rounded transition-colors"
          >
            <Settings className="w-3 h-3 text-white" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation()
              data.onDelete?.()
            }}
            className="p-1 hover:bg-white/20 rounded transition-colors"
          >
            <Trash2 className="w-3 h-3 text-white" />
          </button>
        </div>
      </div>

      {/* Node Body */}
      <div className="p-3">
        <div className="text-xs text-gray-600 dark:text-gray-400">
          {data.nodeType.charAt(0).toUpperCase() + data.nodeType.slice(1)} Node
        </div>
        
        {/* Configuration Preview */}
        {data.config && Object.keys(data.config).length > 0 && (
          <div className="mt-2 text-xs">
            <div className="text-gray-500 dark:text-gray-400">Configured</div>
            <div className="w-2 h-2 bg-green-500 rounded-full inline-block"></div>
          </div>
        )}

        {/* Input/Output Indicators */}
        <div className="flex justify-between mt-2 text-xs text-gray-500 dark:text-gray-400">
          {data.inputs && Object.keys(data.inputs).length > 0 && (
            <span>Inputs: {Object.keys(data.inputs).length}</span>
          )}
          {data.outputs && Object.keys(data.outputs).length > 0 && (
            <span>Outputs: {Object.keys(data.outputs).length}</span>
          )}
        </div>
      </div>

      {/* Output Handle */}
      {data.nodeType !== 'condition' ? (
        <Handle
          type="source"
          position={Position.Bottom}
          className="w-3 h-3 bg-gray-400 border-2 border-white dark:border-gray-800"
        />
      ) : (
        <>
          <Handle
            type="source"
            position={Position.Bottom}
            id="true"
            style={{ left: '25%' }}
            className="w-3 h-3 bg-green-500 border-2 border-white dark:border-gray-800"
          />
          <Handle
            type="source"
            position={Position.Bottom}
            id="false"
            style={{ left: '75%' }}
            className="w-3 h-3 bg-red-500 border-2 border-white dark:border-gray-800"
          />
        </>
      )}

      {/* Selection Indicator */}
      {(selected || data.selected) && (
        <div className="absolute -inset-1 bg-blue-500/20 rounded-lg pointer-events-none" />
      )}
    </motion.div>
  )
})

CustomNode.displayName = 'CustomNode'