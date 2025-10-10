import { useState, useCallback } from 'react'
import { Node, Edge } from 'reactflow'
import { AreaApi, CreateAreaRequest } from '@/lib/api/area'

export interface AreaData {
  name: string
  description?: string
  nodes: Node[]
  edges: Edge[]
}

export function useArea() {
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const saveArea = useCallback(async (areaData: AreaData) => {
    try {
      setSaving(true)
      setError(null)

      const areaRequest: CreateAreaRequest = {
        name: areaData.name,
        description: areaData.description,
      }

      const area = await AreaApi.createArea(areaRequest)

      const actionNodes = areaData.nodes.filter((node) => node.type === 'action')
      for (const node of actionNodes) {
        if (node.data.code) {
          await AreaApi.createAreaAction(area.id, {
            action_code: node.data.code,
            payload: node.data.configuration || {},
          })
        }
      }

      const reactionNodes = areaData.nodes.filter((node) => node.type === 'reaction')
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
      console.error('Error saving Area:', err)
      setError(err.message || 'Erreur lors de la sauvegarde du Area')
      throw err
    } finally {
      setSaving(false)
    }
  }, [])

  return {
    saving,
    error,
    saveArea,
  }
}

