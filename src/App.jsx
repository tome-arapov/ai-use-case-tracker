import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './lib/auth.jsx'
import { supabase } from './lib/supabase.js'
import Layout from './components/Layout.jsx'
import { GuestOnly, RequireAuth, RequireManager } from './components/Guards.jsx'
import Login from './pages/Login.jsx'
import Signup from './pages/Signup.jsx'
import MyUseCases from './pages/MyUseCases.jsx'
import Review from './pages/Review.jsx'
import Dashboard from './pages/Dashboard.jsx'

export default function App() {
  if (!supabase) {
    return <p className="p-4">Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY, then rebuild.</p>
  }
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route element={<GuestOnly />}>
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
            </Route>
            <Route element={<RequireAuth />}>
              <Route path="/" element={<MyUseCases />} />
              <Route element={<RequireManager />}>
                <Route path="/review" element={<Review />} />
                <Route path="/dashboard" element={<Dashboard />} />
              </Route>
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
