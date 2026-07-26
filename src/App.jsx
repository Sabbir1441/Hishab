import { BrowserRouter, Navigate, Route, Routes, Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { Toaster } from 'sonner'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  TrendingUp,
  TrendingDown,
  Scale,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react'

import Login from './pages/Login'
import Register from './pages/Register'
import Income from './pages/Income'
import Expenses from './pages/Expenses'
import Reports from './pages/Reports'
import StatCard from './components/StatCard'
import AppHeader from './components/AppHeader'
import { useAuth } from './contexts/AuthContext'
import { supabase } from './lib/supabase'

const taka = (n) => `৳${Number(n || 0).toLocaleString()}`

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-[var(--bg)]">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-slate-200 border-t-brand-600" />
      </div>
    )
  }

  if (!user) return <Navigate to="/login" replace />
  return children
}

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-md">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className="text-sm font-semibold text-slate-900">{taka(payload[0].value)}</p>
    </div>
  )
}

function Dashboard() {
  const [loading, setLoading] = useState(true)
  const [totalIncome, setTotalIncome] = useState(0)
  const [totalExpense, setTotalExpense] = useState(0)
  const [recentIncomes, setRecentIncomes] = useState([])
  const [recentExpenses, setRecentExpenses] = useState([])

  async function fetchDashboardData() {
    setLoading(true)

    const { data: incomesData } = await supabase
      .from('incomes')
      .select('*')
      .order('income_date', { ascending: false })

    const { data: expensesData } = await supabase
      .from('expenses')
      .select('*')
      .order('expense_date', { ascending: false })

    const incomeTotal = (incomesData || []).reduce((sum, item) => sum + Number(item.amount || 0), 0)
    const expenseTotal = (expensesData || []).reduce((sum, item) => sum + Number(item.amount || 0), 0)

    setTotalIncome(incomeTotal)
    setTotalExpense(expenseTotal)
    setRecentIncomes((incomesData || []).slice(0, 5))
    setRecentExpenses((expensesData || []).slice(0, 5))
    setLoading(false)
  }

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const netBalance = totalIncome - totalExpense

  const chartData = [
    { name: 'Income', amount: totalIncome, fill: '#10b981' },
    { name: 'Expense', amount: totalExpense, fill: '#ef4444' },
    { name: 'Balance', amount: netBalance, fill: '#4f46e5' },
  ]

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <AppHeader />

      <main className="mx-auto max-w-6xl px-4 py-6 md:px-6">
        {/* Page header + primary actions */}
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">Dashboard</h1>
            <p className="text-sm text-slate-500">আপনার আয়-ব্যয়ের সারসংক্ষেপ</p>
          </div>
          <div className="flex gap-2">
            <Link to="/income" className="btn-secondary">
              <Plus size={16} /> Income
            </Link>
            <Link to="/expenses" className="btn-primary">
              <Plus size={16} /> Expense
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="grid gap-4 md:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="card">
                <div className="h-4 w-24 animate-pulse rounded bg-slate-100" />
                <div className="mt-4 h-7 w-32 animate-pulse rounded bg-slate-100" />
              </div>
            ))}
          </div>
        ) : (
          <>
            <div className="grid gap-4 md:grid-cols-3">
              <StatCard title="Total Income" value={totalIncome} subtitle="সব income-এর যোগফল" icon={TrendingUp} tone="green" />
              <StatCard title="Total Expense" value={totalExpense} subtitle="সব খরচের যোগফল" icon={TrendingDown} tone="red" />
              <StatCard title="Net Balance" value={netBalance} subtitle="Income − Expense" icon={Scale} tone="brand" />
            </div>

            {/* Chart */}
            <div className="card mt-6">
              <div className="mb-4">
                <h2 className="text-base font-semibold text-slate-900">Income vs Expense</h2>
                <p className="text-sm text-slate-500">মোট আয়, ব্যয় ও ব্যালেন্সের চিত্র</p>
              </div>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#eef0f3" vertical={false} />
                    <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} />
                    <YAxis
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 12, fill: '#9ca3af' }}
                      tickFormatter={(v) => (Math.abs(v) >= 1000 ? `${(v / 1000).toFixed(0)}k` : v)}
                    />
                    <Tooltip cursor={{ fill: '#f3f4f6' }} content={<ChartTooltip />} />
                    <Bar dataKey="amount" radius={[8, 8, 0, 0]} maxBarSize={72}>
                      {chartData.map((d) => (
                        <Cell key={d.name} fill={d.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Recent lists */}
            <div className="mt-6 grid gap-4 lg:grid-cols-2">
              <RecentList
                title="Recent Income"
                subtitle="শেষ ৫টি income"
                to="/income"
                items={recentIncomes}
                dateKey="income_date"
                tone="green"
                empty="এখনো কোনো income নেই।"
              />
              <RecentList
                title="Recent Expense"
                subtitle="শেষ ৫টি খরচ"
                to="/expenses"
                items={recentExpenses}
                dateKey="expense_date"
                tone="red"
                empty="এখনো কোনো খরচ নেই।"
              />
            </div>
          </>
        )}
      </main>
    </div>
  )
}

function RecentList({ title, subtitle, to, items, dateKey, tone, empty }) {
  const isIncome = tone === 'green'
  const Arrow = isIncome ? ArrowUpRight : ArrowDownRight
  const chip = isIncome ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'
  const amountColor = isIncome ? 'text-emerald-600' : 'text-red-600'

  return (
    <div className="card">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900">{title}</h2>
          <p className="text-xs text-slate-500">{subtitle}</p>
        </div>
        <Link to={to} className="text-sm font-medium text-brand-600 hover:text-brand-700">
          View all →
        </Link>
      </div>

      {items.length === 0 ? (
        <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-500">{empty}</p>
      ) : (
        <div className="space-y-1">
          {items.map((item) => (
            <div key={item.id} className="flex items-center gap-3 rounded-lg px-2 py-2.5 transition hover:bg-slate-50">
              <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${chip}`}>
                <Arrow size={16} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-slate-900">{item.title}</p>
                <p className="text-xs text-slate-500">
                  {item[dateKey]} · {item.payment_method}
                </p>
              </div>
              <p className={`text-sm font-semibold tabular-nums ${amountColor}`}>
                ৳{Number(item.amount).toLocaleString()}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Toaster richColors position="top-right" toastOptions={{ style: { borderRadius: '10px' } }} />
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/income" element={<ProtectedRoute><Income /></ProtectedRoute>} />
        <Route path="/expenses" element={<ProtectedRoute><Expenses /></ProtectedRoute>} />
        <Route path="/reports" element={<ProtectedRoute><Reports /></ProtectedRoute>} />
      </Routes>
    </BrowserRouter>
  )
}
