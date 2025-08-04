import React, { useCallback, useRef } from 'react'
import { v4 as uuidv4 } from 'uuid'
import type { WorkflowNode, WorkflowEdge, NodeType } from '../../types/workflow'

interface WorkflowCanvasProps {
  nodes: WorkflowNode[]
  edges: WorkflowEdge[]
  onNodesChange: (nodes: WorkflowNode[]) => void
  onEdgesChange: (edges: WorkflowEdge[]) => void
}

export function WorkflowCanvas({ 
  nodes, 
  edges, 
  onNodesChange, 
  onEdgesChange 
}: WorkflowCanvasProps) {
  const canvasRef = useRef<HTMLDivElement>(null)

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    
    const nodeTypeData = e.dataTransfer.getData('application/reactflow')
    if (!nodeTypeData) return

    const nodeType: NodeType = JSON.parse(nodeTypeData)
    const rect = canvasRef.current?.getBoundingClientRect()
    if (!rect) return

    const newNode: WorkflowNode = {
      id: uuidv4(),
      type: nodeType.type as any,
      data: { 
        label: nodeType.label,
        config: {}
      },
      position: {
        x: e.clientX - rect.left - 100,
        y: e.clientY - rect.top - 50
      }
    }

    onNodesChange([...nodes, newNode])
  }, [nodes, onNodesChange])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }, [])

  const handleNodeClick = (nodeId: string) => {
    // Handle node selection/configuration
    console.log('Node clicked:', nodeId)
  }

  const handleDeleteNode = (nodeId: string) => {
    onNodesChange(nodes.filter(node => node.id !== nodeId))
    onEdgesChange(edges.filter(edge => edge.source !== nodeId && edge.target !== nodeId))
  }

  const getNodeColor = (type: string) => {
    switch (type) {
      case 'trigger': return 'bg-green-500'
      case 'email': return 'bg-blue-500'
      case 'delay': return 'bg-orange-500'
      case 'condition': return 'bg-purple-500'
      case 'action': return 'bg-red-500'
      case 'webhook': return 'bg-indigo-500'
      case 'database': return 'bg-gray-500'
      case 'timer': return 'bg-yellow-500'
      default: return 'bg-gray-500'
    }
  }

  return (
    <div className="flex-1 relative overflow-hidden">
      <div
        ref={canvasRef}
        className="w-full h-full bg-gray-50 dark:bg-gray-900 relative"
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        style={{
          backgroundImage: `
            radial-gradient(circle, #e5e7eb 1px, transparent 1px)
          `,
          backgroundSize: '20px 20px'
        }}
      >
        {/* Render nodes */}
        {nodes.map((node) => (
          <div
            key={node.id}
            className="absolute cursor-pointer group"
            style={{
              left: node.position.x,
              top: node.position.y,
              transform: 'translate(-50%, -50%)'
            }}
            onClick={() => handleNodeClick(node.id)}
          >
            <motion.div 
              className={`${getNodeColor(node.type)} p-4 rounded-lg shadow-lg border-2 border-white dark:border-gray-700 min-w-[120px] text-center`}
              whileHover={{ scale: 1.05, y: -2 }}
              transition={{ duration: 0.2 }}
            >
              <div className="text-white font-medium text-sm">
                {node.data.label}
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  handleDeleteNode(node.id)
                }}
                className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 hover:bg-red-600 text-white rounded-full text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              >
                ×
              </button>
            </motion.div>
          </div>
        ))}

        {/* Render edges */}
        <svg className="absolute inset-0 pointer-events-none">
          {edges.map((edge) => {
            const sourceNode = nodes.find(n => n.id === edge.source)
            const targetNode = nodes.find(n => n.id === edge.target)
            
            if (!sourceNode || !targetNode) return null

            return (
              <line
                key={edge.id}
                x1={sourceNode.position.x}
                y1={sourceNode.position.y}
                x2={targetNode.position.x}
                y2={targetNode.position.y}
                stroke="#6B7280"
                strokeWidth="2"
                strokeDasharray="5,5"
              />
            )
          })}
        </svg>

        {/* Empty state */}
        {nodes.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <div className="w-16 h-16 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                Start building your workflow
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Drag nodes from the sidebar or click them to add to your canvas
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}