import React from 'react'
import { EdgeProps, getBezierPath, getMarkerEnd } from 'react-flow-renderer'
import { motion } from 'framer-motion'

export const CustomEdge: React.FC<EdgeProps> = ({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style = {},
  data,
  markerEnd,
  selected
}) => {
  const edgePath = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  })

  const getEdgeColor = () => {
    if (data?.relationship === 'dependency') return '#F59E0B'
    if (data?.relationship === 'association') return '#8B5CF6'
    return '#6B7280' // sequence (default)
  }

  const getEdgeStyle = () => {
    const baseStyle = {
      stroke: getEdgeColor(),
      strokeWidth: selected ? 3 : 2,
      ...style
    }

    if (data?.relationship === 'dependency') {
      return { ...baseStyle, strokeDasharray: '5,5' }
    }
    if (data?.relationship === 'association') {
      return { ...baseStyle, strokeDasharray: '10,5' }
    }
    
    return baseStyle
  }

  return (
    <>
      <motion.path
        id={id}
        style={getEdgeStyle()}
        className="react-flow__edge-path"
        d={edgePath}
        markerEnd={markerEnd}
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.5 }}
      />
      
      {data?.condition && (
        <text>
          <textPath
            href={`#${id}`}
            style={{ fontSize: 12, fill: getEdgeColor() }}
            startOffset="50%"
            textAnchor="middle"
          >
            {data.condition}
          </textPath>
        </text>
      )}
    </>
  )
}