import { Suspense } from 'react'
import ConfirmEmailContent from './ConfirmEmailContent' // Import the new component
import { Spinner } from '@/components/ui/spinner'

// Fallback component for Suspense
function LoadingFallback() {
  return (
      <div className="container mx-auto flex items-center justify-center min-h-screen p-4">
        <Spinner className="h-12 w-12 text-primary" />
      </div>
  )
}

export default function ConfirmEmailPage() {
  return (
    <div className="container mx-auto flex items-center justify-center min-h-screen p-4">
       {/* Wrap the component using useSearchParams with Suspense */}
      <Suspense fallback={<LoadingFallback />}>
        <ConfirmEmailContent />
      </Suspense>
    </div>
  )
}