import { useEffect, useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'
import AppHeader from '../components/AppHeader'
import {
  TrendingDown,
  Pencil,
  Trash2,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  X,
} from 'lucide-react'

const emptyForm = () => ({
  title: '',
  amount: '',
  expense_date: new Date().toISOString().slice(0, 10),
  payment_method: 'Cash',
  note: '',
})

export default function Expenses() {
  const { user } = useAuth()

  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [message, setMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [expenses, setExpenses] = useState([])
  const [editingExpenseId, setEditingExpenseId] = useState(null)
  const [form, setForm] = useState(emptyForm())

  async function fetchExpenses() {
    setFetching(true)
    const { data, error } = await supabase
      .from('expenses')
      .select('*')
      .order('expense_date', { ascending: false })
    if (!error) setExpenses(data || [])
    setFetching(false)
  }

  useEffect(() => {
    fetchExpenses()
  }, [])

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setMessage('')
    setErrorMessage('')
    try {
      let error
      if (editingExpenseId) {
        const { error: updateError } = await supabase
          .from('expenses')
          .update({
            title: form.title,
            amount: Number(form.amount),
            expense_date: form.expense_date,
            payment_method: form.payment_method,
            note: form.note,
            updated_at: new Date().toISOString(),
          })
          .eq('id', editingExpenseId)
        error = updateError
      } else {
        const { error: insertError } = await supabase.from('expenses').insert({
          user_id: user.id,
          title: form.title,
          amount: Number(form.amount),
          expense_date: form.expense_date,
          payment_method: form.payment_method,
          note: form.note,
        })
        error = insertError
      }
      if (error) throw error
      setMessage(editingExpenseId ? 'Expense updated.' : 'Expense added.')
      setEditingExpenseId(null)
      await fetchExpenses()
      setForm(emptyForm())
    } catch (error) {
      setErrorMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  function handleEditExpense(expense) {
    setEditingExpenseId(expense.id)
    setForm({
      title: expense.title,
      amount: expense.amount,
      expense_date: expense.expense_date,
      payment_method: expense.payment_method || 'Cash',
      note: expense.note || '',
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function handleDeleteExpense(id) {
    if (!window.confirm('এই expense delete করতে চান?')) return
    setErrorMessage('')
    setMessage('')
    try {
      const { error } = await supabase.from('expenses').delete().eq('id', id)
      if (error) throw error
      setMessage('Expense deleted.')
      await fetchExpenses()
    } catch (error) {
      setErrorMessage(error.message)
    }
  }

  function cancelEdit() {
    setEditingExpenseId(null)
    setForm(emptyForm())
  }

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <AppHeader />

      <main className="mx-auto max-w-5xl px-4 py-6 md:px-6">
        <div className="mb-6 flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-lg bg-red-50 text-red-600">
            <TrendingDown size={20} />
          </span>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">Expenses</h1>
            <p className="text-sm text-slate-500">খরচ যোগ করুন ও দেখুন</p>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
          {/* Form */}
          <div className="card h-fit">
            <h2 className="mb-4 text-base font-semibold text-slate-900">
              {editingExpenseId ? 'Edit expense' : 'Add expense'}
            </h2>

            {message && (
              <div className="mb-4 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm text-emerald-700">
                <CheckCircle2 size={16} /> {message}
              </div>
            )}
            {errorMessage && (
              <div className="mb-4 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-600">
                <AlertCircle size={16} /> {errorMessage}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="field-label">Title</label>
                <input name="title" type="text" required value={form.title} onChange={handleChange} placeholder="যেমন: Facebook Ads" className="input" />
              </div>
              <div>
                <label className="field-label">Amount (৳)</label>
                <input name="amount" type="number" required min="0" value={form.amount} onChange={handleChange} placeholder="3000" className="input" />
              </div>
              <div>
                <label className="field-label">Date</label>
                <input name="expense_date" type="date" required value={form.expense_date} onChange={handleChange} className="input" />
              </div>
              <div>
                <label className="field-label">Payment method</label>
                <select name="payment_method" value={form.payment_method} onChange={handleChange} className="input">
                  <option value="Cash">Cash</option>
                  <option value="bKash">bKash</option>
                  <option value="Nagad">Nagad</option>
                  <option value="Bank">Bank</option>
                  <option value="Card">Card</option>
                </select>
              </div>
              <div>
                <label className="field-label">Note <span className="text-slate-400">(optional)</span></label>
                <textarea name="note" rows="3" value={form.note} onChange={handleChange} placeholder="Extra note..." className="input resize-none" />
              </div>

              <div className="flex gap-2 pt-1">
                <button disabled={loading} className="btn-primary flex-1">
                  {loading ? 'Saving...' : editingExpenseId ? 'Update' : 'Save expense'}
                </button>
                {editingExpenseId && (
                  <button type="button" onClick={cancelEdit} className="btn-secondary">
                    <X size={16} /> Cancel
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* List */}
          <div className="card">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Saved expenses</h2>
                <p className="text-xs text-slate-500">{expenses.length} টি খরচ</p>
              </div>
              <button onClick={fetchExpenses} type="button" className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50">
                <RefreshCw size={14} /> Refresh
              </button>
            </div>

            {fetching ? (
              <div className="space-y-2">
                {[0, 1, 2].map((i) => <div key={i} className="h-14 animate-pulse rounded-lg bg-slate-100" />)}
              </div>
            ) : expenses.length === 0 ? (
              <div className="grid place-items-center gap-2 rounded-lg bg-slate-50 py-12 text-center">
                <TrendingDown size={28} className="text-slate-300" />
                <p className="text-sm text-slate-500">এখনো কোনো খরচ নেই। বাঁদিক থেকে যোগ করুন।</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {expenses.map((expense) => (
                  <div key={expense.id} className="flex items-center gap-3 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-900">{expense.title}</p>
                      <p className="text-xs text-slate-500">
                        {expense.expense_date} · {expense.payment_method}
                        {expense.note ? ` · ${expense.note}` : ''}
                      </p>
                    </div>
                    <p className="shrink-0 text-sm font-semibold tabular-nums text-red-600">
                      ৳{Number(expense.amount).toLocaleString()}
                    </p>
                    <div className="flex shrink-0 gap-1">
                      <button onClick={() => handleEditExpense(expense)} title="Edit" className="grid h-8 w-8 place-items-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-brand-600">
                        <Pencil size={15} />
                      </button>
                      <button onClick={() => handleDeleteExpense(expense.id)} title="Delete" className="grid h-8 w-8 place-items-center rounded-lg text-slate-500 transition hover:bg-red-50 hover:text-red-600">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
