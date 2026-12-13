const GAYA = {
  error: 'bg-merah-100 text-merah-600 border-merah-600/20',
  success: 'bg-mint-100 text-tinta-700 border-brand-500/30',
  info: 'bg-brand-100 text-brand-600 border-brand-500/30',
}
const IKON = { error: '!', success: '✓', info: 'i' }

export default function Alert({ type = 'info', children, onRetry }) {
  return (
    <div
      role={type === 'error' ? 'alert' : 'status'}
      className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm font-medium ${GAYA[type]}`}
    >
      <span className="mt-px grid size-5 shrink-0 place-items-center rounded-full bg-white/60 text-xs font-bold">
        {IKON[type]}
      </span>
      <div className="flex-1">{children}</div>
      {onRetry && (
        <button onClick={onRetry} className="shrink-0 font-semibold underline underline-offset-2">
          Coba lagi
        </button>
      )}
    </div>
  )
}
