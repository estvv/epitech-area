import { Suspense } from 'react'
import ResetPasswordContent from './ResetPasswordContent'
import { Spinner } from '@/components/ui/spinner'

function LoadingFallback() {
  return (
    <div className="container mx-auto flex items-center justify-center min-h-screen p-4">
      <Spinner className="h-12 w-12 text-primary" />
    </div>
  )
}

export default function ResetPasswordPage() {
  return (
    <div className="container mx-auto flex items-center justify-center min-h-screen p-4">
      <Suspense fallback={<LoadingFallback />}>
        <ResetPasswordContent />
      </Suspense>
    </div>
  )
}