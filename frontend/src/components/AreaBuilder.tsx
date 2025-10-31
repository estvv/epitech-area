'use client'

import { useCallback, useState, useRef, useEffect } from 'react'
import ReactFlow, { Node, Edge, addEdge, Background, Controls, Connection, useNodesState, useEdgesState, MarkerType, NodeTypes, Panel, ReactFlowInstance } from 'reactflow'
import 'reactflow/dist/style.css'

import ActionNode from './nodes/ActionNode'
import ReactionNode from './nodes/ReactionNode'
import { Reaction } from '@/lib/api/reaction'
import { Action } from '@/lib/api/action'
import ConfigModal from './nodes/ConfigModal'

const nodeTypes: NodeTypes = {
  action: ActionNode,
  reaction: ReactionNode,
}

interface AreaBuilderProps {
  actions: Action[]
  reactions: Reaction[]
  initialNodes?: Node[]
  initialEdges?: Edge[]
  onNodesChange?: (nodes: any[]) => void
  onEdgesChange?: (edges: any[]) => void
}

export default function AreaBuilder({actions, reactions, initialNodes = [], initialEdges = [], onNodesChange: onNodesChangeProp, onEdgesChange: onEdgesChangeProp}: AreaBuilderProps) {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges)
  const [nodeId, setNodeId] = useState(1)
  const [selectedNode, setSelectedNode] = useState<Node | null>(null)
  const reactFlowWrapper = useRef<HTMLDivElement>(null)
  const [reactFlowInstance, setReactFlowInstance] = useState<ReactFlowInstance | null>(null)

  useEffect(() => { onNodesChangeProp?.(nodes) }, [nodes, onNodesChangeProp])
  useEffect(() => { onEdgesChangeProp?.(edges) }, [edges, onEdgesChangeProp])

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
            style: { stroke: '#573280', strokeWidth: 2 },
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

        const schema = droppedData.reaction?.payload_schema || droppedData.action?.payload_schema

        const newNode: Node = {
          id: `node-${nodeId}`,
          type: droppedData.type,
          position,
          data: {
            ...droppedData.reaction || droppedData.action,
            color: droppedData.color || 'purple',
            service: droppedData.reaction?.service?.name || droppedData.action?.service?.name,
            name: droppedData.reaction?.name || droppedData.action?.name,
            icon: droppedData.reaction?.icon || droppedData.action?.icon || '⚡',
            code: droppedData.reaction?.code || droppedData.action?.code,
            payload_schema: schema,
            payload: droppedData.payload || {},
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

  const onNodeClick = useCallback((_: any, node: Node) => {
    setSelectedNode(node)
  }, [])

  const handleUpdateNodeData = (id: string, newPayload: Record<string, any>) => {
    setNodes((nds) =>
      nds.map((n) =>
        n.id === id ? { ...n, data: { ...n.data, payload: newPayload } } : n
      )
    )
  }

  const getAvailableVariables = (currentNode: Node) => {
    const availableVariables: Array<{
      source: string
      variables: Array<{
        name: string
        type: string
        description?: string
      }>
    }> = []

    const connectedActionNodes = nodes.filter(node => {
      return node.type === 'action' && edges.some(edge =>
        edge.source === node.id && edge.target === currentNode.id
      )
    })

    connectedActionNodes.forEach(actionNode => {
      const outputSchema = actionNode.data?.output_schema
      if (outputSchema && outputSchema.properties) {
        const variables = Object.entries(outputSchema.properties).map(([key, prop]: any) => ({
          name: key,
          type: prop.type || 'string',
          description: prop.description || `From ${actionNode.data?.name || actionNode.data?.service}`
        }))

        if (variables.length > 0) {
          availableVariables.push({
            source: actionNode.data?.name || actionNode.data?.service || 'Unknown Action',
            variables
          })
        }
      }
    })

    return availableVariables
  }

  return (
    <div ref={reactFlowWrapper} className="w-full h-full relative">
      <ReactFlow nodes={nodes} edges={edges} onNodesChange={onNodesChange} onEdgesChange={onEdgesChange} onConnect={onConnect} onInit={onInit} onDrop={onDrop} onDragOver={onDragOver} nodeTypes={nodeTypes} onNodeClick={onNodeClick} fitView className="bg-gray-50">
        <Background color="#aaa" gap={16}/>
        <Controls/>
        <Panel position="top-left" className="bg-white/90 backdrop-blur-sm p-3 rounded-lg shadow-lg">
          <div className="text-sm text-gray-600">
            <p className="font-semibold text-gray-900 mb-1">💡 Tutorial</p>
            <p>• Drag and Drop Actions & Reactions</p>
            <p>• Click on them to configure</p>
            <p>• Connect them (Action → Reaction)</p>
            <p>• Use Variables button to insert {`{variables}`}</p>
            <p>• Save it !</p>
          </div>
        </Panel>

        <Panel position="top-right" className="bg-white/90 backdrop-blur-sm p-3 rounded-lg shadow-lg">
          <div className="text-sm text-gray-600">
            <p className="font-semibold text-gray-900 mb-1">📋 Règles de validation</p>
            <p>• Au moins 1 action et 1 réaction</p>
            <p>• Tous les nœuds doivent être connectés</p>
            <p>• Au moins 1 connexion Action → Réaction</p>
            <p>• Tous les champs requis remplis</p>
          </div>
        </Panel>
      </ReactFlow>

      {selectedNode && (
        <ConfigModal
          node={selectedNode}
          onClose={() => setSelectedNode(null)}
          onUpdate={handleUpdateNodeData}
          availableVariables={getAvailableVariables(selectedNode)}
        />
      )}
    </div>
  )
}
