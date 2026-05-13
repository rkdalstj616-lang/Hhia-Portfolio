import { Navigate, Route, Routes } from 'react-router-dom'
import { Toaster } from 'sonner'
import { AdminProvider } from '@/lib/admin-context'
import { AppSidebar } from '@/components/app-sidebar'
import HomePage from '@/app/page'
import ProfilePage from '@/app/profile/page'
import ColoringSamplesPage from '@/app/coloring-samples/page'
import IllustrationsPage from '@/app/illustrations/page'
import CommissionPage from '@/app/commission/page'

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/profile" element={<ProfilePage />} />
      <Route path="/coloring-samples" element={<ColoringSamplesPage />} />
      <Route path="/illustrations" element={<IllustrationsPage />} />
      <Route path="/commission" element={<CommissionPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AdminProvider>
      <AppSidebar />
      <main className="ml-64 min-h-screen bg-background">
        <AppRoutes />
      </main>
      <Toaster position="top-center" />
    </AdminProvider>
  )
}