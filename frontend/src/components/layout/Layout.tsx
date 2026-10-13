import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'
import Sidebar from './Sidebar'

export default function Layout() {
  return (
    <div className="flex min-h-screen bg-surface-900">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar />
        <main className="flex-1 p-6 overflow-auto animate-in">
          <Outlet />
        </main>
        <footer className="text-center text-gray-600 text-xs py-4 border-t border-surface-700">
          © 2026 JakieSzanse.pl — dane z ELA (Ekonomiczne Losy Absolwentów)
        </footer>
      </div>
    </div>
  )
}
