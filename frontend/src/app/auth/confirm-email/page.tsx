'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Spinner } from '@/components/ui/spinner'
import { useAuth } from '@/lib/hooks/useAuth'
import { AuthApi } from '@/lib/api/auth'

type ConfirmationStatus = 'loading' | 'success' | 'error' | 'expired'

export default function ConfirmEmailPage() {
  const [status, setStatus] = useState<ConfirmationStatus>('loading')
  const [message, setMessage] = useState('')
  const [userEmail, setUserEmail] = useState('')
  const router = useRouter()
  const searchParams = useSearchParams()
  const { fetchUser } = useAuth()

  useEffect(() => {
    const confirmEmail = async () => {
      const token = searchParams.get('token')
      const statusParam = searchParams.get('status')

      // Si on arrive avec un status=success, c'est une redirection depuis le backend
      if (statusParam === 'success' && token) {
        setStatus('success')
        setMessage('Votre email a été confirmé avec succès ! Vous allez être connecté automatiquement.')

        // Récupérer les informations utilisateur et se connecter automatiquement
        await fetchUser()

        // Rediriger vers la page d'accueil après 2 secondes
        setTimeout(() => {
          router.push('/')
        }, 2000)
        return
      }

      if (!token) {
        setStatus('error')
        setMessage('Token de confirmation manquant.')
        return
      }

      try {
        // Appel à l'API de confirmation d'email
        const response = await AuthApi.confirmEmail(token)

        setStatus('success')
        setMessage('Votre email a été confirmé avec succès ! Vous allez être connecté automatiquement.')

        // Récupérer les informations utilisateur et se connecter automatiquement
        await fetchUser()

        // Rediriger vers la page d'accueil après 2 secondes
        setTimeout(() => {
          router.push('/')
        }, 2000)
      } catch (error: any) {
        console.error('Erreur lors de la confirmation:', error)

        if (error.message?.includes('expired')) {
          setStatus('expired')
          setMessage('Le lien de confirmation a expiré. Veuillez demander un nouveau lien.')
        } else {
          setStatus('error')
          setMessage(error.message || 'Une erreur est survenue lors de la confirmation de votre email.')
        }
      }
    }

    confirmEmail()
  }, [searchParams, fetchUser, router])

  const handleResendEmail = () => {
    router.push('/auth/resend-confirmation')
  }

  const getStatusIcon = () => {
    switch (status) {
      case 'loading':
        return <Spinner className="h-12 w-12 text-primary" />
      case 'success':
        return (
          <div className="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center">
            <svg className="h-6 w-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
        )
      case 'error':
      case 'expired':
        return (
          <div className="h-12 w-12 rounded-full bg-red-100 flex items-center justify-center">
            <svg className="h-6 w-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
        )
      default:
        return null
    }
  }

  const getStatusColor = () => {
    switch (status) {
      case 'success':
        return 'text-green-600'
      case 'error':
      case 'expired':
        return 'text-red-600'
      default:
        return 'text-primary'
    }
  }

  return (
    <div className="container mx-auto flex items-center justify-center min-h-screen p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <Image src="/Logo AREA.svg" alt="AREA Logo" width={64} height={64} className="h-16 w-16"/>
          </div>
          <CardTitle className="text-2xl font-bold">Confirmation d'email</CardTitle>
          <CardDescription>
            {status === 'loading' && 'Vérification de votre email en cours...'}
            {status === 'success' && 'Email confirmé avec succès !'}
            {status === 'error' && 'Erreur de confirmation'}
            {status === 'expired' && 'Lien expiré'}
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <div className="flex justify-center">
            {getStatusIcon()}
          </div>

          <p className={`text-sm ${getStatusColor()}`}>
            {message}
          </p>

          {status === 'success' && (
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">
                Vous allez être redirigé automatiquement...
              </p>
              <Button
                onClick={() => router.push('/')}
                className="w-full"
              >
                Aller à l'accueil maintenant
              </Button>
            </div>
          )}

          {(status === 'error' || status === 'expired') && (
            <div className="space-y-2">
              <Button
                onClick={handleResendEmail}
                variant="outline"
                className="w-full"
              >
                Demander un nouveau lien
              </Button>
              <Button
                onClick={() => router.push('/auth/login')}
                variant="ghost"
                className="w-full"
              >
                Retour à la connexion
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
