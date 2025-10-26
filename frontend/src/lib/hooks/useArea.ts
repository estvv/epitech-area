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
      console.log('Area created:', area)

      const actionNodes = areaData.nodes.filter((node) => node.type === 'action')
      console.log('Creating actions:', actionNodes.length)
      for (let i = 0; i < actionNodes.length; i++) {
        const node = actionNodes[i]
        if (!node.data.code) {
          throw new Error(`Action at position ${i + 1} has no code`)
        }
        
        const payload = node.data.payload || {}
        
        try {
          await AreaApi.createAreaAction(area.id, {
            action_code: node.data.code,
            payload: payload,
          })
        } catch (actionErr: any) {
          const errorMsg = actionErr?.data?.details || actionErr?.data?.error || actionErr.message || actionErr
          throw new Error(`Failed to create action "${node.data.name || node.data.code}": ${errorMsg}`)
        }
      }
      console.log('Actions created successfully')

      const reactionNodes = areaData.nodes.filter((node) => node.type === 'reaction')
      console.log('Creating reactions:', reactionNodes.length)
      for (let i = 0; i < reactionNodes.length; i++) {
        const node = reactionNodes[i]
        if (!node.data.code) {
          throw new Error(`Reaction at position ${i + 1} has no code`)
        }
        
        const payload = node.data.payload || {}
        
        try {
          await AreaApi.createAreaReaction(area.id, {
            reaction_code: node.data.code,
            payload: payload,
          })
        } catch (reactionErr: any) {
          const errorMsg = reactionErr?.data?.details || reactionErr?.data?.error || reactionErr.message || reactionErr
          throw new Error(`Failed to create reaction "${node.data.name || node.data.code}": ${errorMsg}`)
        }
      }
      console.log('Reactions created successfully')
      console.log('Area saved successfully:', area)

      return area
    } catch (err: any) {
      console.error('Error saving Area:', err)
      const errorMessage = err.message || 'Error while saving Area'
      setError(errorMessage)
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

