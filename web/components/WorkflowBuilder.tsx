'use client'

import { useCallback, useState, useRef, useEffect } from 'react'
import ReactFlow, {
  Node,
  Edge,
  addEdge,
  Background,
  Controls,
  Connection,
  useNodesState,
  useEdgesState,
  MarkerType,
  NodeTypes,
  Panel,
  ReactFlowInstance,
} from 'reactflow'
import 'reactflow/dist/style.css'

import ActionNode from './nodes/ActionNode'
import ReactionNode from './nodes/ReactionNode'
import { Action, Reaction } from '@/lib/api'

const nodeTypes: NodeTypes = {
  action: ActionNode,
  reaction: ReactionNode,
}

const initialNodes: Node[] = []
const initialEdges: Edge[] = []

interface WorkflowBuilderProps {
  actions: Action[]
  reactions: Reaction[]
  onNodesChange?: (nodes: any[]) => void
  onEdgesChange?: (edges: any[]) => void
}

export default function WorkflowBuilder({ actions, reactions, onNodesChange: onNodesChangeProp, onEdgesChange: onEdgesChangeProp }: WorkflowBuilderProps) {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges)
  const [nodeId, setNodeId] = useState(1)
  const reactFlowWrapper = useRef<HTMLDivElement>(null)
  const [reactFlowInstance, setReactFlowInstance] = useState<ReactFlowInstance | null>(null)

  // Notifier les changements de nodes au parent
  useEffect(() => {
    if (onNodesChangeProp) {
      onNodesChangeProp(nodes)
    }
  }, [nodes, onNodesChangeProp])

  // Notifier les changements d'edges au parent
  useEffect(() => {
    if (onEdgesChangeProp) {
      onEdgesChangeProp(edges)
    }
  }, [edges, onEdgesChangeProp])

  const onConnect = useCallback(
    (params: Connection) => {
      setEdges((eds) =>
        addEdge(
          {
            ...params,
            type: 'smoothstep',
            animated: true,
            markerEnd: {
              type: MarkerType.ArrowClosed,
              color: '#573280',
            },
            style: {
              stroke: '#573280',
              strokeWidth: 2,
            },
          },
          eds
        )
      )
    },
    [setEdges]
  )

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
  }, [])

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault()

      if (!reactFlowWrapper.current || !reactFlowInstance) return

      const reactFlowBounds = reactFlowWrapper.current.getBoundingClientRect()
      const data = event.dataTransfer.getData('application/reactflow')

      if (!data) return

      try {
        const droppedData = JSON.parse(data)
        const position = reactFlowInstance.project({
          x: event.clientX - reactFlowBounds.left,
          y: event.clientY - reactFlowBounds.top,
        })

        const newNode: Node = {
          id: `node-${nodeId}`,
          type: droppedData.type,
          position,
          data: {
            ...droppedData.action || droppedData.reaction,
            color: droppedData.color,
            service: droppedData.action?.service?.name || droppedData.reaction?.service?.name,
            action: droppedData.action?.name,
            reaction: droppedData.reaction?.name,
            icon: droppedData.action?.icon || droppedData.reaction?.icon || '⚡',
            // Stocker le code pour l'envoi au backend
            code: droppedData.action?.code || droppedData.reaction?.code,
          },
        }

        setNodes((nds) => nds.concat(newNode))
        setNodeId((id) => id + 1)
      } catch (error) {
        console.error('Error parsing drop data:', error)
      }
    },
    [reactFlowInstance, nodeId, setNodes]
  )

  const onInit = useCallback((instance: ReactFlowInstance) => {
    setReactFlowInstance(instance)
  }, [])

  return (
    <div ref={reactFlowWrapper} className="w-full h-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onInit={onInit}
        onDrop={onDrop}
        onDragOver={onDragOver}
        nodeTypes={nodeTypes}
        fitView
        className="bg-gray-50"
      >
        <Background color="#aaa" gap={16} />
        <Controls />
        <Panel position="top-left" className="bg-white/90 backdrop-blur-sm p-3 rounded-lg shadow-lg">
          <div className="text-sm text-gray-600">
            <p className="font-semibold text-gray-900 mb-1">💡 Guide rapide</p>
            <p>• Glissez-déposez les actions et réactions</p>
            <p>• Connectez-les en traçant des liens</p>
            <p>• Sauvegardez votre workflow</p>
          </div>
        </Panel>
        {nodes.length === 0 && (
          <Panel position="top-center" className="bg-[#573280]/10 backdrop-blur-sm p-4 rounded-lg">
            <p className="text-[#573280] font-medium">
              👈 Commencez par glisser-déposer une action depuis la barre latérale
            </p>
          </Panel>
        )}
      </ReactFlow>
    </div>
  )
}

