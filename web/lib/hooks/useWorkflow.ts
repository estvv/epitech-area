import { useState, useCallback } from 'react'
import { Node, Edge } from 'reactflow'
import { AreaApi, CreateAreaRequest } from '@/lib/api'

export interface WorkflowData {
  name: string
  description?: string
  nodes: Node[]
  edges: Edge[]
}

export function useWorkflow() {
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const saveWorkflow = useCallback(async (workflowData: WorkflowData) => {
    try {
      setSaving(true)
      setError(null)

      // Créer l'AREA
      const areaRequest: CreateAreaRequest = {
        name: workflowData.name,
        description: workflowData.description,
      }

      const area = await AreaApi.createArea(areaRequest)

      // Ajouter les actions (nodes de type 'action')
      const actionNodes = workflowData.nodes.filter((node) => node.type === 'action')
      for (const node of actionNodes) {
        if (node.data.code) {
          await AreaApi.createAreaAction(area.id, {
            action_code: node.data.code,
            payload: node.data.configuration || {},
          })
        }
      }

      // Ajouter les réactions (nodes de type 'reaction')
      const reactionNodes = workflowData.nodes.filter((node) => node.type === 'reaction')
      for (const node of reactionNodes) {
        if (node.data.code) {
          await AreaApi.createAreaReaction(area.id, {
            reaction_code: node.data.code,
            payload: node.data.configuration || {},
          })
        }
      }

      return area
    } catch (err: any) {
      console.error('Error saving workflow:', err)
      setError(err.message || 'Erreur lors de la sauvegarde du workflow')
      throw err
    } finally {
      setSaving(false)
    }
  }, [])

  return {
    saving,
    error,
    saveWorkflow,
  }
}

