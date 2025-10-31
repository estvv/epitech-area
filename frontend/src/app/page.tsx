import { Suspense } from 'react'
import HomeContent from './HomeContent'
import { Spinner } from '@/components/ui/spinner'


function LoadingFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <Spinner className="h-12 w-12 text-primary" />
    </div>
  )
}

export default function HomePage() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <HomeContent />
    </Suspense>
  )
}
