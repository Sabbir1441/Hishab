import { useEffect, useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'
import AppHeader from '../components/AppHeader'
import {
  TrendingUp,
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
  income_date: new Date().toISOString().slice(0, 10),
  payment_method: 'Cash',
  note: '',
})

export default function Income() {
  const { user } = useAuth()

  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [incomes, setIncomes] = useState([])
  const [fetching, setFetching] = useState(true)
  const [editingIncomeId, setEditingIncomeId] = useState(null)
  const [form, setForm] = useState(emptyForm())

  async function fetchIncomes() {
    setFetching(true)
    const { data, error } = await supabase
      .from('incomes')
      .select('*')
      .order('income_date', { ascending: false })
    if (!error) setIncomes(data || [])
    setFetching(false)
  }

  useEffect(() => {
    fetchIncomes()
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
      if (editingIncomeId) {
        const { error: updateError } = await supabase
          .from('incomes')
          .update({
            title: form.title,
            amount: Number(form.amount),
            income_date: form.income_date,
            payment_method: form.payment_method,
            note: form.note,
            updated_at: new Date().toISOString(),
          })
          .eq('id', editingIncomeId)
        error = updateError
      } else {
        const { error: insertError } = await supabase.from('incomes').insert({
          user_id: user.id,
          title: form.title,
          amount: Number(form.amount),
          income_date: form.income_date,
          payment_method: form.payment_method,
          note: form.note,
        })
        error = insertError
      }
      if (error) throw error
      setMessage(editingIncomeId ? 'Income updated.' : 'Income added.')
      setEditingIncomeId(null)
      await fetchIncomes()
      setForm(emptyForm())
    } catch (error) {
      setErrorMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  function handleEditIncome(income) {
    setEditingIncomeId(income.id)
    setForm({
      title: income.title,
      amount: income.amount,
      income_date: income.income_date,
      payment_method: income.payment_method || 'Cash',
      note: income.note || '',
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function handleDeleteIncome(id) {
    if (!window.confirm('এই income delete করতে চান?')) return
    setErrorMessage('')
    setMessage('')
    try {
      const { error } = await supabase.from('incomes').delete().eq('id', id)
      if (error) throw error
      setMessage('Income deleted.')
      await fetchIncomes()
    } catch (error) {
      setErrorMessage(error.message)
    }
  }

  function cancelEdit() {
    setEditingIncomeId(null)
    setForm(emptyForm())
  }

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <AppHeader />

      <main className="mx-auto max-w-5xl px-4 py-6 md:px-6">
        <div className="mb-6 flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-lg bg-emerald-50 text-emerald-600">
            <TrendingUp size={20} />
          </span>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">Income</h1>
            <p className="text-sm text-slate-500">আয় যোগ করুন ও দেখুন</p>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
          {/* Form */}
          <div className="card h-fit">
            <h2 className="mb-4 text-base font-semibold text-slate-900">
              {editingIncomeId ? 'Edit income' : 'Add income'}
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
                <input name="title" type="text" required value={form.title} onChange={handleChange} placeholder="যেমন: Product Sale" className="input" />
              </div>
              <div>
                <label className="field-label">Amount (৳)</label>
                <input name="amount" type="number" required min="0" value={form.amount} onChange={handleChange} placeholder="5000" className="input" />
              </div>
              <div>
                <label className="field-label">Date</label>
                <input name="income_date" type="date" required value={form.income_date} onChange={handleChange} className="input" />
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
                  {loading ? 'Saving...' : editingIncomeId ? 'Update' : 'Save income'}
                </button>
                {editingIncomeId && (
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
                <h2 className="text-base font-semibold text-slate-900">Saved income</h2>
                <p className="text-xs text-slate-500">{incomes.length} টি income</p>
              </div>
              <button onClick={fetchIncomes} type="button" className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50">
                <RefreshCw size={14} /> Refresh
              </button>
            </div>

            {fetching ? (
              <div className="space-y-2">
                {[0, 1, 2].map((i) => <div key={i} className="h-14 animate-pulse rounded-lg bg-slate-100" />)}
              </div>
            ) : incomes.length === 0 ? (
              <div className="grid place-items-center gap-2 rounded-lg bg-slate-50 py-12 text-center">
                <TrendingUp size={28} className="text-slate-300" />
                <p className="text-sm text-slate-500">এখনো কোনো income নেই। বাঁদিক থেকে যোগ করুন।</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {incomes.map((income) => (
                  <div key={income.id} className="flex items-center gap-3 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-900">{income.title}</p>
                      <p className="text-xs text-slate-500">
                        {income.income_date} · {income.payment_method}
                        {income.note ? ` · ${income.note}` : ''}
                      </p>
                    </div>
                    <p className="shrink-0 text-sm font-semibold tabular-nums text-emerald-600">
                      ৳{Number(income.amount).toLocaleString()}
                    </p>
                    <div className="flex shrink-0 gap-1">
                      <button onClick={() => handleEditIncome(income)} title="Edit" className="grid h-8 w-8 place-items-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-brand-600">
                        <Pencil size={15} />
                      </button>
                      <button onClick={() => handleDeleteIncome(income.id)} title="Delete" className="grid h-8 w-8 place-items-center rounded-lg text-slate-500 transition hover:bg-red-50 hover:text-red-600">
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
