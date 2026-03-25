import { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Activity } from 'lucide-react'

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-med-bg">
      <header className="bg-white border-b border-med-border sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-med-cyan flex items-center justify-center">
              <Activity className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold text-med-text tracking-tight">Nutri Dashboard</span>
          </Link>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-med-success animate-pulse" />
            <span className="text-xs text-med-muted font-medium">Sistema activo</span>
          </div>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-6 py-8">{children}</main>
    </div>
  )
}
