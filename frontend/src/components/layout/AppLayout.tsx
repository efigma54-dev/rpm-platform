import { Outlet } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { Topbar }  from './Topbar'
import { FloatingAIAssistant } from '../patient/FloatingAIAssistant'
import { useAuthStore } from '@/store/authStore'

export function AppLayout() {
  const user = useAuthStore(s => s.user)
  
  return (
    <div className="flex h-screen overflow-hidden bg-bg-primary bg-grid">
      <Sidebar />
      <div className="flex flex-col flex-1 overflow-hidden min-w-0">
        <Topbar />
        <main className="flex-1 overflow-y-auto p-5 relative">
          <Outlet />
        </main>
      </div>
      {user?.role === 'patient' && <FloatingAIAssistant />}
    </div>
  )
}
