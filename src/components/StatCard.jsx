export default function StatCard({ title, value, subtitle }) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
        <p className="text-sm font-bold text-slate-500">{title}</p>
  
        <h3 className="mt-3 text-3xl font-black text-slate-950">
          ৳ {Number(value || 0).toLocaleString()}
        </h3>
  
        {subtitle && (
          <p className="mt-2 text-sm text-slate-400">
            {subtitle}
          </p>
        )}
      </div>
    )
  }