'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/lib/hooks/useAuth'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, Plus, Play, Pause, Trash2, Settings, Loader2, Edit } from 'lucide-react'
import { AreaApi, Area } from '@/lib/api/area'
import { Alert } from '@/components/ui/alert'

export default function AreasPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth()
  const router = useRouter()
  const [areas, setAreas] = useState<Area[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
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
      } catch (err: unknown) {
        console.error('Error loading areas:', err)
        setError((err as Error)?.message || 'Error while getting AREAs')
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
      setAreas((prev) =>
        prev.map((a) =>
          a.id === area.id ? { ...a, is_enabled: !a.is_enabled } : a
        )
      )

      if (area.is_enabled) {
        await AreaApi.disableArea(area.id)
      } else {
        await AreaApi.enableArea(area.id)
      }
    } catch (err: unknown) {
      console.error('Error toggling area:', err)
      setError((err as Error)?.message || 'Error while editing AREA')

      setAreas((prev) =>
        prev.map((a) =>
          a.id === area.id ? { ...a, is_enabled: area.is_enabled } : a
        )
      )
    }
  }

  const deleteArea = async (areaId: number) => {
    if (!confirm('Do you want to delete this workflow ?')) {
      return
    }

    try {
      await AreaApi.deleteArea(areaId)
      setAreas((prev) => prev.filter((a) => a.id !== areaId))
    } catch (err: unknown) {
      console.error('Error deleting area:', err)
      setError((err as Error)?.message || 'Error while deleting AREA')
    }
  }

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

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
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
              <h1 className="text-xl font-semibold text-gray-900">My Areas</h1>
            </div>
            <Link href="/areas">
              <Button className="bg-[#573280] hover:bg-[#23022E]">
                <Plus className="h-4 w-4 mr-2"/>
                New AREA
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
              <Loader2 className="h-12 w-12 animate-spin text-[#573280] mx-auto mb-4"/>
              <p className="text-gray-600">Chargement de vos workflows...</p>
            </div>
          </div>
        ) : areas.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-[#573280]/10 flex items-center justify-center">
              <Plus className="h-12 w-12 text-[#573280]"/>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">No workflow yet</h2>
            <p className="text-gray-600 mb-6">Create your first workflow to automate your tasks</p>
            <Link href="/areas">
              <Button className="bg-[#573280] hover:bg-[#23022E]">
                <Plus className="h-4 w-4 mr-2"/>
                Create my first workflow
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {areas.map((area) => (
              <Card key={area.id} className="hover:shadow-lg transition-shadow cursor-pointer group" onClick={() => router.push(`/areas/${area.id}/edit`)}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <CardTitle className="text-lg group-hover:text-[#573280] transition-colors">{area.name}</CardTitle>
                        <div className={`w-2 h-2 rounded-full ${area.is_enabled ? 'bg-green-500' : 'bg-gray-400'}`}/>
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
                      <Button variant="outline" size="sm" onClick={(e) => { e.stopPropagation(); toggleArea(area); }} className={area.is_enabled ? 'text-orange-600 hover:text-orange-700' : 'text-green-600 hover:text-green-700'}>
                        {area.is_enabled ? (
                          <>
                            <Pause className="h-4 w-4 mr-1"/>
                            Pause
                          </>
                        ) : (
                          <>
                            <Play className="h-4 w-4 mr-1"/>
                            Activate
                          </>
                        )}
                      </Button>
                      <Button variant="outline" size="sm" onClick={(e) => { e.stopPropagation(); router.push(`/areas/${area.id}/edit`); }} className="text-[#573280] hover:text-[#23022E] hover:bg-[#573280]/10">
                        <Edit className="h-4 w-4"/>
                      </Button>
                    </div>
                    <Button variant="outline" size="sm" onClick={(e) => { e.stopPropagation(); deleteArea(area.id); }} className="text-red-600 hover:text-red-700 hover:bg-red-50">
                      <Trash2 className="h-4 w-4"/>
                    </Button>
                  </div>
                  <div className="mt-4 text-xs text-gray-500">
                    Created {new Date(area.createdAt).toLocaleDateString('fr-FR')}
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

