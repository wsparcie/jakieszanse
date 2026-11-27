import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { CompareProvider } from './context/CompareContext'
import Layout from './components/layout/Layout'
import Home from './pages/Home'
import Universities from './pages/Universities'
import UniversityDetail from './pages/UniversityDetail'
import FieldsOfStudy from './pages/FieldsOfStudy'
import FieldDetail from './pages/FieldDetail'
import ProgramPage from './pages/ProgramPage'
import Matura from './pages/Matura'
import Statistics from './pages/Statistics'
import Compare from './pages/Compare'
import Advisor from './pages/Advisor'
import SearchPage from './pages/Search'
import Account from './pages/Account'
import Login from './pages/Login'
import Register from './pages/Register'
import VerifyEmail from './pages/VerifyEmail'
import ResetPassword from './pages/ResetPassword'
import NotFound from './pages/NotFound'
import { Methodology, Privacy, Terms, Disclaimer, Cookies } from './pages/StaticPages'

// When the app is served under a base path (e.g. the Coder dashboard), the router must know
// it, otherwise every route falls through to NotFound. BASE_URL is "/" for a normal deploy.
const basename =
  import.meta.env.BASE_URL && import.meta.env.BASE_URL !== '/'
    ? import.meta.env.BASE_URL.replace(/\/+$/, '')
    : undefined

export default function App() {
  return (
    <BrowserRouter basename={basename}>
      <AuthProvider>
        <CompareProvider>
          <Routes>
            <Route path="login" element={<Login />} />
            <Route path="rejestracja" element={<Register />} />
            <Route path="verify-email" element={<VerifyEmail />} />
            <Route path="reset-password" element={<ResetPassword />} />
            <Route path="/" element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="uczelnie" element={<Universities />} />
              <Route path="uczelnie/:slug" element={<UniversityDetail />} />
              <Route path="kierunki" element={<FieldsOfStudy />} />
              <Route path="kierunki/:slug" element={<FieldDetail />} />
              <Route path="program/:id" element={<ProgramPage />} />
              <Route path="matura" element={<Matura />} />
              <Route path="statystyki" element={<Statistics />} />
              <Route path="porownaj" element={<Compare />} />
              <Route path="doradca" element={<Advisor />} />
              <Route path="szukaj" element={<SearchPage />} />
              <Route path="konto" element={<Account />} />
              <Route path="metodologia" element={<Methodology />} />
              <Route path="prywatnosc" element={<Privacy />} />
              <Route path="regulamin" element={<Terms />} />
              <Route path="zastrzezenia" element={<Disclaimer />} />
              <Route path="cookies" element={<Cookies />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </CompareProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
