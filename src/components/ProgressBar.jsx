import { motion } from 'framer-motion'
export default function ProgressBar({ pct }) {
  return (
    <div role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}
      className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
      <motion.div className="h-full rounded-full bg-indigo-600 dark:bg-violet-400" initial={false} animate={{ width: `${pct}%` }} />
    </div>
  )
}
