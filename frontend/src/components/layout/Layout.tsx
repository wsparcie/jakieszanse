import { Link, Outlet, useLocation } from 'react-router-dom'
import { Scale } from 'lucide-react'
import Navbar from './Navbar'
import Sidebar from './Sidebar'
import { useCompare } from '../../context/CompareContext'

export default function Layout() {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar />
        <main className="mx-auto w-full max-w-7xl flex-1 animate-in px-4 py-8 sm:px-8">
          <Outlet />
        </main>
        <footer className="border-t-2 border-navy-800 px-4 py-6 text-xs text-steel-600 sm:px-8">
          <div className="mx-auto max-w-7xl space-y-1">
            <p>
              Absolwenci i studenci:{' '}
              <a href="https://ela.nauka.gov.pl" target="_blank" rel="noopener noreferrer" className="link">
                Ekonomiczne Losy Absolwentów (ELA)
              </a>
              , Ministerstwo Nauki i Szkolnictwa Wyższego. Uczelnie:{' '}
              <a href="https://radon.nauka.gov.pl" target="_blank" rel="noopener noreferrer" className="link">
                RAD-on
              </a>
              .
            </p>
            <p>
              Progi punktowe, limity miejsc, liczba chętnych, terminy, akademiki, wydarzenia i wyniki matur to dane
              przykładowe.
            </p>
            <p>Wersja beta. Projekt studencki i hobbystyczny, bez gwarancji dostępności i ciągłości działania. Dane mogą zostać usunięte, a funkcje zmienione bez uprzedzenia.</p>
            <p className="flex flex-wrap gap-x-4 gap-y-1 pt-2">
              <Link to="/metodologia" className="link">
                Metodologia
              </Link>
              <Link to="/zastrzezenia" className="link">
                Zastrzeżenia
              </Link>
              <Link to="/prywatnosc" className="link">
                Polityka prywatności
              </Link>
              <Link to="/regulamin" className="link">
                Regulamin
              </Link>
              <Link to="/cookies" className="link">
                Cookies
              </Link>
            </p>
          </div>
        </footer>
      </div>
      <CompareTray />
    </div>
  )
}

function CompareTray() {
  const { ids } = useCompare()
  const { pathname } = useLocation()
  if (ids.length === 0 || pathname.startsWith('/porownaj')) return null
  return (
    <Link
      to="/porownaj"
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full border-2 border-navy-800 bg-mustard-400 px-5 py-3 font-semibold text-ink shadow-retro"
    >
      <Scale className="h-5 w-5" /> Porównaj ({ids.length})
    </Link>
  )
}
