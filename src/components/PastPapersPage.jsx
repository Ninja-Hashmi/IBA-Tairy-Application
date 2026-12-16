import { BookOpen, GraduationCap, Sparkles } from 'lucide-react'

export default function PastPapersPage() {
  return (
    <div className="mx-auto grid min-h-[65vh] max-w-4xl place-items-center">
      <section className="card w-full max-w-2xl overflow-hidden px-6 py-10 text-center sm:px-12 sm:py-14">
        <div className="relative mx-auto mb-7 grid size-24 place-items-center rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-violet-300 sm:size-28">
          <div className="absolute -right-1 -top-1 grid size-9 place-items-center rounded-full bg-white text-amber-500 shadow-sm dark:bg-slate-800">
            <Sparkles size={18} />
          </div>
          <GraduationCap size={54} strokeWidth={1.6} />
          <BookOpen size={22} className="absolute -bottom-1 -right-2 rounded-full bg-white p-1 text-indigo-600 shadow-sm dark:bg-slate-800 dark:text-violet-300" />
        </div>
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-indigo-600 dark:text-violet-400">Coming Soon</p>
        <h1 className="font-serif text-3xl font-semibold sm:text-4xl">Past Papers &amp; Preparation</h1>
        <p className="mx-auto mt-4 max-w-lg text-sm leading-6 text-slate-600 dark:text-slate-300 sm:text-base">
          We&apos;re working on something useful to help you prepare for your exams. Past papers and preparation resources will be available soon.
        </p>
        <div className="mx-auto mt-8 h-1 w-20 rounded-full bg-indigo-500/70 dark:bg-violet-400/70" aria-hidden="true" />
      </section>
    </div>
  )
}
