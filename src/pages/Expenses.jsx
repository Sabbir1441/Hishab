import { useEffect, useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'
import AppHeader from '../components/AppHeader'

export default function Expenses() {
  const { user } = useAuth()

  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [message, setMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [expenses, setExpenses] = useState([])
  const [editingExpenseId, setEditingExpenseId] = useState(null)

  const [form, setForm] = useState({
    title: '',
    amount: '',
    expense_date: new Date().toISOString().slice(0, 10),
    payment_method: 'Cash',
    note: '',
  })

  async function fetchExpenses() {
    setFetching(true)

    const { data, error } = await supabase
      .from('expenses')
      .select('*')
      .order('expense_date', { ascending: false })

    if (!error) {
      setExpenses(data || [])
    }

    setFetching(false)
  }

  useEffect(() => {
    fetchExpenses()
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
        
        setMessage(editingExpenseId ? 'Expense successfully updated.' : 'Expense successfully added.')
        setEditingExpenseId(null)
        await fetchExpenses()

      setForm({
        title: '',
        amount: '',
        expense_date: new Date().toISOString().slice(0, 10),
        payment_method: 'Cash',
        note: '',
      })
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
  
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }

  async function handleDeleteExpense(id) {
    const confirmDelete = window.confirm('আপনি কি নিশ্চিতভাবে এই expense delete করতে চান?')
  
    if (!confirmDelete) return
  
    setErrorMessage('')
    setMessage('')
  
    try {
      const { error } = await supabase
        .from('expenses')
        .delete()
        .eq('id', id)
  
      if (error) throw error
  
      setMessage('Expense successfully deleted.')
      await fetchExpenses()
    } catch (error) {
      setErrorMessage(error.message)
    }
  }

    return (
        <div className="min-h-screen bg-slate-100">
          <AppHeader />
      
          <main className="p-4 md:p-6">
            <div className="mx-auto max-w-4xl">
        <div className="mb-6 rounded-[32px] bg-red-950 p-6 text-white shadow-xl md:p-8">
          <p className="text-sm font-bold text-red-200">Expense Management</p>
          <h1 className="mt-3 text-3xl font-black md:text-5xl">
            Cost / Expense Add করুন
          </h1>
          <p className="mt-3 text-red-100">
            আপনার business বা personal খরচ এখানে save করুন।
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
                Expense Title
              </label>
              <input
                name="title"
                type="text"
                required
                value={form.title}
                onChange={handleChange}
                placeholder="যেমন: Facebook Ads Cost"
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
                placeholder="যেমন: 3000"
                className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-slate-950"
              />
            </div>

            <div>
              <label className="text-sm font-black text-slate-700">
                Date
              </label>
              <input
                name="expense_date"
                type="date"
                required
                value={form.expense_date}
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
              className="rounded-2xl bg-red-950 px-6 py-4 font-black text-white transition hover:-translate-y-0.5 hover:bg-red-900 disabled:opacity-60"
            >
              {loading ? 'Saving...' : editingExpenseId ? 'Update Expense' : 'Save Expense'}
            </button>
            {editingExpenseId && (
  <button
    type="button"
    onClick={() => {
      setEditingExpenseId(null)
      setForm({
        title: '',
        amount: '',
        expense_date: new Date().toISOString().slice(0, 10),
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
                  Saved Expenses
                </h2>
                <p className="text-sm text-slate-500">
                  আপনার add করা cost list
                </p>
              </div>

              <button
                onClick={fetchExpenses}
                type="button"
                className="rounded-2xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-700 transition hover:bg-slate-100"
              >
                Refresh
              </button>
            </div>

            {fetching ? (
              <div className="rounded-2xl bg-slate-50 p-5 text-slate-500">
                Loading expenses...
              </div>
            ) : expenses.length === 0 ? (
              <div className="rounded-2xl bg-slate-50 p-5 text-slate-500">
                এখনো কোনো expense add করা হয়নি।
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
                      {expenses.map((expense) => (
                        <tr key={expense.id} className="hover:bg-slate-50">
                          <td className="px-4 py-4 font-bold text-slate-950">
                            {expense.title}
                          </td>
                          <td className="px-4 py-4 font-black text-red-600">
                            ৳ {Number(expense.amount).toLocaleString()}
                          </td>
                          <td className="px-4 py-4 text-slate-600">
                            {expense.expense_date}
                          </td>
                          <td className="px-4 py-4 text-slate-600">
                            {expense.payment_method}
                          </td>
                          <td className="px-4 py-4 text-slate-500">
                            {expense.note || '-'}
                          </td>
                          <td className="px-4 py-4">
  <div className="flex gap-2">
    <button
      onClick={() => handleEditExpense(expense)}
      className="rounded-xl bg-slate-100 px-3 py-2 text-sm font-black text-slate-700 transition hover:bg-slate-200"
    >
      Edit
    </button>

    <button
      onClick={() => handleDeleteExpense(expense.id)}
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