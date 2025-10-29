'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { AuthApi } from '@/lib/api/auth'
import { Spinner } from '@/components/ui/spinner'

export default function ResendConfirmationContent() {
  const [email, setEmail] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [isSuccess, setIsSuccess] = useState(false)
  const router = useRouter()
  const searchParams = useSearchParams()


  useEffect(() => {
    const emailParam = searchParams.get('email')
    if (emailParam) {
      setEmail(emailParam)
    }
  }, [searchParams])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')
    setMessage('')

    try {
      await AuthApi.resendConfirmationEmail(email)
      setIsSuccess(true)
      setMessage('Un nouveau lien de confirmation a été envoyé à votre adresse email.')
    } catch (error: unknown) {
      setError((error as Error)?.message || 'Erreur lors de l\'envoi du lien de confirmation.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <Image src="/Logo AREA.svg" alt="AREA Logo" width={64} height={64} className="h-16 w-16"/>
          </div>
          <CardTitle className="text-2xl font-bold">Renvoyer la confirmation</CardTitle>
          <CardDescription>
            Entrez votre adresse email pour recevoir un nouveau lien de confirmation
          </CardDescription>
        </CardHeader>
        <CardContent>
          {error && (
            <Alert variant="destructive" className="mb-4">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {isSuccess && (
            <Alert className="mb-4">
              <AlertDescription>{message}</AlertDescription>
            </Alert>
          )}

          {!isSuccess ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="votre@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Spinner className="mr-2 h-4 w-4 animate-spin" />
                    Envoi en cours...
                  </>
                 ) : 'Renvoyer le lien'}
              </Button>
            </form>
          ) : (
            <div className="space-y-4 text-center">
              <div className="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center mx-auto">
                <svg className="h-6 w-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <p className="text-sm text-muted-foreground">
                Vérifiez votre boîte email et cliquez sur le lien de confirmation.
              </p>
              <Button
                onClick={() => router.push('/auth/login')}
                className="w-full"
              >
                Retour à la connexion
              </Button>
            </div>
          )}
        </CardContent>
        <CardFooter className="flex justify-center">
          <p className="text-sm text-muted-foreground">
            Vous n'avez pas de compte ?{' '}
            <Link href="/auth/register" className="text-primary underline-offset-4 hover:underline">
              S'inscrire
            </Link>
          </p>
        </CardFooter>
      </Card>
  )
}
