import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import Layout from './components/layout/Layout'
import Home from './pages/Home'
import Universities from './pages/Universities'
import UniversityDetail from './pages/UniversityDetail'
import FieldsOfStudy from './pages/FieldsOfStudy'
import FieldDetail from './pages/FieldDetail'
import Matura from './pages/Matura'
import Statistics from './pages/Statistics'
import Login from './pages/Login'
import Register from './pages/Register'
import NotFound from './pages/NotFound'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="login" element={<Login />} />
          <Route path="rejestracja" element={<Register />} />
          <Route path="/" element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="uczelnie" element={<Universities />} />
            <Route path="uczelnie/:slug" element={<UniversityDetail />} />
            <Route path="kierunki" element={<FieldsOfStudy />} />
            <Route path="kierunki/:slug" element={<FieldDetail />} />
            <Route path="matura" element={<Matura />} />
            <Route path="statystyki" element={<Statistics />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
