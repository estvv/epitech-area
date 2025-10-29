'use client'

import { useState, useEffect } from 'react' // Importez useEffect
import Link from 'next/link'
import Image from 'next/image'
import { useRouter, useSearchParams } from 'next/navigation' // useSearchParams ici
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { AuthApi } from '@/lib/api/auth'
import { Spinner } from '@/components/ui/spinner' // Importer Spinner

export default function EmailSentContent() {
  const [isResending, setIsResending] = useState(false)
  const [resendMessage, setResendMessage] = useState('')
  const router = useRouter()
  const searchParams = useSearchParams() // Hook utilisé ici
  const [email, setEmail] = useState(''); // État local pour l'email

  // Lire l'email côté client
  useEffect(() => {
    const emailParam = searchParams.get('email');
    if (emailParam) {
      setEmail(emailParam);
    }
  }, [searchParams]);

  const handleResendEmail = async () => {
    if (!email) {
      // Si l'email n'est pas dans l'URL, rediriger vers la page pour le saisir
      router.push('/auth/resend-confirmation')
      return
    }

    setIsResending(true)
    setResendMessage('')

    try {
      await AuthApi.resendConfirmationEmail(email)
      setResendMessage('Un nouveau lien de confirmation a été envoyé à votre adresse email.')
    } catch (error: unknown) {
      setResendMessage((error as Error)?.message || 'Erreur lors de l\'envoi du lien de confirmation.')
    } finally {
      setIsResending(false)
    }
  }

  return (
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <Image src="/Logo AREA.svg" alt="AREA Logo" width={64} height={64} className="h-16 w-16"/>
          </div>
          <CardTitle className="text-2xl font-bold">Email envoyé !</CardTitle>
          <CardDescription>
            Vérifiez votre boîte email pour confirmer votre compte
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center mx-auto">
            <svg className="h-6 w-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>

          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">
              Nous avons envoyé un lien de confirmation à votre adresse email.
            </p>
            {email && ( // Afficher l'email seulement s'il est présent
              <p className="text-sm font-medium text-primary">
                {email}
              </p>
            )}
            <p className="text-sm text-muted-foreground">
              Cliquez sur le lien dans l'email pour activer votre compte.
            </p>
          </div>

          {resendMessage && (
            <div className={`text-sm p-3 rounded-md ${
              resendMessage.includes('Erreur')
                ? 'bg-red-50 text-red-600 border border-red-200'
                : 'bg-green-50 text-green-600 border border-green-200'
            }`}>
              {resendMessage}
            </div>
          )}

          <div className="space-y-2">
            <Button
              onClick={handleResendEmail}
              variant="outline"
              className="w-full"
              disabled={isResending || !email} // Désactiver aussi si l'email n'est pas chargé
            >
              {isResending ? (
                 <>
                   <Spinner className="mr-2 h-4 w-4 animate-spin" />
                   Envoi en cours...
                 </>
              ) : 'Renvoyer l\'email'}
            </Button>

            <Button
              onClick={() => router.push('/auth/login')}
              variant="ghost"
              className="w-full"
            >
              Retour à la connexion
            </Button>
          </div>

          <div className="text-xs text-muted-foreground space-y-1">
            <p>Vous ne recevez pas l'email ?</p>
            <p>Vérifiez votre dossier spam ou demandez un nouveau lien.</p>
          </div>
        </CardContent>
      </Card>
  )
}