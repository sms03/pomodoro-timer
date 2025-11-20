export default function PlannerShellSkeleton() {
  return (
    <section className="space-y-6">
      <div className="grid gap-6 rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl shadow-purple-500/5 backdrop-blur">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <div className="h-3 w-32 rounded-full bg-white/20" />
            <div className="h-8 w-64 rounded-full bg-white/20" />
          </div>
          <div className="h-10 w-44 rounded-full bg-gradient-to-r from-purple-500/40 to-rose-500/40" />
        </div>

        <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
          <div className="h-40 rounded-2xl border border-white/10 bg-white/10" />
          <div className="space-y-4 rounded-2xl border border-white/10 bg-black/30 p-4">
            <div className="h-4 w-32 rounded-full bg-white/20" />
            <div className="h-2 w-full rounded-full bg-white/10" />
            <div className="h-2 w-3/4 rounded-full bg-white/10" />
            <div className="h-2 w-2/3 rounded-full bg-white/10" />
          </div>
        </div>

        <div className="h-5 w-56 rounded-full bg-white/15" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="space-y-4 rounded-3xl border border-white/10 bg-white/5 p-6">
          <div className="h-6 w-48 rounded-full bg-white/15" />
          <div className="grid gap-4 md:grid-cols-2">
            <div className="h-20 rounded-2xl border border-white/10 bg-black/20" />
            <div className="h-20 rounded-2xl border border-white/10 bg-black/20" />
          </div>
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="h-12 rounded-2xl border border-white/5 bg-white/5" />
            ))}
          </div>
        </div>

        <div className="space-y-4 rounded-3xl border border-white/10 bg-gradient-to-br from-slate-900 via-slate-900 to-purple-950 p-6">
          <div className="h-40 rounded-2xl border border-white/10 bg-black/30" />
          <div className="h-32 rounded-2xl border border-white/10 bg-black/40" />
        </div>
      </div>
    </section>
  );
}
