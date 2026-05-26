import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import { useAuth } from './contexts/AuthContext'
import StatCard from './components/StatCard'
import Income from './pages/Income'
import Expenses from './pages/Expenses'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from './lib/supabase'
import AppHeader from './components/AppHeader'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import Reports from './pages/Reports'

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center bg-slate-950 text-white">
        <div className="rounded-3xl border border-white/10 bg-white/10 px-6 py-4">
          Loading...
        </div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return children
}

function Dashboard() {
  const { user } = useAuth()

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

    const incomeTotal = (incomesData || []).reduce(
      (sum, item) => sum + Number(item.amount || 0),
      0
    )

    const expenseTotal = (expensesData || []).reduce(
      (sum, item) => sum + Number(item.amount || 0),
      0
    )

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
    {
      name: 'Income',
      amount: totalIncome,
    },
    {
      name: 'Expense',
      amount: totalExpense,
    },
    {
      name: 'Balance',
      amount: netBalance,
    },
  ]

  return (
    <div className="min-h-screen bg-slate-100">
    <AppHeader />

    <main className="p-4 md:p-6">
      <div className="mx-auto max-w-7xl">
        {/* <div className="mb-6 rounded-[32px] bg-slate-950 p-6 text-white shadow-xl md:p-8">
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-bold text-emerald-300">
                Hisab App Dashboard
              </p>

              <h1 className="mt-3 text-3xl font-black md:text-5xl">
                আয়-ব্যয়ের সম্পূর্ণ হিসাব
              </h1>

              <p className="mt-3 max-w-2xl text-slate-300">
                আপনার income, cost, balance এবং report এক জায়গা থেকে manage করুন।
              </p>

              <p className="mt-4 text-sm text-slate-400">
                Login করা user: {user?.email}
              </p>
            </div>

          </div>
        </div> */}

        <div className="mb-6 grid gap-3 sm:grid-cols-3">
          <Link
            to="/dashboard"
            className="rounded-2xl bg-slate-950 px-5 py-3 text-center font-bold text-white"
          >
            Dashboard
          </Link>

          <Link
            to="/income"
            className="rounded-2xl bg-emerald-600 px-5 py-3 text-center font-bold text-white transition hover:bg-emerald-700"
          >
            Add Income
          </Link>

          <Link
            to="/expenses"
            className="rounded-2xl bg-red-700 px-5 py-3 text-center font-bold text-white transition hover:bg-red-800"
          >
            Add Expense
          </Link>
        </div>

        {loading ? (
          <div className="rounded-3xl bg-white p-8 text-slate-500 shadow-sm">
            Dashboard loading...
          </div>
        ) : (
          <>
            <div className="grid gap-4 md:grid-cols-3">
              <StatCard
                title="Total Income"
                value={totalIncome}
                subtitle="আপনার সব income-এর total"
              />

              <StatCard
                title="Total Cost"
                value={totalExpense}
                subtitle="আপনার সব expense-এর total"
              />

              <StatCard
                title="Net Balance"
                value={netBalance}
                subtitle="Income - Cost"
              />
            </div>

            <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
  <div className="mb-6">
    <h2 className="text-xl font-black text-slate-950">
      Income vs Expense Chart
    </h2>
    <p className="mt-1 text-sm text-slate-500">
      আপনার মোট আয়, ব্যয় এবং balance-এর visual summary
    </p>
  </div>

  <div className="h-[320px]">
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="name" />
        <YAxis />
        <Tooltip />
        <Bar dataKey="amount" />
      </BarChart>
    </ResponsiveContainer>
  </div>
</div>


            <div className="mt-6 grid gap-4 lg:grid-cols-2">
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="mb-5 flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-black text-slate-950">
                      Recent Income
                    </h2>
                    <p className="text-sm text-slate-500">
                      শেষ ৫টি income
                    </p>
                  </div>

                  <Link
                    to="/income"
                    className="rounded-xl bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-700"
                  >
                    View
                  </Link>
                </div>

                {recentIncomes.length === 0 ? (
                  <p className="rounded-2xl bg-slate-50 p-4 text-slate-500">
                    এখনো কোনো income নেই।
                  </p>
                ) : (
                  <div className="space-y-3">
                    {recentIncomes.map((income) => (
                      <div
                        key={income.id}
                        className="flex items-center justify-between rounded-2xl bg-slate-50 p-4"
                      >
                        <div>
                          <p className="font-black text-slate-950">
                            {income.title}
                          </p>
                          <p className="text-sm text-slate-500">
                            {income.income_date} · {income.payment_method}
                          </p>
                        </div>

                        <p className="font-black text-emerald-600">
                          ৳ {Number(income.amount).toLocaleString()}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="mb-5 flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-black text-slate-950">
                      Recent Expense
                    </h2>
                    <p className="text-sm text-slate-500">
                      শেষ ৫টি cost
                    </p>
                  </div>

                  <Link
                    to="/expenses"
                    className="rounded-xl bg-red-50 px-3 py-2 text-sm font-bold text-red-700"
                  >
                    View
                  </Link>
                </div>

                {recentExpenses.length === 0 ? (
                  <p className="rounded-2xl bg-slate-50 p-4 text-slate-500">
                    এখনো কোনো expense নেই।
                  </p>
                ) : (
                  <div className="space-y-3">
                    {recentExpenses.map((expense) => (
                      <div
                        key={expense.id}
                        className="flex items-center justify-between rounded-2xl bg-slate-50 p-4"
                      >
                        <div>
                          <p className="font-black text-slate-950">
                            {expense.title}
                          </p>
                          <p className="text-sm text-slate-500">
                            {expense.expense_date} · {expense.payment_method}
                          </p>
                        </div>

                        <p className="font-black text-red-600">
                          ৳ {Number(expense.amount).toLocaleString()}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
      </main>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
  path="/income"
  element={
    <ProtectedRoute>
      <Income />
    </ProtectedRoute>
  }
/>
<Route
  path="/expenses"
  element={
    <ProtectedRoute>
      <Expenses />
    </ProtectedRoute>
  }
/>

<Route
  path="/reports"
  element={
    <ProtectedRoute>
      <Reports />
    </ProtectedRoute>
  }
/>
      </Routes>
    </BrowserRouter>
  )
}