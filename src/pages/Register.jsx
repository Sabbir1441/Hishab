import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function Register() {
  const navigate = useNavigate()
  const { signUp } = useAuth()

  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  const [form, setForm] = useState({
    fullName: '',
    businessName: '',
    email: '',
    password: '',
  })

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setErrorMessage('')
    setSuccessMessage('')

    try {
      await signUp({
        fullName: form.fullName,
        businessName: form.businessName,
        email: form.email,
        password: form.password,
      })

      setSuccessMessage('Account তৈরি হয়েছে। এখন login করুন।')

      setTimeout(() => {
        navigate('/login')
      }, 1200)
    } catch (error) {
      setErrorMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 px-4 py-10 text-white">
      <div className="mx-auto grid min-h-[calc(100vh-80px)] max-w-6xl items-center gap-10 lg:grid-cols-2">
        <div>
          <div className="inline-flex rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-emerald-300">
            Create your finance workspace
          </div>

          <h1 className="mt-6 text-4xl font-black leading-tight md:text-6xl">
            নিজের হিসাব নিজেই smart ভাবে রাখুন
          </h1>

          <p className="mt-5 max-w-xl text-lg leading-8 text-slate-300">
            Business বা personal আয়-ব্যয়, profit/loss এবং monthly report—সবকিছু এক account-এ।
          </p>
        </div>

        <div className="rounded-[32px] border border-white/10 bg-white p-6 text-slate-950 shadow-2xl md:p-8">
          <h2 className="text-3xl font-black">Register</h2>
          <p className="mt-2 text-slate-500">
            নতুন account তৈরি করুন।
          </p>

          {errorMessage && (
            <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
              {errorMessage}
            </div>
          )}

          {successMessage && (
            <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
              {successMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="text-sm font-bold">Full Name</label>
              <input
                name="fullName"
                type="text"
                required
                value={form.fullName}
                onChange={handleChange}
                placeholder="আপনার নাম"
                className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-slate-950"
              />
            </div>

            <div>
              <label className="text-sm font-bold">Business Name</label>
              <input
                name="businessName"
                type="text"
                value={form.businessName}
                onChange={handleChange}
                placeholder="যেমন: ShopWay"
                className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-slate-950"
              />
            </div>

            <div>
              <label className="text-sm font-bold">Email</label>
              <input
                name="email"
                type="email"
                required
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-slate-950"
              />
            </div>

            <div>
              <label className="text-sm font-bold">Password</label>
              <input
                name="password"
                type="password"
                required
                minLength={6}
                value={form.password}
                onChange={handleChange}
                placeholder="কমপক্ষে ৬ অক্ষর"
                className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-slate-950"
              />
            </div>

            <button
              disabled={loading}
              className="w-full rounded-2xl bg-slate-950 px-5 py-3 font-black text-white transition hover:-translate-y-0.5 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            Account আছে?{' '}
            <Link to="/login" className="font-black text-slate-950">
              Login করুন
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}