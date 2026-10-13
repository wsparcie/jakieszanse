import { clsx } from 'clsx'

export function LoadingSpinner({ className }: { className?: string }) {
  return (
    <div className={clsx('flex items-center justify-center', className)}>
      <div className="w-8 h-8 border-2 border-brand-600 border-t-transparent rounded-full animate-spin" />
    </div>
  )
}

export function PageLoader() {
  return (
    <div className="flex items-center justify-center h-64">
      <div className="text-center">
        <LoadingSpinner />
        <p className="text-gray-500 text-sm mt-4">Ładowanie...</p>
      </div>
    </div>
  )
}

export function ErrorMessage({
  message = 'Wystąpił błąd. Spróbuj ponownie.',
}: {
  message?: string
}) {
  return (
    <div className="flex items-center justify-center h-64">
      <div className="text-center">
        <div className="w-12 h-12 bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="text-red-400 text-xl">!</span>
        </div>
        <p className="text-red-400">{message}</p>
      </div>
    </div>
  )
}
