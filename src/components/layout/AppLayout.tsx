import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import { useAuthContext } from '../../context/AuthContext'

const AppLayout = () => {
  const { user, logout } = useAuthContext()

  return (
    <div className="min-h-screen bg-slate-50/60 text-slate-900">
      <div className="flex">
        <Sidebar />
        <div className="flex min-h-screen flex-1 flex-col">
          <header className="flex flex-col gap-4 border-b border-slate-200 bg-white/80 px-4 py-4 shadow-sm backdrop-blur sm:flex-row sm:items-center sm:justify-between md:px-8">
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">
                Logged in as
              </p>
              <p className="text-lg font-semibold">
                {user?.first_name} {user?.last_name}{' '}
                <span className="text-sm font-normal text-slate-500">
                  ({user?.role})
                </span>
              </p>
            </div>
            <button
              onClick={logout}
              className="inline-flex items-center justify-center rounded-md border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-900 hover:text-white"
            >
              Sign out
            </button>
          </header>
          <main className="flex-1 px-4 py-6 md:px-8">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  )
}

export default AppLayout

