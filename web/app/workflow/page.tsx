'use client'

import { useEffect, useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'
import { useAuth } from '@/lib/hooks/useAuth'
import { useWorkflow } from '@/lib/hooks/useWorkflow'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, Play, Save, Loader2, CheckCircle } from 'lucide-react'
import Link from 'next/link'
import { ServiceApi, Action, Reaction, Service } from '@/lib/api'
import { Alert } from '@/components/ui/alert'

// Dynamically import WorkflowBuilder to avoid SSR issues with ReactFlow
const WorkflowBuilder = dynamic<{
  actions: Action[]
  reactions: Reaction[]
  onNodesChange?: (nodes: any[]) => void
  onEdgesChange?: (edges: any[]) => void
}>(
  () => import('@/components/WorkflowBuilder').then((mod) => mod.default),
  {
    ssr: false,
    loading: () => (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#573280] mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement du workflow...</p>
        </div>
      </div>
    ),
  }
)

export default function WorkflowPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth()
  const router = useRouter()
  const { saving, error: saveError, saveWorkflow } = useWorkflow()
  const [workflowName, setWorkflowName] = useState('Mon nouveau workflow')
  const [workflowDescription, setWorkflowDescription] = useState('')
  const [services, setServices] = useState<Service[]>([])
  const [actions, setActions] = useState<Action[]>([])
  const [reactions, setReactions] = useState<Reaction[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [currentNodes, setCurrentNodes] = useState<any[]>([])
  const [currentEdges, setCurrentEdges] = useState<any[]>([])
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    // Attendre que l'authentification soit vérifiée
    if (!authLoading && !isAuthenticated) {
      router.push('/auth/login')
    }
  }, [isAuthenticated, authLoading, router])

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true)
        setError(null)

        console.log('🔄 Chargement des services...')
        // Charger tous les services
        const servicesData = await ServiceApi.getServices()
        console.log('✅ Services chargés:', servicesData)
        setServices(servicesData)

        // Charger les actions et réactions de tous les services
        const allActions: Action[] = []
        const allReactions: Reaction[] = []

        for (const service of servicesData) {
          try {
            console.log(`🔄 Chargement des actions pour ${service.name}...`)
            const serviceActions = await ServiceApi.getServiceActions(service.code)
            console.log(`✅ Actions pour ${service.name}:`, serviceActions)
            allActions.push(...serviceActions.map(a => ({ ...a, service })))
          } catch (err) {
            console.error(`❌ Error loading actions for ${service.code}:`, err)
          }

          try {
            console.log(`🔄 Chargement des réactions pour ${service.name}...`)
            const serviceReactions = await ServiceApi.getServiceReactions(service.code)
            console.log(`✅ Réactions pour ${service.name}:`, serviceReactions)
            allReactions.push(...serviceReactions.map(r => ({ ...r, service })))
          } catch (err) {
            console.error(`❌ Error loading reactions for ${service.code}:`, err)
          }
        }

        console.log('📊 Total actions:', allActions.length)
        console.log('📊 Total réactions:', allReactions.length)
        setActions(allActions)
        setReactions(allReactions)
      } catch (err: any) {
        console.error('❌ Error loading data:', err)
        setError(err.message || 'Erreur lors du chargement des données')
      } finally {
        setLoading(false)
      }
    }

    if (isAuthenticated) {
      loadData()
    }
  }, [isAuthenticated])

  // Afficher un loader pendant la vérification de l'authentification
  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-[#573280] mx-auto mb-4" />
          <p className="text-gray-600">Vérification de l'authentification...</p>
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
    try {
      setSaved(false)
      await saveWorkflow({
        name: workflowName,
        description: workflowDescription,
        nodes: currentNodes,
        edges: currentEdges,
      })
      setSaved(true)
      setTimeout(() => {
        router.push('/areas')
      }, 1500)
    } catch (err) {
      console.error('Save error:', err)
    }
  }

  const handleTest = () => {
    alert('Fonctionnalité de test à venir!')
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
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Retour
                </Button>
              </Link>
              <div className="border-l border-gray-300 h-6" />
              <h1 className="text-xl font-semibold text-gray-900">{workflowName}</h1>
            </div>
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={handleSave}
                disabled={saving || currentNodes.length === 0}
              >
                {saving ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : saved ? (
                  <CheckCircle className="h-4 w-4 mr-2 text-green-600" />
                ) : (
                  <Save className="h-4 w-4 mr-2" />
                )}
                {saving ? 'Sauvegarde...' : saved ? 'Sauvegardé !' : 'Sauvegarder'}
              </Button>
              <Button
                size="sm"
                className="bg-[#573280] hover:bg-[#23022E]"
                onClick={handleTest}
                disabled={currentNodes.length === 0}
              >
                <Play className="h-4 w-4 mr-2" />
                Tester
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
          <Alert className="mb-4 bg-green-50 border-green-200 text-green-800">
            Workflow sauvegardé avec succès ! Redirection...
          </Alert>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar - Available Actions/Reactions */}
          <div className="lg:col-span-1">
            <Card className="sticky top-24 max-h-[calc(100vh-120px)] overflow-y-auto">
              <CardHeader>
                <CardTitle className="text-lg">Composants</CardTitle>
                <CardDescription>Glissez-déposez pour créer votre workflow</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {loading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin text-[#573280]" />
                  </div>
                ) : (
                  <>
                    <div>
                      <h3 className="text-sm font-semibold text-gray-700 mb-2 sticky top-0 bg-white py-2">
                        Actions (Triggers) ({actions.length})
                      </h3>
                      <div className="space-y-2">
                        {actions.map((action, idx) => {
                          const color = getServiceColor(idx)
                          return (
                            <div
                              key={action.id}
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
                        Réactions ({reactions.length})
                      </h3>
                      <div className="space-y-2">
                        {reactions.map((reaction, idx) => {
                          const color = getServiceColor(idx + actions.length)
                          return (
                            <div
                              key={reaction.id}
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

          {/* Workflow Canvas */}
          <div className="lg:col-span-3">
            <Card className="h-[calc(100vh-200px)]">
              <CardContent className="p-0 h-full">
                <WorkflowBuilder
                  actions={actions}
                  reactions={reactions}
                  onNodesChange={setCurrentNodes}
                  onEdgesChange={setCurrentEdges}
                />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

