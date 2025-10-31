'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'
import { useAuth } from '@/lib/hooks/useAuth'
import { useArea } from '@/lib/hooks/useArea'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, Play, Save, Loader2, CheckCircle } from 'lucide-react'
import Link from 'next/link'
import { ServiceApi, Service } from '@/lib/api/service'
import { Action } from '@/lib/api/action'
import { Reaction } from '@/lib/api/reaction'
import { Alert } from '@/components/ui/alert'

const AreaBuilder = dynamic<{actions: Action[], reactions: Reaction[], onNodesChange?: (nodes: any[]) => void, onEdgesChange?: (edges: any[]) => void }>(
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

export default function AreaPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth()
  const router = useRouter()
  const { saving, error: saveError, saveArea } = useArea()
  const [areaName, setAreaName] = useState('Test')
  const [areaDescription, setAreaDescription] = useState('')
  const [services, setServices] = useState<Service[]>([])
  const [actions, setActions] = useState<Action[]>([])
  const [reactions, setReactions] = useState<Reaction[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [currentNodes, setCurrentNodes] = useState<any[]>([])
  const [currentEdges, setCurrentEdges] = useState<any[]>([])
  const [saved, setSaved] = useState(false)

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
      } catch (err: unknown) {
        setError((err as Error)?.message || 'Error while loading datas.')
      } finally {
        setLoading(false)
      }
    }

    if (isAuthenticated) {
      loadData()
    }
  }, [isAuthenticated])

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

      alert(`Champs obligatoires manquants :\n${errorDetails}`)
      return
    }


    const actionNodes = currentNodes.filter(node => node.type === 'action')
    const reactionNodes = currentNodes.filter(node => node.type === 'reaction')

    if (actionNodes.length === 0) {
      alert('❌ Une AREA doit contenir au moins une ACTION.\n\n💡 Glissez-déposez une action depuis la liste de gauche.')
      return
    }

    if (reactionNodes.length === 0) {
      alert('❌ Une AREA doit contenir au moins une RÉACTION.\n\n💡 Glissez-déposez une réaction depuis la liste de gauche.')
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
      alert(`Les nœuds suivants ne sont pas connectés : ${isolatedNodeNames}\nTous les nœuds doivent être connectés pour former une chaîne action → réaction.`)
      return
    }

    // Vérifier qu'il y a au moins une connexion action → réaction
    const hasActionToReactionConnection = currentEdges.some(edge => {
      const sourceNode = currentNodes.find(n => n.id === edge.source)
      const targetNode = currentNodes.find(n => n.id === edge.target)
      return sourceNode?.type === 'action' && targetNode?.type === 'reaction'
    })

    if (!hasActionToReactionConnection) {
      alert('Il doit y avoir au moins une connexion entre une action et une réaction.')
      return
    }

    try {
      setSaved(false)
      await saveArea({
        name: areaName,
        description: areaDescription,
        nodes: currentNodes,
        edges: currentEdges,
      })
      setSaved(true)
      setTimeout(() => {
        router.push('/areas/workspace')
      }, 1500)
    } catch (err: unknown) {
      console.error('Save error:', (err as Error)?.message)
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
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="h-4 w-4 mr-2"/>
                  Back
                </Button>
              </Link>
              <div className="border-l border-gray-300 h-6"/>
              <h1 className="text-xl font-semibold text-gray-900">{areaName}</h1>
            </div>
            <div className="flex items-center gap-3">
              {/* Indicateur de validation */}
              <div className="flex items-center gap-2 text-sm">
                {currentNodes.length === 0 ? (
                  <span className="text-gray-500">Aucun nœud</span>
                ) : !isAreaStructureValid() ? (
                  <span className="text-orange-600">Structure incomplète</span>
                ) : !allPayloadsValid ? (
                  <span className="text-red-600">Champs manquants</span>
                ) : (
                  <span className="text-green-600">Prêt à sauvegarder</span>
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
                {saving ? 'Saving...' : saved ? 'Saved !' : 'Save'}
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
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
          <Alert className="mb-4 bg-green-50 border-green-200 text-green-800">Area saved !</Alert>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar - Available Actions/Reactions */}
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

          {/* Area Canvas */}
          <div className="lg:col-span-3">
            <Card className="h-[calc(100vh-200px)]">
              <CardContent className="p-0 h-full">
                <AreaBuilder actions={actions} reactions={reactions} onNodesChange={setCurrentNodes} onEdgesChange={setCurrentEdges}/>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
