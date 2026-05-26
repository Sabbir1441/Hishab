import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function AppHeader() {
  const { user, signOut } = useAuth()

  async function handleLogout() {
    await signOut()
  }

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 md:flex-row md:items-center md:justify-between md:px-6">
        <Link to="/dashboard" className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-2xl bg-slate-950 text-lg font-black text-white">
            H
          </div>

          <div>
            <h1 className="text-xl font-black leading-none text-slate-950">
              HisabPro
            </h1>
            <p className="mt-1 text-xs font-semibold text-slate-500">
              {user?.email}
            </p>
          </div>
        </Link>

        <nav className="grid grid-cols-2 gap-2 sm:grid-cols-4 md:flex md:items-center">          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              `rounded-2xl px-4 py-3 text-center text-sm font-black transition ${
                isActive
                  ? 'bg-slate-950 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`
            }
          >
            Dashboard
          </NavLink>

          <NavLink
            to="/income"
            className={({ isActive }) =>
              `rounded-2xl px-4 py-3 text-center text-sm font-black transition ${
                isActive
                  ? 'bg-emerald-600 text-white'
                  : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
              }`
            }
          >
            Income
          </NavLink>

          <NavLink
            to="/expenses"
            className={({ isActive }) =>
              `rounded-2xl px-4 py-3 text-center text-sm font-black transition ${
                isActive
                  ? 'bg-red-700 text-white'
                  : 'bg-red-50 text-red-700 hover:bg-red-100'
              }`
            }
          >
            Expenses
          </NavLink>

          <NavLink
  to="/reports"
  className={({ isActive }) =>
    `rounded-2xl px-4 py-3 text-center text-sm font-black transition ${
      isActive
        ? 'bg-indigo-600 text-white'
        : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
    }`
  }
>
  Reports
</NavLink>

          <button
            onClick={handleLogout}
            className="col-span-2 sm:col-span-1 rounded-2xl border border-slate-200 px-4 py-3 text-sm font-black text-slate-700 transition hover:bg-slate-100 md:col-span-1"
          >
            Logout
          </button>
        </nav>
      </div>
    </header>
  )
}