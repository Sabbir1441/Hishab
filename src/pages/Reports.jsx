import { useEffect, useState } from 'react'
import AppHeader from '../components/AppHeader'
import StatCard from '../components/StatCard'
import { supabase } from '../lib/supabase'

export default function Reports() {
  const [loading, setLoading] = useState(true)
  const [incomes, setIncomes] = useState([])
  const [expenses, setExpenses] = useState([])

  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
  })

  function handleChange(e) {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value,
    })
  }

  async function fetchReports() {
    setLoading(true)

    let incomeQuery = supabase
      .from('incomes')
      .select('*')
      .order('income_date', { ascending: false })

    let expenseQuery = supabase
      .from('expenses')
      .select('*')
      .order('expense_date', { ascending: false })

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

  const totalIncome = incomes.reduce(
    (sum, item) => sum + Number(item.amount || 0),
    0
  )

  const totalExpense = expenses.reduce(
    (sum, item) => sum + Number(item.amount || 0),
    0
  )

  const netBalance = totalIncome - totalExpense

  return (
    <div className="min-h-screen bg-slate-100">
      <AppHeader />

      <main className="p-4 md:p-6">
        <div className="mx-auto max-w-7xl">
          <div className="mb-6 rounded-[32px] bg-slate-950 p-6 text-white shadow-xl md:p-8">
            <p className="text-sm font-bold text-emerald-300">
              Reports & Analytics
            </p>

            <h1 className="mt-3 text-3xl font-black md:text-5xl">
              হিসাবের রিপোর্ট দেখুন
            </h1>

            <p className="mt-3 text-slate-300">
              নির্দিষ্ট সময়ের income, expense এবং net balance দেখুন।
            </p>
          </div>

          <div className="mb-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-black text-slate-950">
              Date Filter
            </h2>

            <div className="mt-5 grid gap-4 md:grid-cols-3">
              <div>
                <label className="text-sm font-black text-slate-700">
                  Start Date
                </label>
                <input
                  name="startDate"
                  type="date"
                  value={filters.startDate}
                  onChange={handleChange}
                  className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-slate-950"
                />
              </div>

              <div>
                <label className="text-sm font-black text-slate-700">
                  End Date
                </label>
                <input
                  name="endDate"
                  type="date"
                  value={filters.endDate}
                  onChange={handleChange}
                  className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-slate-950"
                />
              </div>

              <div className="flex items-end">
                <button
                  onClick={fetchReports}
                  className="w-full rounded-2xl bg-slate-950 px-5 py-3 font-black text-white transition hover:bg-slate-800"
                >
                  Apply Filter
                </button>
              </div>
            </div>

            <button
              onClick={() => {
                setFilters({
                  startDate: '',
                  endDate: '',
                })

                setTimeout(fetchReports, 0)
              }}
              className="mt-4 rounded-2xl border border-slate-200 px-5 py-3 text-sm font-black text-slate-700 transition hover:bg-slate-100"
            >
              Reset Filter
            </button>
          </div>

          {loading ? (
            <div className="rounded-3xl bg-white p-8 text-slate-500 shadow-sm">
              Report loading...
            </div>
          ) : (
            <>
              <div className="grid gap-4 md:grid-cols-3">
                <StatCard
                  title="Filtered Income"
                  value={totalIncome}
                  subtitle="Selected date range-এর income"
                />

                <StatCard
                  title="Filtered Expense"
                  value={totalExpense}
                  subtitle="Selected date range-এর expense"
                />

                <StatCard
                  title="Filtered Balance"
                  value={netBalance}
                  subtitle="Income - Expense"
                />
              </div>

              <div className="mt-6 grid gap-4 lg:grid-cols-2">
                <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                  <h2 className="text-xl font-black text-slate-950">
                    Income Records
                  </h2>

                  <div className="mt-5 space-y-3">
                    {incomes.length === 0 ? (
                      <p className="rounded-2xl bg-slate-50 p-4 text-slate-500">
                        এই filter-এ কোনো income পাওয়া যায়নি।
                      </p>
                    ) : (
                      incomes.map((income) => (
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
                      ))
                    )}
                  </div>
                </div>

                <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                  <h2 className="text-xl font-black text-slate-950">
                    Expense Records
                  </h2>

                  <div className="mt-5 space-y-3">
                    {expenses.length === 0 ? (
                      <p className="rounded-2xl bg-slate-50 p-4 text-slate-500">
                        এই filter-এ কোনো expense পাওয়া যায়নি।
                      </p>
                    ) : (
                      expenses.map((expense) => (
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
                      ))
                    )}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  )
}