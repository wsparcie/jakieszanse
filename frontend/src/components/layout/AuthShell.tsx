import { Link } from 'react-router-dom'
import { Logo, StripeMark } from '../brand/Logo'
import { StripeRule } from '../ui/Card'

/** Frame of the login and registration pages. */
export function AuthShell({ title, subtitle, children }: { title: string; subtitle: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
      <StripeMark className="pointer-events-none absolute -bottom-40 -left-40 h-[34rem] w-[34rem] text-cream-100 opacity-90" />
      <div className="relative w-full max-w-md">
        <Link to="/" className="mb-8 flex justify-center" aria-label="JakieSzanse, strona główna">
          <Logo />
        </Link>
        <div className="card shadow-retro">
          <h1 className="text-3xl font-extrabold">{title}</h1>
          <StripeRule className="mt-2" />
          <p className="mt-3 text-sm text-steel-600">{subtitle}</p>
          <div className="mt-6">{children}</div>
        </div>
      </div>
    </div>
  )
}

export function Field({
  id,
  label,
  ...input
}: { id: string; label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-navy-800">
        {label}
      </label>
      <input id={id} className="input" {...input} />
    </div>
  )
}

export function FormError({ children }: { children: React.ReactNode }) {
  return (
    <div role="alert" className="rounded-2xl border-2 border-tomato-600 bg-tomato-500/10 px-4 py-3 text-sm font-semibold text-tomato-700">
      {children}
    </div>
  )
}
