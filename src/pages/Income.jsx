import { useEffect, useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'
import AppHeader from '../components/AppHeader'

export default function Income() {
  const { user } = useAuth()

  const [loading, setLoading] = useState(false)
const [message, setMessage] = useState('')
const [errorMessage, setErrorMessage] = useState('')
const [incomes, setIncomes] = useState([])
const [fetching, setFetching] = useState(true)
const [editingIncomeId, setEditingIncomeId] = useState(null)

  const [form, setForm] = useState({
    title: '',
    amount: '',
    income_date: new Date().toISOString().slice(0, 10),
    payment_method: 'Cash',
    note: '',
  })


  async function fetchIncomes() {
    setFetching(true)
  
    const { data, error } = await supabase
      .from('incomes')
      .select('*')
      .order('income_date', { ascending: false })
  
    if (!error) {
      setIncomes(data || [])
    }
  
    setFetching(false)
  }
  
  useEffect(() => {
    fetchIncomes()
  }, [])

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    })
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
        
        setMessage(editingIncomeId ? 'Income successfully updated.' : 'Income successfully added.')
        setEditingIncomeId(null)

      await fetchIncomes()

      setForm({
        title: '',
        amount: '',
        income_date: new Date().toISOString().slice(0, 10),
        payment_method: 'Cash',
        note: '',
      })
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
  
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }

  async function handleDeleteIncome(id) {
    const confirmDelete = window.confirm('আপনি কি নিশ্চিতভাবে এই income delete করতে চান?')
  
    if (!confirmDelete) return
  
    setErrorMessage('')
    setMessage('')
  
    try {
      const { error } = await supabase
        .from('incomes')
        .delete()
        .eq('id', id)
  
      if (error) throw error
  
      setMessage('Income successfully deleted.')
      await fetchIncomes()
    } catch (error) {
      setErrorMessage(error.message)
    }
  }

  return (
    <div className="min-h-screen bg-slate-100">
    <AppHeader />

    <main className="p-4 md:p-6">
      <div className="mx-auto max-w-4xl">
        <div className="mb-6 rounded-[32px] bg-slate-950 p-6 text-white shadow-xl md:p-8">
          <p className="text-sm font-bold text-emerald-300">Income Management</p>
          <h1 className="mt-3 text-3xl font-black md:text-5xl">
            Income Add করুন
          </h1>
          <p className="mt-3 text-slate-300">
            আপনার business বা personal income এখানে save করুন।
          </p>
        </div>

        <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm md:p-8">
          {message && (
            <div className="mb-5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-700">
              {message}
            </div>
          )}

          {errorMessage && (
            <div className="mb-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold text-red-600">
              {errorMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="grid gap-5">
            <div>
              <label className="text-sm font-black text-slate-700">
                Income Title
              </label>
              <input
                name="title"
                type="text"
                required
                value={form.title}
                onChange={handleChange}
                placeholder="যেমন: Product Sale"
                className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-slate-950"
              />
            </div>

            <div>
              <label className="text-sm font-black text-slate-700">
                Amount
              </label>
              <input
                name="amount"
                type="number"
                required
                min="0"
                value={form.amount}
                onChange={handleChange}
                placeholder="যেমন: 5000"
                className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-slate-950"
              />
            </div>

            <div>
              <label className="text-sm font-black text-slate-700">
                Date
              </label>
              <input
                name="income_date"
                type="date"
                required
                value={form.income_date}
                onChange={handleChange}
                className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-slate-950"
              />
            </div>

            <div>
              <label className="text-sm font-black text-slate-700">
                Payment Method
              </label>
              <select
                name="payment_method"
                value={form.payment_method}
                onChange={handleChange}
                className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-slate-950"
              >
                <option value="Cash">Cash</option>
                <option value="bKash">bKash</option>
                <option value="Nagad">Nagad</option>
                <option value="Bank">Bank</option>
                <option value="Card">Card</option>
              </select>
            </div>

            <div>
              <label className="text-sm font-black text-slate-700">
                Note
              </label>
              <textarea
                name="note"
                rows="4"
                value={form.note}
                onChange={handleChange}
                placeholder="Extra note লিখুন"
                className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-slate-950"
              />
            </div>

            <button
              disabled={loading}
              className="rounded-2xl bg-slate-950 px-6 py-4 font-black text-white transition hover:-translate-y-0.5 hover:bg-slate-800 disabled:opacity-60"
            >
              {loading ? 'Saving...' : editingIncomeId ? 'Update Income' : 'Save Income'}
            </button>
            {editingIncomeId && (
  <button
    type="button"
    onClick={() => {
      setEditingIncomeId(null)
      setForm({
        title: '',
        amount: '',
        income_date: new Date().toISOString().slice(0, 10),
        payment_method: 'Cash',
        note: '',
      })
    }}
    className="rounded-2xl border border-slate-200 px-6 py-4 font-black text-slate-700 transition hover:bg-slate-100"
  >
    Cancel Edit
  </button>
)}
          </form>
          <div className="mt-8 border-t border-slate-200 pt-8">
  <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
    <div>
      <h2 className="text-2xl font-black text-slate-950">
        Saved Income
      </h2>
      <p className="text-sm text-slate-500">
        আপনার add করা income list
      </p>
    </div>

    <button
      onClick={fetchIncomes}
      type="button"
      className="rounded-2xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-700 transition hover:bg-slate-100"
    >
      Refresh
    </button>
  </div>

  {fetching ? (
    <div className="rounded-2xl bg-slate-50 p-5 text-slate-500">
      Loading incomes...
    </div>
  ) : incomes.length === 0 ? (
    <div className="rounded-2xl bg-slate-50 p-5 text-slate-500">
      এখনো কোনো income add করা হয়নি।
    </div>
  ) : (
    <div className="overflow-hidden rounded-3xl border border-slate-200">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-3 text-sm font-black text-slate-600">Title</th>
              <th className="px-4 py-3 text-sm font-black text-slate-600">Amount</th>
              <th className="px-4 py-3 text-sm font-black text-slate-600">Date</th>
              <th className="px-4 py-3 text-sm font-black text-slate-600">Method</th>
              <th className="px-4 py-3 text-sm font-black text-slate-600">Note</th>
              <th className="px-4 py-3 text-sm font-black text-slate-600">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200 bg-white">
            {incomes.map((income) => (
              <tr key={income.id} className="hover:bg-slate-50">
                <td className="px-4 py-4 font-bold text-slate-950">
                  {income.title}
                </td>
                <td className="px-4 py-4 font-black text-emerald-600">
                  ৳ {Number(income.amount).toLocaleString()}
                </td>
                <td className="px-4 py-4 text-slate-600">
                  {income.income_date}
                </td>
                <td className="px-4 py-4 text-slate-600">
                  {income.payment_method}
                </td>
                <td className="px-4 py-4 text-slate-500">
                  {income.note || '-'}
                </td>
                <td className="px-4 py-4">
  <div className="flex gap-2">
    <button
      onClick={() => handleEditIncome(income)}
      className="rounded-xl bg-slate-100 px-3 py-2 text-sm font-black text-slate-700 transition hover:bg-slate-200"
    >
      Edit
    </button>

    <button
      onClick={() => handleDeleteIncome(income.id)}
      className="rounded-xl bg-red-50 px-3 py-2 text-sm font-black text-red-600 transition hover:bg-red-100"
    >
      Delete
    </button>
  </div>
</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )}
</div>
        </div>
      </div>
      </main>
    </div>
  )
}