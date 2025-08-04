import React, { useCallback, useRef, useState } from 'react'
import ReactFlow, {
  Node,
  Edge,
  addEdge,
  useNodesState,
  useEdgesState,
  Controls,
  MiniMap,
  Background,
  Connection,
  ConnectionMode,
  MarkerType,
  ReactFlowProvider
} from 'react-flow-renderer'
import { motion } from 'framer-motion'
import { Save, Play, ZoomIn, ZoomOut, Maximize2, Grid3X3 } from 'lucide-react'
import { CustomNode } from './CustomNode'
import { CustomEdge } from './CustomEdge'
import type { WorkflowNode, WorkflowEdge } from '../../types/workflow'

const nodeTypes = {
  custom: CustomNode,
}

const edgeTypes = {
  custom: CustomEdge,
}

interface AdvancedWorkflowCanvasProps {
  nodes: WorkflowNode[]
  edges: WorkflowEdge[]
  onNodesChange: (nodes: WorkflowNode[]) => void
  onEdgesChange: (edges: WorkflowEdge[]) => void
  onSave?: () => void
  onRun?: () => void
  snapToGrid?: boolean
  showMinimap?: boolean
}

export function AdvancedWorkflowCanvas({
  nodes,
  edges,
  onNodesChange,
  onEdgesChange,
  onSave,
  onRun,
  snapToGrid = true,
  showMinimap = true
}: AdvancedWorkflowCanvasProps) {
  const reactFlowWrapper = useRef<HTMLDivElement>(null)
  const [reactFlowInstance, setReactFlowInstance] = useState<any>(null)
  const [selectedNode, setSelectedNode] = useState<string | null>(null)

  // Convert our workflow nodes/edges to ReactFlow format
  const reactFlowNodes: Node[] = nodes.map(node => ({
    id: node.id,
    type: 'custom',
    position: node.position,
    data: {
      ...node.data,
      nodeType: node.type,
      selected: selectedNode === node.id,
      onSelect: () => setSelectedNode(node.id),
      onDelete: () => handleDeleteNode(node.id),
      onEdit: () => handleEditNode(node.id)
    },
    style: node.style
  }))

  const reactFlowEdges: Edge[] = edges.map(edge => ({
    id: edge.id,
    source: edge.source,
    target: edge.target,
    sourceHandle: edge.sourceHandle,
    targetHandle: edge.targetHandle,
    type: edge.type || 'custom',
    animated: edge.animated || false,
    style: edge.style,
    label: edge.label,
    markerEnd: {
      type: MarkerType.ArrowClosed,
      width: 20,
      height: 20,
      color: '#6B7280'
    },
    data: edge.data
  }))

  const [rfNodes, setRfNodes, onRfNodesChange] = useNodesState(reactFlowNodes)
  const [rfEdges, setRfEdges, onRfEdgesChange] = useEdgesState(reactFlowEdges)

  // Update ReactFlow nodes when our nodes change
  React.useEffect(() => {
    setRfNodes(reactFlowNodes)
  }, [nodes, selectedNode])

  // Update ReactFlow edges when our edges change
  React.useEffect(() => {
    setRfEdges(reactFlowEdges)
  }, [edges])

  const onConnect = useCallback((params: Connection) => {
    const newEdge: WorkflowEdge = {
      id: `edge-${params.source}-${params.target}`,
      source: params.source!,
      target: params.target!,
      sourceHandle: params.sourceHandle || undefined,
      targetHandle: params.targetHandle || undefined,
      type: 'custom',
      animated: true,
      data: {
        relationship: 'sequence'
      }
    }
    
    onEdgesChange([...edges, newEdge])
  }, [edges, onEdgesChange])

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
  }, [])

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault()

      const reactFlowBounds = reactFlowWrapper.current?.getBoundingClientRect()
      const nodeData = event.dataTransfer.getData('application/reactflow')

      if (!nodeData || !reactFlowBounds || !reactFlowInstance) return

      const nodeType = JSON.parse(nodeData)
      const position = reactFlowInstance.project({
        x: event.clientX - reactFlowBounds.left,
        y: event.clientY - reactFlowBounds.top,
      })

      const newNode: WorkflowNode = {
        id: `node-${Date.now()}`,
        type: nodeType.type,
        position: snapToGrid ? {
          x: Math.round(position.x / 20) * 20,
          y: Math.round(position.y / 20) * 20
        } : position,
        data: {
          label: nodeType.label,
          config: {},
          inputs: {},
          outputs: {}
        }
      }

      onNodesChange([...nodes, newNode])
    },
    [reactFlowInstance, nodes, onNodesChange, snapToGrid]
  )

  const handleDeleteNode = (nodeId: string) => {
    onNodesChange(nodes.filter(node => node.id !== nodeId))
    onEdgesChange(edges.filter(edge => edge.source !== nodeId && edge.target !== nodeId))
    setSelectedNode(null)
  }

  const handleEditNode = (nodeId: string) => {
    // Open node configuration modal
    console.log('Edit node:', nodeId)
  }

  const onNodeDragStop = useCallback((event: any, node: Node) => {
    const updatedNodes = nodes.map(n => 
      n.id === node.id 
        ? { ...n, position: node.position }
        : n
    )
    onNodesChange(updatedNodes)
  }, [nodes, onNodesChange])

  return (
    <div className="flex-1 relative" ref={reactFlowWrapper}>
      <ReactFlow
        nodes={rfNodes}
        edges={rfEdges}
        onNodesChange={onRfNodesChange}
        onEdgesChange={onRfEdgesChange}
        onConnect={onConnect}
        onInit={setReactFlowInstance}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onNodeDragStop={onNodeDragStop}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        connectionMode={ConnectionMode.Loose}
        fitView
        snapToGrid={snapToGrid}
        snapGrid={[20, 20]}
        className="bg-gray-50 dark:bg-gray-900"
      >
        <Controls className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg" />
        
        {showMinimap && (
          <MiniMap
            className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg"
            nodeColor={(node) => {
              switch (node.data?.nodeType) {
                case 'trigger': return '#10B981'
                case 'action': return '#3B82F6'
                case 'condition': return '#8B5CF6'
                default: return '#6B7280'
              }
            }}
          />
        )}
        
        <Background 
          variant="dots" 
          gap={20} 
          size={1}
          className="bg-gray-50 dark:bg-gray-900"
        />

        <div className="absolute top-4 right-4 z-10 flex items-center space-x-2">
          {onRun && (
            <motion.button
              onClick={onRun}
              className="bg-green-600 hover:bg-green-700 text-white p-2 rounded-lg shadow-lg transition-colors"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Play className="w-4 h-4" />
            </motion.button>
          )}
          
          {onSave && (
            <motion.button
              onClick={onSave}
              className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-lg shadow-lg transition-colors"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Save className="w-4 h-4" />
            </motion.button>
          )}
        </div>
      </ReactFlow>
    </div>
  )
}

export function AdvancedWorkflowCanvasWrapper(props: AdvancedWorkflowCanvasProps) {
  return (
    <ReactFlowProvider>
      <AdvancedWorkflowCanvas {...props} />
    </ReactFlowProvider>
  )
}