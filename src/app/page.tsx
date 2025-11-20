import { Sparkles } from "lucide-react";
import PlannerShell from "@/components/planner-shell-island";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white">
      <main className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-12 md:px-8">
        <header className="space-y-5 text-center md:text-left">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-1 text-xs font-semibold uppercase tracking-widest text-purple-200">
            <Sparkles className="h-4 w-4 text-amber-300" /> AI Pomodoro Studio
          </div>
          <h1 className="text-4xl font-semibold leading-tight md:text-5xl">
            Describe the work. <span className="text-purple-300">Let AI choreograph the grind.</span>
          </h1>
          <p className="text-lg text-white/70 md:max-w-3xl">
            Drop in the context of your day and receive a fully programmed Pomodoro routine—complete with
            focus themes, recovery cues, and a live timer that keeps you honest.
          </p>
        </header>

        <PlannerShell />

        <footer className="border-t border-white/10 pt-6 text-sm text-white/60">
          Crafted with Next.js, Tailwind, and OpenAI (or a resilient offline planner when API access is missing).
        </footer>
      </main>
    </div>
  );
}
