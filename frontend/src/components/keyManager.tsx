"use client"

import { useState, useEffect, type FormEvent } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Spinner } from "@/components/ui/spinner"
import { Badge } from "@/components/ui/badge"
import { ServiceApi, UserService } from "@/lib/api/service"
import { API_BASE_URL } from "@/lib/api/api"

const SERVICE_AUTH_TYPES: Record<string, "api_key" | "oauth2" | "none"> = {
  google: "oauth2",
  spotify: "oauth2",
  github: "oauth2",
  openweather: "api_key",
  chess: "api_key",
  brawlstars: "api_key",
  clashroyale: "api_key",
  steam: "api_key",
  cron: "none",
  notify: "none",
  gmail: "none",
  googleCalendar: "none",
  googleTask: "none",
  discord: "none",
}

function getServiceAuthType(code: string): "api_key" | "oauth2" | "none" {
  return SERVICE_AUTH_TYPES[code] || "none"
}

interface Service {
  code: string
  name: string
  auth_type: "api_key" | "oauth2" | "none"
  connected: boolean
}

interface ServiceKey {
  id: number
  service_code: string
  service_name: string
  api_key?: string
  expires_at?: string
}

interface ServiceKeyManagerProps {
  userId: number
  refreshTrigger?: string | null
}

export function ServiceKeyManager({ userId, refreshTrigger }: ServiceKeyManagerProps) {
  const [services, setServices] = useState<Service[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [selectedService, setSelectedService] = useState<Service | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const fetchServices = async () => {
    try {
      setIsLoading(true)
      setError(null)
      const userServices = await ServiceApi.getUserServices()
      const allServices = await ServiceApi.getServices()

      const servicesWithConnection = allServices.map(service => {
        const userService = userServices.find(us => us.code === service.code)
        const auth_type = getServiceAuthType(service.code)

        return {
          code: service.code,
          name: service.name,
          auth_type,
          connected: userService?.connected || false
        }
      })

      const availableServices = servicesWithConnection.filter(s => s.auth_type !== "none")

      setServices(availableServices)
    } catch (err: unknown) {
      setError((err as Error)?.message || 'Failed to load services')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchServices()
  }, [refreshTrigger])

  const handleServiceChange = (serviceCode: string) => {
    const service = services.find((s) => s.code === serviceCode && !s.connected)
    setSelectedService(service || null)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!selectedService) return

    try {
      setError(null)
      setSuccess(null)

      if (selectedService.auth_type === "oauth2") {
        window.location.href = ServiceApi.getServiceLoginUrl(selectedService.code)
      } else if (selectedService.auth_type === "api_key") {
        const apiKeyInput = (e.target as HTMLFormElement).querySelector<HTMLInputElement>('#api_key')
        const apiKey = apiKeyInput?.value

        if (!apiKey || apiKey.trim() === '') {
          setError('Please enter an API key')
          return
        }

        await ServiceApi.saveApiKey(selectedService.code, apiKey.trim())
        setSuccess(`API key saved successfully for ${selectedService.name}!`)
        await fetchServices()
        setIsFormOpen(false)
        setSelectedService(null)
      }
    } catch (err: unknown) {
      setError((err as Error)?.message || 'Failed to connect service')
    }
  }

  const handleDelete = async (serviceCode: string) => {
    if (!confirm("Are you sure you want to disconnect this service?")) return

    try {
      setError(null)
      setSuccess(null)
      await ServiceApi.disconnectService(serviceCode)
      setSuccess(`Successfully disconnected from ${serviceCode}`)
      await fetchServices()
    } catch (err: unknown) {
      setError((err as Error)?.message || 'Failed to disconnect service')
    }
  }

  const handleRefresh = async (serviceCode: string) => {
    try {
      setError(null)
      setSuccess(null)
      await ServiceApi.refreshServiceToken(serviceCode)
      setSuccess(`Successfully refreshed token for ${serviceCode}`)
      await fetchServices()
    } catch (err: unknown) {
      setError((err as Error)?.message || 'Failed to refresh token')
    }
  }

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Service Keys</CardTitle>
          <CardDescription>Manage your connected services</CardDescription>
        </CardHeader>
        <CardContent className="flex justify-center py-8">
          <Spinner className="h-8 w-8"/>
        </CardContent>
      </Card>
    )
  }

  const connectedServices = services.filter(s => s.connected)
  const availableServices = services.filter(s => !s.connected)

  return (
    <Card>
      <CardHeader className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <CardTitle>Service Keys</CardTitle>
          <CardDescription>Manage your API keys and OAuth2 connections</CardDescription>
        </div>
        <Button className="bg-[#573280] hover:bg-[#23022E]" onClick={() => setIsFormOpen(!isFormOpen)}>
          {isFormOpen ? "Close" : "Add Service"}
        </Button>
      </CardHeader>

      {isFormOpen && (
        <CardContent className="border-t border-gray-200 mb-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="service">Service</Label>
              <select
                id="service"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={selectedService?.code || ""}
                onChange={(e) => handleServiceChange(e.target.value)}
                required
              >
                <option value="">Select a service</option>
                {availableServices.map((service) => (
                  <option key={service.code} value={service.code}>
                    {service.name} ({service.auth_type})
                  </option>
                ))}
              </select>
            </div>

            {selectedService?.auth_type === "api_key" && (
              <div className="grid gap-2">
                <Label htmlFor="api_key">API Key</Label>
                <Input
                  id="api_key"
                  type="password"
                  placeholder="Enter your API key"
                  required
                />
                <p className="text-xs text-muted-foreground">
                  Your API key will be securely stored and encrypted.
                </p>
              </div>
            )}

            {selectedService?.auth_type === "oauth2" && (
              <div className="rounded-lg border border-border bg-muted/50 p-4 text-sm text-gray-600">
                You'll be redirected to {selectedService.name} to authorize access.
              </div>
            )}

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setIsFormOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" className="bg-[#573280] hover:bg-[#23022E]" disabled={!selectedService}>
                {selectedService?.auth_type === "oauth2" ? "Connect with OAuth2" : "Save API Key"}
              </Button>
            </div>
          </form>
        </CardContent>
      )}

      <CardContent>
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md text-red-700 text-sm">
            {error}
          </div>
        )}
        {success && (
          <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-md text-green-700 text-sm">
            {success}
          </div>
        )}

        {connectedServices.length === 0 ? (
          <div className="text-center py-12 text-gray-600">No services connected yet.</div>
        ) : (
          <div className="space-y-4">
            {connectedServices.map((service) => (
              <div key={service.code} className="flex items-center justify-between p-4 border rounded-lg hover:border-[#573280] transition-colors">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-semibold">{service.name}</h3>
                    <Badge variant="default">Connected</Badge>
                    <Badge variant="outline">{service.auth_type}</Badge>
                  </div>
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">Service:</span> {service.code}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {service.auth_type === "oauth2" && (
                    <Button variant="outline" size="sm" onClick={() => handleRefresh(service.code)}>
                      Refresh
                    </Button>
                  )}
                  <Button variant="outline" size="sm" onClick={() => handleDelete(service.code)} className="hover:text-red-500 hover:border-red-500">
                    Disconnect
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
