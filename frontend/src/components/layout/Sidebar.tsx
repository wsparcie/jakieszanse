import { NavLink } from 'react-router-dom'
import {
  Home,
  Building2,
  BookOpen,
  GraduationCap,
  BarChart3,
  Bot,
} from 'lucide-react'
import { clsx } from 'clsx'

const navItems = [
  { to: '/', label: 'Strona główna', icon: Home, end: true },
  { to: '/uczelnie', label: 'Uczelnie', icon: Building2 },
  { to: '/kierunki', label: 'Kierunki studiów', icon: BookOpen },
  { to: '/matura', label: 'Matura', icon: GraduationCap },
  { to: '/statystyki', label: 'Statystyki', icon: BarChart3 },
]

export default function Sidebar() {
  return (
    <aside className="w-16 lg:w-56 bg-surface-600 border-r border-surface-500 flex flex-col shrink-0 sticky top-0 h-screen">
      {/* Top spacer (for navbar height) */}
      <div className="h-16 border-b border-surface-500 flex items-center justify-center lg:justify-start px-4">
        <span className="text-gray-500 text-xs font-medium uppercase tracking-widest hidden lg:block">
          Nawigacja
        </span>
      </div>

      {/* Nav items */}
      <nav className="flex-1 py-4 space-y-1 px-2">
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              clsx(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150 group',
                isActive
                  ? 'bg-brand-500/20 text-brand-400 border border-brand-500/40'
                  : 'text-muted-400 hover:text-white hover:bg-surface-500',
              )
            }
          >
            <Icon className="w-5 h-5 shrink-0" />
            <span className="hidden lg:block text-sm font-medium truncate">
              {label}
            </span>
          </NavLink>
        ))}
      </nav>

      {/* AI assistant badge */}
      <div className="p-2 border-t border-surface-500">
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-brand-600/20 border border-brand-600/30">
          <Bot className="w-5 h-5 text-brand-400 shrink-0" />
          <div className="hidden lg:block">
            <p className="text-xs font-medium text-brand-300">AI Doradca</p>
            <p className="text-xs text-muted-500">Could I help you?</p>
          </div>
        </div>
      </div>
    </aside>
  )
}
