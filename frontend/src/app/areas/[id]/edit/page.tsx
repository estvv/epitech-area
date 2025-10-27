'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import dynamic from 'next/dynamic'
import { useAuth } from '@/lib/hooks/useAuth'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, Save, Loader2, CheckCircle } from 'lucide-react'
import Link from 'next/link'
import { ServiceApi, Service } from '@/lib/api/service'
import { Action } from '@/lib/api/action'
import { Reaction } from '@/lib/api/reaction'
import { Alert } from '@/components/ui/alert'
import { AreaApi, AreaWithDetails } from '@/lib/api/area'

const AreaBuilder = dynamic<{actions: Action[], reactions: Reaction[], initialNodes?: any[], initialEdges?: any[], onNodesChange?: (nodes: any[]) => void, onEdgesChange?: (edges: any[]) => void }>(
  () => import('@/components/AreaBuilder').then((mod) => mod.default),
  {
    ssr: false,
    loading: () => (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#573280] mx-auto mb-4"></div>
          <p className="text-gray-600">Loading Area...</p>
        </div>
      </div>
    ),
  }
)

export default function EditAreaPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth()
  const router = useRouter()
  const params = useParams()
  const areaId = parseInt(params.id as string)

  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [areaName, setAreaName] = useState('')
  const [areaDescription, setAreaDescription] = useState('')
  const [services, setServices] = useState<Service[]>([])
  const [actions, setActions] = useState<Action[]>([])
  const [reactions, setReactions] = useState<Reaction[]>([])
  const [loading, setLoading] = useState(true)
  const [currentNodes, setCurrentNodes] = useState<any[]>([])
  const [currentEdges, setCurrentEdges] = useState<any[]>([])
  const [saved, setSaved] = useState(false)
  const [existingArea, setExistingArea] = useState<AreaWithDetails | null>(null)

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/auth/login')
    }
  }, [isAuthenticated, authLoading, router])

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true)
        setError(null)

        const areaData = await AreaApi.getAreaWithDetails(areaId)
        setExistingArea(areaData)
        setAreaName(areaData.area.name)
        setAreaDescription(areaData.area.description || '')

        const servicesData = await ServiceApi.getServices()
        setServices(servicesData)

        const allActions: Action[] = []
        const allReactions: Reaction[] = []

        for (const service of servicesData) {
          try {
            const serviceActions = await ServiceApi.getServiceActions(service.code)
            allActions.push(...serviceActions.map(a => ({ ...a, service })))
          } catch (err) {
            console.error(`Error loading actions for ${service.code}:`, err)
          }

          try {
            const serviceReactions = await ServiceApi.getServiceReactions(service.code)
            allReactions.push(...serviceReactions.map(r => ({ ...r, service })))
          } catch (err) {
            console.error(`Error loading reactions for ${service.code}:`, err)
          }
        }

        setActions(allActions)
        setReactions(allReactions)

        const initialNodes: any[] = []
        const initialEdges: any[] = []

        areaData.actions.forEach((action, index) => {
          const actionDef = allActions.find(a => a.code === action.action_code)
          if (actionDef) {
            initialNodes.push({
              id: `action-${action.id}`,
              type: 'action',
              position: { x: 100, y: 100 + index * 150 },
              data: {
                ...actionDef,
                payload: action.payload,
              },
            })
          } else {
            console.warn(`Action ${action.action_code} not found in catalog`)
          }
        })

        areaData.reactions.forEach((reaction, index) => {
          const reactionDef = allReactions.find(r => r.code === reaction.reaction_code)
          if (reactionDef) {
            initialNodes.push({
              id: `reaction-${reaction.id}`,
              type: 'reaction',
              position: { x: 500, y: 100 + index * 150 },
              data: {
                ...reactionDef,
                payload: reaction.payload,
              },
            })
          } else {
            console.warn(`Reaction ${reaction.reaction_code} not found in catalog`)
          }
        })

        if (initialNodes.length > 0) {
          for (let i = 0; i < initialNodes.length - 1; i++) {
            initialEdges.push({
              id: `edge-${i}`,
              source: initialNodes[i].id,
              target: initialNodes[i + 1].id,
              animated: true,
            })
          }
        }

        setCurrentNodes(initialNodes)
        setCurrentEdges(initialEdges)

      } catch (err: any) {
        console.error('Error loading area data:', err)
        const errorMessage = err?.data?.error || err.message || 'Error while loading AREA.'
        setError(errorMessage)
      } finally {
        setLoading(false)
      }
    }

    if (isAuthenticated && areaId) {
      loadData()
    }
  }, [isAuthenticated, areaId])

  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-[#573280] mx-auto mb-4"/>
          <p className="text-gray-600">Checking authentification...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return null
  }

  const getServiceColor = (index: number) => {
    const colors = ['blue', 'green', 'red', 'yellow', 'purple', 'indigo', 'pink', 'orange']
    return colors[index % colors.length]
  }

  const handleSave = async () => {
    const invalidNodes = currentNodes.filter((node) => {
      const schema = node.data?.payload_schema || {}
      const payload = node.data?.payload || {}
      const requiredFields = schema.required || []
      return requiredFields.some(
        (field: string) => payload[field] === undefined || payload[field] === null || payload[field] === ''
      )
    })

    if (invalidNodes.length > 0) {
      const errorDetails = invalidNodes.map(node => {
        const schema = node.data?.payload_schema || {}
        const payload = node.data?.payload || {}
        const requiredFields = schema.required || []
        const missingFields = requiredFields.filter(
          (field: string) => payload[field] === undefined || payload[field] === null || payload[field] === ''
        )
        return `${node.data?.name || 'Unnamed node'}: ${missingFields.join(', ')}`
      }).join('\n')

      alert(`Required fields missing :\n${errorDetails}`)
      return
    }

    const actionNodes = currentNodes.filter(node => node.type === 'action')
    const reactionNodes = currentNodes.filter(node => node.type === 'reaction')

    if (actionNodes.length === 0) {
      alert('❌ An AREA must contain at least one ACTION.\n\n💡 Drag and drop an action from the left panel.')
      return
    }

    if (reactionNodes.length === 0) {
      alert('❌ An AREA must contain at least one REACTION.\n\n💡 Drag and drop a reaction from the left panel.')
      return
    }

    const connectedNodeIds = new Set<string>()
    currentEdges.forEach(edge => {
      connectedNodeIds.add(edge.source)
      connectedNodeIds.add(edge.target)
    })

    const isolatedNodes = currentNodes.filter(node => !connectedNodeIds.has(node.id))
    if (isolatedNodes.length > 0) {
      const isolatedNodeNames = isolatedNodes.map(node => node.data?.name || 'Unnamed node').join(', ')
      alert(`The following nodes are not connected : ${isolatedNodeNames}\nAll nodes must be connected to form an action → reaction chain.`)
      return
    }

    const hasActionToReactionConnection = currentEdges.some(edge => {
      const sourceNode = currentNodes.find(n => n.id === edge.source)
      const targetNode = currentNodes.find(n => n.id === edge.target)
      return sourceNode?.type === 'action' && targetNode?.type === 'reaction'
    })

    if (!hasActionToReactionConnection) {
      alert('There must be at least one connection between an action and a reaction.')
      return
    }

    try {
      setSaving(true)
      setSaveError(null)
      setSaved(false)

      await AreaApi.updateArea(areaId, {
        name: areaName,
        description: areaDescription,
      })

      if (existingArea) {
        for (const action of existingArea.actions) {
          try {
            await AreaApi.deleteAreaActionById(areaId, action.id)
          } catch (deleteErr) {
            console.warn(`Failed to delete action ${action.id}:`, deleteErr)
          }
        }
        for (const reaction of existingArea.reactions) {
          try {
            await AreaApi.deleteAreaReactionById(areaId, reaction.id)
          } catch (deleteErr) {
            console.warn(`Failed to delete reaction ${reaction.id}:`, deleteErr)
          }
        }
      }

      for (let i = 0; i < actionNodes.length; i++) {
        const node = actionNodes[i]
        if (!node.data.code) {
          throw new Error(`Action at position ${i + 1} has no code`)
        }

        const payload = node.data.payload || {}

        try {
          await AreaApi.createAreaAction(areaId, {
            action_code: node.data.code,
            payload: payload,
          })
        } catch (actionErr: any) {
          const errorMsg = actionErr?.data?.details || actionErr?.data?.error || actionErr.message || actionErr
          throw new Error(`Failed to create action "${node.data.name || node.data.code}": ${errorMsg}`)
        }
      }

      for (let i = 0; i < reactionNodes.length; i++) {
        const node = reactionNodes[i]
        if (!node.data.code) {
          throw new Error(`Reaction at position ${i + 1} has no code`)
        }

        const payload = node.data.payload || {}

        try {
          await AreaApi.createAreaReaction(areaId, {
            reaction_code: node.data.code,
            payload: payload,
          })
        } catch (reactionErr: any) {
          const errorMsg = reactionErr?.data?.details || reactionErr?.data?.error || reactionErr.message || reactionErr
          throw new Error(`Failed to create reaction "${node.data.name || node.data.code}": ${errorMsg}`)
        }
      }

      setSaved(true)
      setTimeout(() => {
        router.push('/areas/workspace')
      }, 1500)
    } catch (err: any) {
      console.error('Save error:', err)
      setSaveError(err.message || 'Error while saving AREA.')
    } finally {
      setSaving(false)
    }
  }

  const allPayloadsValid = currentNodes.every((node) => {
    const schema = node.data?.payload_schema || {}
    const payload = node.data?.payload || {}

    const requiredFields = schema.required || []
    const missing = requiredFields.filter(
      (field: string) => payload[field] === undefined || payload[field] === null || payload[field] === ''
    )

    return missing.length === 0
  })

  const isAreaStructureValid = () => {
    const actionNodes = currentNodes.filter(node => node.type === 'action')
    const reactionNodes = currentNodes.filter(node => node.type === 'reaction')

    if (actionNodes.length === 0 || reactionNodes.length === 0) {
      return false
    }

    const connectedNodeIds = new Set<string>()
    currentEdges.forEach(edge => {
      connectedNodeIds.add(edge.source)
      connectedNodeIds.add(edge.target)
    })

    const isolatedNodes = currentNodes.filter(node => !connectedNodeIds.has(node.id))
    if (isolatedNodes.length > 0) {
      return false
    }

    const hasActionToReactionConnection = currentEdges.some(edge => {
      const sourceNode = currentNodes.find(n => n.id === edge.source)
      const targetNode = currentNodes.find(n => n.id === edge.target)
      return sourceNode?.type === 'action' && targetNode?.type === 'reaction'
    })

    return hasActionToReactionConnection
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/areas/workspace">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="h-4 w-4 mr-2"/>
                  Back
                </Button>
              </Link>
              <div className="border-l border-gray-300 h-6"/>
              <h1 className="text-xl font-semibold text-gray-900">Edit: {areaName}</h1>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 text-sm">
                {currentNodes.length === 0 ? (
                  <span className="text-gray-500">No nodes</span>
                ) : !isAreaStructureValid() ? (
                  <span className="text-orange-600">Incomplete structure</span>
                ) : !allPayloadsValid ? (
                  <span className="text-red-600">Missing fields</span>
                ) : (
                  <span className="text-green-600">Ready to save</span>
                )}
              </div>

              <Button variant="outline" size="sm" onClick={handleSave} disabled={saving || currentNodes.length === 0}>
                {saving ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin"/>
                ) : saved ? (
                  <CheckCircle className="h-4 w-4 mr-2 text-green-600"/>
                ) : (
                  <Save className="h-4 w-4 mr-2"/>
                )}
                {saving ? 'Saving...' : saved ? 'Saved !' : 'Save changes'}
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        {error && (
          <Alert className="mb-4 bg-red-50 border-red-200 text-red-800">
            {error}
          </Alert>
        )}
        {saveError && (
          <Alert className="mb-4 bg-red-50 border-red-200 text-red-800">
            {saveError}
          </Alert>
        )}
        {saved && (
          <Alert className="mb-4 bg-green-50 border-green-200 text-green-800">AREA updated successfully!</Alert>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-1">
            <Card className="sticky top-24 mb-6">
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Area Details</CardTitle>
                <CardDescription>Name & Description</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Name</label>
                  <input type="text" value={areaName} onChange={(e) => setAreaName(e.target.value)} placeholder="Area name" className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#573280] focus:border-[#573280]"/>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Description</label>
                  <textarea rows={3} value={areaDescription} onChange={(e) => setAreaDescription(e.target.value)} className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#573280] focus:border-[#573280] resize-y"/>
                </div>
              </CardContent>
            </Card>

            <Card className="sticky top-24 max-h-[calc(100vh-120px)] overflow-y-auto">
              <CardHeader>
                <CardTitle className="text-lg">Components</CardTitle>
                <CardDescription>Drag and drop to create an area</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {loading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin text-[#573280]"/>
                  </div>
                ) : (
                  <>
                    <div>
                      <h3 className="text-sm font-semibold text-gray-700 mb-2 sticky top-0 bg-white py-2">
                        Availables Actions ({actions.length})
                      </h3>
                      <div className="space-y-2">
                        {actions.map((action, idx) => {
                          const color = getServiceColor(idx)
                          const keyStr = `${action.service?.code ?? 'unknown'}:${String(action.id)}`
                          return (
                            <div
                              key={keyStr}
                              className={`p-3 bg-${color}-50 border border-${color}-200 rounded-lg cursor-move hover:bg-${color}-100 transition-colors`}
                              draggable
                              onDragStart={(e) => {
                                e.dataTransfer.setData('application/reactflow', JSON.stringify({
                                  type: 'action',
                                  action,
                                  color,
                                }))
                              }}
                            >
                              <div className="flex items-center gap-2">
                                <div className={`w-8 h-8 rounded-lg bg-${color}-500 flex items-center justify-center text-white text-sm`}>
                                  {action.icon || action.service?.icon || '⚡'}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-medium text-gray-900 truncate">
                                    {action.service?.name || 'Service'}
                                  </p>
                                  <p className="text-xs text-gray-500 truncate">{action.name}</p>
                                </div>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>

                    <div className="border-t border-gray-200 pt-4">
                      <h3 className="text-sm font-semibold text-gray-700 mb-2 sticky top-0 bg-white py-2">
                        Availables Reactions ({reactions.length})
                      </h3>
                      <div className="space-y-2">
                        {reactions.map((reaction, idx) => {
                          const color = getServiceColor((idx + actions.length) % 8)
                          const keyStr = `${reaction.service?.code ?? 'unknown'}:${String(reaction.id)}`
                          return (
                            <div
                              key={keyStr}
                              className={`p-3 bg-${color}-50 border border-${color}-200 rounded-lg cursor-move hover:bg-${color}-100 transition-colors`}
                              draggable
                              onDragStart={(e) => {
                                e.dataTransfer.setData('application/reactflow', JSON.stringify({
                                  type: 'reaction',
                                  reaction,
                                  color,
                                }))
                              }}
                            >
                              <div className="flex items-center gap-2">
                                <div className={`w-8 h-8 rounded-lg bg-${color}-500 flex items-center justify-center text-white text-sm`}>
                                  {reaction.icon || reaction.service?.icon || '⚡'}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-medium text-gray-900 truncate">
                                    {reaction.service?.name || 'Service'}
                                  </p>
                                  <p className="text-xs text-gray-500 truncate">{reaction.name}</p>
                                </div>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-3">
            <Card className="h-[calc(100vh-200px)]">
              <CardContent className="p-0 h-full">
                {!loading && (
                  <AreaBuilder
                    key={`area-builder-${areaId}`}
                    actions={actions}
                    reactions={reactions}
                    initialNodes={currentNodes}
                    initialEdges={currentEdges}
                    onNodesChange={setCurrentNodes}
                    onEdgesChange={setCurrentEdges}
                  />
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

