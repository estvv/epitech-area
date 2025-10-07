'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/lib/hooks/useAuth'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, Plus, Play, Pause, Trash2, Settings, Loader2 } from 'lucide-react'
import { AreaApi, Area } from '@/lib/api'
import { Alert } from '@/components/ui/alert'

export default function AreasPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth()
  const router = useRouter()
  const [areas, setAreas] = useState<Area[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // Attendre que l'authentification soit vérifiée
    if (!authLoading && !isAuthenticated) {
      router.push('/auth/login')
    }
  }, [isAuthenticated, authLoading, router])

  useEffect(() => {
    const loadAreas = async () => {
      try {
        setLoading(true)
        setError(null)
        const areasData = await AreaApi.getAreas()
        setAreas(areasData)
      } catch (err: any) {
        console.error('Error loading areas:', err)
        setError(err.message || 'Erreur lors du chargement des workflows')
      } finally {
        setLoading(false)
      }
    }

    if (isAuthenticated) {
      loadAreas()
    }
  }, [isAuthenticated])

  const toggleArea = async (area: Area) => {
    try {
      if (area.enabled) {
        await AreaApi.disableArea(area.id)
      } else {
        await AreaApi.enableArea(area.id)
      }
      // Recharger les areas
      const areasData = await AreaApi.getAreas()
      setAreas(areasData)
    } catch (err: any) {
      console.error('Error toggling area:', err)
      setError(err.message || 'Erreur lors de la modification du workflow')
    }
  }

  const deleteArea = async (areaId: number) => {
    if (!confirm('Voulez-vous vraiment supprimer ce workflow ?')) {
      return
    }

    try {
      await AreaApi.deleteArea(areaId)
      setAreas((prev) => prev.filter((a) => a.id !== areaId))
    } catch (err: any) {
      console.error('Error deleting area:', err)
      setError(err.message || 'Erreur lors de la suppression du workflow')
    }
  }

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

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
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
              <h1 className="text-xl font-semibold text-gray-900">Mes Workflows</h1>
            </div>
            <Link href="/workflow">
              <Button className="bg-[#573280] hover:bg-[#23022E]">
                <Plus className="h-4 w-4 mr-2" />
                Nouveau workflow
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        {error && (
          <Alert className="mb-4 bg-red-50 border-red-200 text-red-800">
            {error}
          </Alert>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="text-center">
              <Loader2 className="h-12 w-12 animate-spin text-[#573280] mx-auto mb-4" />
              <p className="text-gray-600">Chargement de vos workflows...</p>
            </div>
          </div>
        ) : areas.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-[#573280]/10 flex items-center justify-center">
              <Plus className="h-12 w-12 text-[#573280]" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Aucun workflow pour le moment</h2>
            <p className="text-gray-600 mb-6">Créez votre premier workflow pour automatiser vos tâches</p>
            <Link href="/workflow">
              <Button className="bg-[#573280] hover:bg-[#23022E]">
                <Plus className="h-4 w-4 mr-2" />
                Créer mon premier workflow
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {areas.map((area) => (
              <Card key={area.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <CardTitle className="text-lg">{area.name}</CardTitle>
                        <div className={`w-2 h-2 rounded-full ${area.enabled ? 'bg-green-500' : 'bg-gray-400'}`} />
                      </div>
                      {area.description && (
                        <CardDescription className="line-clamp-2">{area.description}</CardDescription>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => toggleArea(area)}
                        className={area.enabled ? 'text-orange-600 hover:text-orange-700' : 'text-green-600 hover:text-green-700'}
                      >
                        {area.enabled ? (
                          <>
                            <Pause className="h-4 w-4 mr-1" />
                            Pause
                          </>
                        ) : (
                          <>
                            <Play className="h-4 w-4 mr-1" />
                            Activer
                          </>
                        )}
                      </Button>
                      <Button variant="outline" size="sm">
                        <Settings className="h-4 w-4" />
                      </Button>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => deleteArea(area.id)}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="mt-4 text-xs text-gray-500">
                    Créé le {new Date(area.createdAt).toLocaleDateString('fr-FR')}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

