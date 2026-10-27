import { clsx } from 'clsx'
import { StripeMark } from '../brand/Logo'

export function LoadingSpinner({ className }: { className?: string }) {
  return (
    <div className={clsx('flex items-center justify-center', className)} role="status" aria-label="Ładowanie">
      <StripeMark className="h-10 w-10 animate-spin text-cream-100 [animation-duration:1.6s]" />
    </div>
  )
}

export function PageLoader() {
  return (
    <div className="flex h-64 items-center justify-center">
      <div className="text-center">
        <LoadingSpinner />
        <p className="mt-4 text-sm text-steel-600">Ładowanie…</p>
      </div>
    </div>
  )
}

export function ErrorMessage({ message = 'Wystąpił błąd. Spróbuj ponownie.' }: { message?: string }) {
  return (
    <div className="flex h-64 items-center justify-center">
      <div className="card max-w-md text-center">
        <p className="font-display text-xl font-bold text-tomato-700">Ups!</p>
        <p className="mt-2 text-navy-800">{message}</p>
      </div>
    </div>
  )
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="rounded-2xl bg-cream-200/60 px-4 py-6 text-center text-sm text-steel-600">{children}</p>
}
