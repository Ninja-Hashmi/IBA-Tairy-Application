export default function ProgressBar({ pct, label }) {
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}
      className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
      <div style={{ width: `${pct}%` }} className="h-full rounded-full bg-indigo-600 transition-[width] duration-300 dark:bg-violet-400" />
    </div>
  )
}
