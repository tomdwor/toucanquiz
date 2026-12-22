import { Link, useLocation } from 'react-router-dom'
import type { ReactNode } from 'react'

interface AppShellProps {
  children: ReactNode
}

export function AppShell({ children }: AppShellProps) {
  const { pathname } = useLocation()
  const navItems = [
    { to: '/', label: 'Quizzes', active: pathname === '/' || pathname.startsWith('/quiz/') },
    { to: '/courses', label: 'Courses', active: /^\/courses(\/|$)/.test(pathname) },
  ]

  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      <header className="bg-stone-900">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-1 px-4 py-2 sm:px-6">
          <Link to="/" className="flex items-center gap-2 text-xl font-bold text-amber-400 hover:text-amber-300">
            <img src="/logo.png" alt="" className="h-10 w-10 object-contain" />
            <span>Toucan Quiz</span>
          </Link>
          <nav aria-label="Main" className="flex gap-1">
            {navItems.map(({ to, label, active }) => (
              <Link
                key={to}
                to={to}
                aria-current={active ? 'page' : undefined}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                  active
                    ? 'bg-stone-700 text-amber-300'
                    : 'text-stone-300 hover:bg-stone-800 hover:text-white'
                }`}
              >
                {label}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {children}
      </main>

      <footer className="bg-stone-900 py-4 text-center text-sm text-stone-500">
        Toucan Quiz
      </footer>
    </div>
  )
}
