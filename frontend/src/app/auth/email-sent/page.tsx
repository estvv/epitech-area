import { Suspense } from 'react'
import EmailSentContent from './EmailSentContent'
import { Spinner } from '@/components/ui/spinner'

function LoadingFallback() {
  return (
    <div className="container mx-auto flex items-center justify-center min-h-screen p-4">
      <Spinner className="h-12 w-12 text-primary" />
    </div>
  )
}

export default function EmailSentPage() {
  return (
    <div className="container mx-auto flex items-center justify-center min-h-screen p-4">
      <Suspense fallback={<LoadingFallback />}>
        <EmailSentContent />
      </Suspense>
    </div>
  )
}
