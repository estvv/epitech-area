"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useAuth } from "@/lib/hooks/useAuth"
import { ServiceKeyManager } from "@/components/keyManager"
import { Spinner } from "@/components/ui/spinner"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Notification } from "@/components/ui/notification"
import { UserApi } from "@/lib/api/user"

export default function ProfilePage() {
  const { isAuthenticated, user, isLoading, fetchUser } = useAuth()
  const router = useRouter()

  const [name, setName] = useState<string>(user?.name ?? "")
  const [email, setEmail] = useState<string>(user?.email ?? "")
  const [isSaving, setIsSaving] = useState<boolean>(false)
  const [notif, setNotif] = useState<{ message: string; type: "success" | "error" } | null>(null)
  const [serviceConnected, setServiceConnected] = useState<string | null>(null)

  useEffect(() => {
    if (user) {
      setName(user.name)
      setEmail(user.email)
    }
  }, [user])

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search)
      const success = params.get("success")
      const error = params.get("error")
      const service = params.get("service")

      if (success === "true" && service) {
        setServiceConnected(service)
        setNotif({ message: `Successfully connected to ${service}!`, type: "success" })
        window.history.replaceState({}, '', '/profile')
      } else if (error) {
        setNotif({ message: `Failed to connect service: ${error}`, type: "error" })
        window.history.replaceState({}, '', '/profile')
      }
    }
  }, [])

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push("/auth/login")
    }
  }, [isAuthenticated, isLoading, router])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner className="h-8 w-8"/>
      </div>
    )
  }

  if (!isAuthenticated || !user) {
    return null
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (name.trim() === "" || email.trim() === "") {
      setNotif({ message: "Name and email are required.", type: "error" })
      return
    }
    setIsSaving(true)
    try {
      await UserApi.update(user.id, { name, email })
      await fetchUser()
      setNotif({ message: "Profile updated successfully.", type: "success" })
    } catch (err: unknown) {
      const message = (err as Error)?.message || "Failed to update profile."
      setNotif({ message, type: "error" })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <header className="sticky top-0 z-30 backdrop-blur supports-[backdrop-filter]:bg-white/80 bg-white/90 border-b border-gray-200">
        <div className="container mx-auto flex items-center justify-between py-4 px-4 lg:px-8">
          <Link href="/" className="flex items-center gap-3">
            <Image src="/Logo AREA.svg" alt="AREA Logo" width={40} height={40} className="h-10 w-10"/>
            <div className="text-2xl font-bold bg-gradient-to-r from-[#573280] to-[#23022E] bg-clip-text text-transparent">
              AREA
            </div>
          </Link>
          <nav className="flex items-center gap-4">
            <Link href="/areas/workspace">
              <Button variant="ghost" className="text-gray-600 hover:text-[#573280]">
                My AREAs
              </Button>
            </Link>
            <Link href="/areas">
              <Button variant="ghost" className="text-gray-600 hover:text-[#573280]">
                Create AREAs
              </Button>
            </Link>
          </nav>
        </div>
      </header>

      <div className="container mx-auto px-4 lg:px-8 py-12">
        <div className="max-w-5xl mx-auto space-y-8">
          <div className="flex items-center gap-6">
            <div className="h-24 w-24 rounded-full bg-gradient-to-br from-[#573280] to-[#23022E] flex items-center justify-center text-white text-4xl font-bold">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{user.name}</h1>
              <p className="text-lg text-gray-600">{user.email}</p>
              <p className="text-sm text-gray-500 mt-1">Role: {user.role}</p>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Account Information</CardTitle>
              <CardDescription>Your personal account details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {notif && (
                <Notification message={notif.message} type={notif.type} />
              )}

              <form onSubmit={onSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <Label htmlFor="name">Name</Label>
                    <Input
                      id="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      disabled={isSaving}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      disabled={isSaving}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Role</Label>
                    <Input value={user.role} disabled readOnly />
                  </div>
                  <div className="space-y-1">
                    <Label>User ID</Label>
                    <Input value={String(user.id)} disabled readOnly />
                  </div>
                </div>
                <div className="flex justify-end">
                  <Button type="submit" disabled={isSaving}>
                    {isSaving ? "Saving..." : "Save changes"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <ServiceKeyManager userId={user.id} refreshTrigger={serviceConnected}/>
        </div>
      </div>
    </main>
  )
}
