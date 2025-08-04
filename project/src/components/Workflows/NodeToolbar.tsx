import React from 'react'
import { motion } from 'framer-motion'
import { Zap, Mail, Clock, Webhook, GitBranch, Database, AlertCircle, Timer, Server } from 'lucide-react'
import { v4 as uuidv4 } from 'uuid'
import type { WorkflowNode, NodeType } from '../../types/workflow'

interface NodeToolbarProps {
  onAddNode: (node: WorkflowNode) => void
}

export function NodeToolbar({ onAddNode }: NodeToolbarProps) {
  const nodeTypes: NodeType[] = [
    {
      type: 'trigger',
      label: 'Webhook Trigger',
      description: 'Start workflow from HTTP request',
      icon: Webhook,
      color: 'bg-green-500',
      category: 'triggers'
    },
    {
      type: 'email',
      label: 'Send Email',
      description: 'Send email notification',
      icon: Mail,
      color: 'bg-blue-500',
      category: 'actions'
    },
    {
      type: 'delay',
      label: 'Delay',
      description: 'Wait for specified time',
      icon: Clock,
      color: 'bg-orange-500',
      category: 'actions'
    },
    {
      type: 'condition',
      label: 'Condition',
      description: 'Conditional logic branching',
      icon: GitBranch,
      color: 'bg-purple-500',
      category: 'logic'
    },
    {
      type: 'action',
      label: 'HTTP Request',
      description: 'Make API call',
      icon: Zap,
      color: 'bg-red-500',
      category: 'actions'
    },
    {
      type: 'webhook',
      label: 'Webhook',
      description: 'Send data to external service',
      icon: Database,
      color: 'bg-indigo-500',
      category: 'actions'
    },
    {
      type: 'database',
      label: 'Database',
      description: 'Query or update database',
      icon: Server,
      color: 'bg-gray-500',
      category: 'actions'
    },
    {
      type: 'timer',
      label: 'Timer',
      description: 'Schedule workflow execution',
      icon: Timer,
      color: 'bg-yellow-500',
      category: 'triggers'
    }
  ]

  const handleDragStart = (e: React.DragEvent, nodeType: NodeType) => {
    e.dataTransfer.setData('application/reactflow', JSON.stringify(nodeType))
    e.dataTransfer.effectAllowed = 'move'
  }

  const addNode = (nodeType: NodeType) => {
    const newNode: WorkflowNode = {
      id: uuidv4(),
      type: nodeType.type as any,
      data: { 
        label: nodeType.label,
        config: {}
      },
      position: { 
        x: Math.random() * 200 + 100, 
        y: Math.random() * 200 + 100 
      }
    }
    onAddNode(newNode)
  }

  const categories = ['triggers', 'actions', 'logic'] as const

  return (
    <div className="w-80 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 overflow-y-auto">
      <div className="p-4">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Node Library
        </h2>
        
        {categories.map(category => (
          <div key={category} className="mb-6">
            <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wide mb-3">
              {category}
            </h3>
            
            <div className="space-y-2">
              {nodeTypes
                .filter(nodeType => nodeType.category === category)
                .map(nodeType => {
                  const Icon = nodeType.icon
                  
                  return (
                    <motion.div
                      key={nodeType.type}
                      draggable
                      onDragStart={(e) => handleDragStart(e, nodeType)}
                      onClick={() => addNode(nodeType)}
                      className="p-3 border border-gray-200 dark:border-gray-600 rounded-lg cursor-move hover:border-blue-300 dark:hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors group"
                      whileHover={{ scale: 1.02, y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="flex items-start space-x-3">
                        <div className={`${nodeType.color} p-2 rounded-lg group-hover:scale-110 transition-transform`}>
                          <Icon className="w-4 h-4 text-white" />
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                            {nodeType.label}
                          </h4>
                          <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                            {nodeType.description}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  )
                })}
            </div>
          </div>
        ))}
        
        <div className="mt-8 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <div className="flex items-start space-x-2">
            <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5" />
            <div>
              <h4 className="text-sm font-medium text-blue-900 dark:text-blue-100">
                Pro Tip
              </h4>
              <p className="text-xs text-blue-700 dark:text-blue-300 mt-1">
                Drag nodes from here onto the canvas or click to add them automatically.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}