import { motion } from 'framer-motion'

const TONES = {
  brand: { chip: 'bg-brand-50 text-brand-600', value: 'text-slate-900' },
  green: { chip: 'bg-emerald-50 text-emerald-600', value: 'text-emerald-600' },
  red: { chip: 'bg-red-50 text-red-600', value: 'text-red-600' },
}

export default function StatCard({ title, value, subtitle, icon: Icon, tone = 'brand' }) {
  const t = TONES[tone] || TONES.brand
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="card transition hover:shadow-md"
    >
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{title}</p>
        {Icon && (
          <span className={`grid h-9 w-9 place-items-center rounded-lg ${t.chip}`}>
            <Icon size={18} />
          </span>
        )}
      </div>

      <h3 className={`mt-3 text-2xl font-bold tracking-tight tabular-nums ${t.value}`}>
        ৳{Number(value || 0).toLocaleString()}
      </h3>

      {subtitle && <p className="mt-1 text-xs text-slate-400">{subtitle}</p>}
    </motion.div>
  )
}
