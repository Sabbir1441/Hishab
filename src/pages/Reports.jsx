import { useEffect, useState } from 'react'
import { openDatePicker } from '../lib/openDatePicker'
import AppHeader from '../components/AppHeader'
import StatCard from '../components/StatCard'
import { supabase } from '../lib/supabase'
import { TrendingUp, TrendingDown, Scale, RotateCcw } from 'lucide-react'

export default function Reports() {
  const [loading, setLoading] = useState(true)
  const [incomes, setIncomes] = useState([])
  const [expenses, setExpenses] = useState([])
  const [filters, setFilters] = useState({ startDate: '', endDate: '' })

  function handleChange(e) {
    setFilters({ ...filters, [e.target.name]: e.target.value })
  }

  async function fetchReports() {
    setLoading(true)

    let incomeQuery = supabase.from('incomes').select('*').order('income_date', { ascending: false })
    let expenseQuery = supabase.from('expenses').select('*').order('expense_date', { ascending: false })

    if (filters.startDate) {
      incomeQuery = incomeQuery.gte('income_date', filters.startDate)
      expenseQuery = expenseQuery.gte('expense_date', filters.startDate)
    }
    if (filters.endDate) {
      incomeQuery = incomeQuery.lte('income_date', filters.endDate)
      expenseQuery = expenseQuery.lte('expense_date', filters.endDate)
    }

    const { data: incomeData } = await incomeQuery
    const { data: expenseData } = await expenseQuery

    setIncomes(incomeData || [])
    setExpenses(expenseData || [])
    setLoading(false)
  }

  useEffect(() => {
    fetchReports()
  }, [])

  const totalIncome = incomes.reduce((sum, item) => sum + Number(item.amount || 0), 0)
  const totalExpense = expenses.reduce((sum, item) => sum + Number(item.amount || 0), 0)
  const netBalance = totalIncome - totalExpense

  function resetFilter() {
    setFilters({ startDate: '', endDate: '' })
    setTimeout(fetchReports, 0)
  }

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <AppHeader />

      <main className="mx-auto max-w-6xl px-4 py-6 md:px-6">
        <div className="mb-6">
          <h1 className="text-xl font-bold tracking-tight text-slate-900">Reports</h1>
          <p className="text-sm text-slate-500">নির্দিষ্ট সময়ের আয়-ব্যয় বিশ্লেষণ</p>
        </div>

        {/* Filter */}
        <div className="card mb-6">
          <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto_auto] sm:items-end">
            <div>
              <label className="field-label">Start date</label>
              <input name="startDate" type="date" value={filters.startDate} onChange={handleChange} onClick={openDatePicker} className="input cursor-pointer" />
            </div>
            <div>
              <label className="field-label">End date</label>
              <input name="endDate" type="date" value={filters.endDate} onChange={handleChange} onClick={openDatePicker} className="input cursor-pointer" />
            </div>
            <button onClick={fetchReports} className="btn-primary">Apply</button>
            <button onClick={resetFilter} className="btn-secondary">
              <RotateCcw size={15} /> Reset
            </button>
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
              <StatCard title="Income" value={totalIncome} subtitle="নির্বাচিত সময়ের আয়" icon={TrendingUp} tone="green" />
              <StatCard title="Expense" value={totalExpense} subtitle="নির্বাচিত সময়ের খরচ" icon={TrendingDown} tone="red" />
              <StatCard title="Balance" value={netBalance} subtitle="Income − Expense" icon={Scale} tone="brand" />
            </div>

            <div className="mt-6 grid gap-4 lg:grid-cols-2">
              <RecordCard title="Income records" items={incomes} dateKey="income_date" tone="green" empty="এই range-এ কোনো income নেই।" />
              <RecordCard title="Expense records" items={expenses} dateKey="expense_date" tone="red" empty="এই range-এ কোনো খরচ নেই।" />
            </div>
          </>
        )}
      </main>
    </div>
  )
}

function RecordCard({ title, items, dateKey, tone, empty }) {
  const amountColor = tone === 'green' ? 'text-emerald-600' : 'text-red-600'
  return (
    <div className="card">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-base font-semibold text-slate-900">{title}</h2>
        <span className="text-xs text-slate-500">{items.length} টি</span>
      </div>
      {items.length === 0 ? (
        <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-500">{empty}</p>
      ) : (
        <div className="max-h-[420px] divide-y divide-slate-100 overflow-y-auto">
          {items.map((item) => (
            <div key={item.id} className="flex items-center justify-between gap-3 py-2.5">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-slate-900">{item.title}</p>
                <p className="text-xs text-slate-500">{item[dateKey]} · {item.payment_method}</p>
              </div>
              <p className={`shrink-0 text-sm font-semibold tabular-nums ${amountColor}`}>
                ৳{Number(item.amount).toLocaleString()}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
