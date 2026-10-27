import { NavLink, Link } from 'react-router-dom'
import { BarChart3, BookOpen, Bot, Building2, GraduationCap, Home, Scale } from 'lucide-react'
import { clsx } from 'clsx'
import { Logo } from '../brand/Logo'
import { useCompare } from '../../context/CompareContext'

const navItems = [
  { to: '/', label: 'Strona główna', icon: Home, end: true },
  { to: '/uczelnie', label: 'Uczelnie', icon: Building2 },
  { to: '/kierunki', label: 'Kierunki studiów', icon: BookOpen },
  { to: '/matura', label: 'Matura', icon: GraduationCap },
  { to: '/statystyki', label: 'Statystyki', icon: BarChart3 },
  { to: '/porownaj', label: 'Porównanie', icon: Scale },
  { to: '/doradca', label: 'Doradca AI', icon: Bot },
]

export default function Sidebar() {
  const { ids } = useCompare()
  return (
    <aside className="sticky top-0 flex h-screen w-16 shrink-0 flex-col bg-navy-800 text-cream-100 lg:w-64">
      <Link to="/" className="flex h-20 items-center justify-center px-3 lg:justify-start lg:px-5" aria-label="JakieSzanse, strona główna">
        <span className="lg:hidden">
          <Logo inverted compact />
        </span>
        <span className="hidden lg:block">
          <Logo inverted />
        </span>
      </Link>

      <nav className="flex-1 space-y-1 px-2 py-4 lg:px-3" aria-label="Główna nawigacja">
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            title={label}
            className={({ isActive }) =>
              clsx(
                'flex items-center gap-3 rounded-full px-3 py-2.5 text-sm font-semibold transition-colors',
                isActive ? 'bg-mustard-400 text-ink' : 'text-cream-100/85 hover:bg-navy-700 hover:text-cream-50',
              )
            }
          >
            <Icon className="h-5 w-5 shrink-0" />
            <span className="hidden truncate lg:block">{label}</span>
            {to === '/porownaj' && ids.length > 0 && (
              <span className="ml-auto hidden rounded-full bg-tomato-600 px-2 text-xs text-white lg:inline">
                {ids.length}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* The stripe motif closes the sidebar, like the bands on a 70s record sleeve */}
      <div className="flex h-3" aria-hidden="true">
        <span className="flex-1 bg-stripe-green" />
        <span className="flex-1 bg-stripe-orange" />
        <span className="flex-1 bg-stripe-red" />
        <span className="flex-1 bg-stripe-purple" />
        <span className="flex-1 bg-stripe-blue" />
      </div>
    </aside>
  )
}
