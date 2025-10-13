"use client"

import { useState, useEffect, type FormEvent } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Spinner } from "@/components/ui/spinner"
import { Badge } from "@/components/ui/badge"

interface Service {
  code: string
  name: string
  auth_type: "api_key" | "oauth2"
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
}

export function ServiceKeyManager({ userId }: ServiceKeyManagerProps) {
  const [keys, setKeys] = useState<ServiceKey[]>([])
  const [services, setServices] = useState<Service[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [selectedService, setSelectedService] = useState<Service | null>(null)
  const [formData, setFormData] = useState({ service_code: "", api_key: "" })

  useEffect(() => {
    setTimeout(() => {
      setServices([
        { code: "github", name: "GitHub", auth_type: "oauth2" },
        { code: "openweather", name: "OpenWeather", auth_type: "api_key" },
        { code: "spotify", name: "Spotify", auth_type: "oauth2" },
      ])
      setKeys([
        {
          id: 1,
          service_code: "openweather",
          service_name: "OpenWeather",
          api_key: "30349e8a59b43d25",
          expires_at: new Date(Date.now() + 14 * 24 * 3600 * 1000).toISOString(),
        },
      ])
      setIsLoading(false)
    }, 800)
  }, [])

  const handleServiceChange = (serviceCode: string) => {
    const service = services.find((s) => s.code === serviceCode)
    setSelectedService(service || null)
    setFormData({ ...formData, service_code: serviceCode })
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!selectedService) return

    if (selectedService.auth_type === "oauth2") {
      alert(`Redirecting to ${selectedService.name} OAuth2 flow...`)
    } else {
      const newKey: ServiceKey = {
        id: keys.length + 1,
        service_code: selectedService.code,
        service_name: selectedService.name,
        api_key: formData.api_key,
      }
      setKeys([...keys, newKey])
      alert(`Added API key for ${selectedService.name}`)
    }

    setIsFormOpen(false)
    setFormData({ service_code: "", api_key: "" })
    setSelectedService(null)
  }

  const handleDelete = (serviceCode: string) => {
    if (!confirm("Are you sure you want to disconnect this service?")) return
    setKeys(keys.filter((k) => k.service_code !== serviceCode))
  }

  const handleRefresh = (serviceCode: string) => {
    alert(`Refreshing token for ${serviceCode}...`)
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
              <select id="service" className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={formData.service_code} onChange={(e) => handleServiceChange(e.target.value)} required>
                <option value="">Select a service</option>
                {services.map((service) => (
                  <option key={service.code} value={service.code}>
                    {service.name} ({service.auth_type})
                  </option>
                ))}
              </select>
            </div>

            {selectedService?.auth_type === "api_key" && (
              <div className="grid gap-2">
                <Label htmlFor="api_key">API Key</Label>
                <Input id="api_key" type="password" placeholder="Enter your API key" value={formData.api_key} onChange={(e) => setFormData({ ...formData, api_key: e.target.value })} required/>
                <p className="text-xs text-muted-foreground">
                  Your API key will be securely stored and encrypted.
                </p>
              </div>
            )}

            {selectedService?.auth_type === "oauth2" && (
              <div className="rounded-lg border border-border bg-muted/50 p-4 text-sm text-gray-600">
                You’ll be redirected to {selectedService.name} to authorize access.
              </div>
            )}

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setIsFormOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" className="bg-[#573280] hover:bg-[#23022E]" disabled={!selectedService}>
                {selectedService?.auth_type === "oauth2" ? "Connect with OAuth2" : "Add Key"}
              </Button>
            </div>
          </form>
        </CardContent>
      )}

      <CardContent>
        {keys.length === 0 ? (
          <div className="text-center py-12 text-gray-600">No services connected yet.</div>
        ) : (
          <div className="space-y-4">
            {keys.map((key) => {
              const service = services.find((s) => s.code === key.service_code)
              const isExpiringSoon =
                key.expires_at && new Date(key.expires_at).getTime() - Date.now() < 7 * 24 * 60 * 60 * 1000

              return (
                <div key={key.id} className="flex items-center justify-between p-4 border rounded-lg hover:border-[#573280] transition-colors">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold">{key.service_name}</h3>
                      <Badge variant={isExpiringSoon ? "destructive" : "default"}>
                        {isExpiringSoon ? "Expiring Soon" : "Active"}
                      </Badge>
                      <Badge variant="outline">{service?.auth_type}</Badge>
                    </div>
                    {key.api_key && (
                      <p className="text-sm text-gray-600">
                        <span className="font-medium">Key:</span> {key.api_key.substring(0, 10)}...
                      </p>
                    )}
                    {key.expires_at && (
                      <p className="text-sm text-gray-600">
                        <span className="font-medium">Expires:</span>{" "}
                        {new Date(key.expires_at).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {service?.auth_type === "oauth2" && (
                      <Button variant="outline" size="sm" onClick={() => handleRefresh(key.service_code)}>
                        Refresh
                      </Button>
                    )}
                    <Button variant="outline" size="sm" onClick={() => handleDelete(key.service_code)} className="hover:text-red-500 hover:border-red-500">
                      Disconnect
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
