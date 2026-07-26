import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { Wallet, User, Briefcase, Mail, Lock, AlertCircle, CheckCircle2 } from 'lucide-react'

export default function Register() {
  const navigate = useNavigate()
  const { signUp } = useAuth()

  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [form, setForm] = useState({ fullName: '', businessName: '', email: '', password: '' })

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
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
      setSuccessMessage('Account তৈরি হয়েছে। এখন login করুন।')
      setTimeout(() => navigate('/login'), 1200)
    } catch (error) {
      setErrorMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="grid min-h-screen place-items-center bg-[var(--bg)] px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="grid h-12 w-12 place-items-center rounded-xl bg-brand-600 text-white shadow-sm">
            <Wallet size={22} strokeWidth={2.25} />
          </div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
            Create your account
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            নিজের হিসাব smart ভাবে রাখা শুরু করুন
          </p>
        </div>

        <div className="card p-6">
          {errorMessage && (
            <div className="mb-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-600">
              <AlertCircle size={16} className="mt-0.5 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}
          {successMessage && (
            <div className="mb-4 flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm text-emerald-700">
              <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="field-label">Full Name</label>
              <div className="relative">
                <User size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input name="fullName" type="text" required value={form.fullName} onChange={handleChange} placeholder="আপনার নাম" className="input pl-9" />
              </div>
            </div>

            <div>
              <label className="field-label">Business Name <span className="text-slate-400">(optional)</span></label>
              <div className="relative">
                <Briefcase size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input name="businessName" type="text" value={form.businessName} onChange={handleChange} placeholder="যেমন: ShopWay" className="input pl-9" />
              </div>
            </div>

            <div>
              <label className="field-label">Email</label>
              <div className="relative">
                <Mail size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input name="email" type="email" required value={form.email} onChange={handleChange} placeholder="you@example.com" className="input pl-9" />
              </div>
            </div>

            <div>
              <label className="field-label">Password</label>
              <div className="relative">
                <Lock size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input name="password" type="password" required minLength={6} value={form.password} onChange={handleChange} placeholder="কমপক্ষে ৬ অক্ষর" className="input pl-9" />
              </div>
            </div>

            <button disabled={loading} className="btn-primary w-full">
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-slate-500">
            অ্যাকাউন্ট আছে?{' '}
            <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-700">
              Login করুন
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
