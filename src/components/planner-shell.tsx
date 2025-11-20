"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  Brain,
  CalendarRange,
  Clock4,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Sparkles,
  WandSparkles,
} from "lucide-react";
import type { PlannerPreferences, RoutinePlan, RoutineSession } from "@/lib/routine";

const defaultPreferences: PlannerPreferences = {
  totalMinutes: 120,
  desiredPace: "steady",
};

type TimerState = ReturnType<typeof usePomodoroTimer>;

export default function PlannerShell() {
  const [taskDescription, setTaskDescription] = useState<string>(
    "Outline sprint goals, groom backlog tickets, and draft stakeholder update for the platform migration.",
  );
  const [preferences, setPreferences] = useState<PlannerPreferences>(defaultPreferences);
  const [routine, setRoutine] = useState<RoutinePlan | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [insight, setInsight] = useState<string>("Ready to craft your flow based on today's priorities.");

  const timerState: TimerState = usePomodoroTimer(routine?.sessions ?? []);
  const { reset } = timerState;

  const handleGenerate = useCallback(async () => {
    if (!taskDescription.trim()) {
      setErrorMessage("Tell the assistant what you're working on.");
      setStatus("error");
      return;
    }

    setStatus("loading");
    setErrorMessage("");

    try {
      const response = await fetch("/api/routine", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          taskDescription,
          preferences,
        }),
      });

      if (!response.ok) {
        throw new Error("Unable to craft a routine right now.");
      }

      const data: RoutinePlan = await response.json();
      setRoutine(data);
      setStatus("ready");
      setInsight(
        response.headers.get("x-ai-fallback") === "true"
          ? "Using the offline productivity heuristic while AI warms up."
          : "Personalized via OpenAI—keep your focus blocks tight!",
      );
      reset(data.sessions);
    } catch (error) {
      setStatus("error");
      setErrorMessage(error instanceof Error ? error.message : "Unexpected error.");
    }
  }, [taskDescription, preferences, reset]);

  const sessionStats = useMemo(() => {
    if (!routine) return null;
    const focusMinutes = routine.sessions
      .filter((session) => session.type === "focus")
      .reduce((acc, session) => acc + session.durationMinutes, 0);
    return {
      focusMinutes,
      blocks: routine.sessions.filter((session) => session.type === "focus").length,
    };
  }, [routine]);

  return (
    <section className="space-y-6">
      <div className="grid gap-6 rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl shadow-purple-500/5 backdrop-blur">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm uppercase tracking-wide text-purple-300">AI Pomodoro Director</p>
            <h2 className="text-3xl font-semibold text-white">Translate intent into a guided flow</h2>
          </div>
          <button
            onClick={handleGenerate}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-purple-500 to-rose-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-purple-500/40 transition hover:brightness-110"
          >
            <Sparkles className="h-4 w-4" /> Build my routine
          </button>
        </div>

        <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
          <label className="space-y-2">
            <span className="text-sm font-medium uppercase tracking-wide text-purple-200">Describe your focus</span>
            <textarea
              value={taskDescription}
              onChange={(event) => setTaskDescription(event.target.value)}
              rows={5}
              className="w-full rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-base text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-purple-400"
              placeholder="E.g. Deep work on architecture document, refine design doc, prep review deck"
            />
          </label>

          <div className="space-y-4 rounded-2xl border border-white/10 bg-black/30 p-4">
            <div>
              <span className="text-sm font-medium text-white">Total focus window</span>
              <input
                type="range"
                min={45}
                max={240}
                step={15}
                value={preferences.totalMinutes ?? 120}
                onChange={(event) =>
                  setPreferences((prev) => ({ ...prev, totalMinutes: Number(event.target.value) }))
                }
                className="mt-2 w-full accent-purple-400"
              />
              <p className="mt-1 text-sm text-white/80">{preferences.totalMinutes ?? 120} minutes</p>
            </div>

            <div className="space-y-2">
              <span className="text-sm font-medium text-white">Pace</span>
              <div className="flex gap-2">
                {paceOptions.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => setPreferences((prev) => ({ ...prev, desiredPace: option.value }))}
                    className={`flex-1 rounded-xl border px-3 py-2 text-sm font-medium transition ${
                      preferences.desiredPace === option.value
                        ? "border-purple-400 bg-purple-500/20 text-white"
                        : "border-white/10 text-white/80 hover:border-white/30"
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
              <p className="text-xs text-white/60">
                {paceOptions.find((option) => option.value === preferences.desiredPace)?.hint}
              </p>
            </div>
          </div>
        </div>

        {status === "error" && (
          <p className="rounded-xl border border-rose-400/40 bg-rose-500/10 px-4 py-2 text-sm text-rose-50">
            {errorMessage}
          </p>
        )}
        <p className="text-sm text-white/70">{insight}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="space-y-4 rounded-3xl border border-white/10 bg-white/5 p-6">
          <div className="flex items-center gap-3">
            <WandSparkles className="h-5 w-5 text-purple-300" />
            <div>
              <p className="text-lg font-semibold text-white">Routine</p>
              <p className="text-sm text-white/70">
                {routine ? routine.summary : "Your tailored plan appears here once generated."}
              </p>
            </div>
          </div>

          {status === "loading" && (
            <p className="text-white/80">Thinking through your workload...</p>
          )}

          {routine && (
            <>
              <div className="grid gap-4 md:grid-cols-2">
                <StatCard
                  icon={<Clock4 className="h-4 w-4" />}
                  heading="Total focus"
                  value={`${sessionStats?.focusMinutes ?? 0} min`
                  }
                  subLabel={`${sessionStats?.blocks ?? 0} blocks`}
                />
                <StatCard
                  icon={<CalendarRange className="h-4 w-4" />}
                  heading={routine.planName}
                  value={`${routine.sessions.length} segments`}
                  subLabel={`Crafted ${new Date(routine.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`}
                />
              </div>

              <div className="space-y-3">
                {routine.sessions.map((session, index) => (
                  <SessionRow
                    key={session.id}
                    session={session}
                    isActive={timerState.currentIndex === index}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        <div className="space-y-4 rounded-3xl border border-white/10 bg-gradient-to-br from-slate-900 via-slate-900 to-purple-950 p-6">
          <TimerPanel {...timerState} currentSession={timerState.currentSession} nextSession={timerState.nextSession} />

          {routine && routine.suggestions.length > 0 && (
            <div className="rounded-2xl border border-white/10 bg-black/40 p-4">
              <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-purple-200">
                <Brain className="h-4 w-4" /> Energy cues
              </p>
              <ul className="space-y-2 text-sm text-white/80">
                {routine.suggestions.map((note) => (
                  <li key={note} className="flex gap-2">
                    <span className="text-purple-300">•</span>
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

type TimerPanelProps = TimerState & {
  currentSession?: RoutineSession;
  nextSession?: RoutineSession;
};

const TimerPanel = ({
  currentSession,
  nextSession,
  remainingSeconds,
  isRunning,
  start,
  pause,
  skip,
  reset: resetTimer,
}: TimerPanelProps) => {
  return (
    <div className="rounded-2xl border border-white/10 bg-black/30 p-6 text-center">
      <p className="text-sm uppercase tracking-[0.3em] text-white/60">Current</p>
      <h3 className="mt-2 text-3xl font-semibold text-white">
        {currentSession ? currentSession.label : "Awaiting plan"}
      </h3>
      <p className="text-sm text-white/60">{currentSession?.guidance ?? "Generate a routine to get going."}</p>

      <div className="my-6 text-6xl font-mono tabular-nums text-white">
        {formatSeconds(remainingSeconds)}
      </div>

      <div className="flex items-center justify-center gap-3">
        <button
          onClick={isRunning ? pause : start}
          className="flex h-12 w-12 items-center justify-center rounded-full bg-purple-500 text-white shadow-lg shadow-purple-500/40 transition hover:brightness-110"
          aria-label={isRunning ? "Pause" : "Start"}
        >
          {isRunning ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
        </button>
        <button
          onClick={skip}
          className="flex h-12 w-12 items-center justify-center rounded-full border border-white/20 text-white transition hover:border-white/60"
          aria-label="Skip"
        >
          <SkipForward className="h-5 w-5" />
        </button>
        <button
          onClick={() => resetTimer()}
          className="flex h-12 w-12 items-center justify-center rounded-full border border-white/20 text-white transition hover:border-white/60"
          aria-label="Reset"
        >
          <RotateCcw className="h-5 w-5" />
        </button>
      </div>

      {nextSession && (
        <p className="mt-4 text-xs text-white/70">
          Next: <span className="font-semibold text-white">{nextSession.label}</span> · {nextSession.durationMinutes} min
        </p>
      )}
    </div>
  );
};

const SessionRow = ({ session, isActive }: { session: RoutineSession; isActive: boolean }) => (
  <div
    className={`rounded-2xl border px-4 py-3 transition ${
      isActive
        ? "border-purple-400 bg-purple-500/15 shadow-lg shadow-purple-500/20"
        : "border-white/5 bg-white/5"
    }`}
  >
    <div className="flex items-center justify-between text-sm text-white/80">
      <span className="font-semibold text-white">{session.label}</span>
      <span>{session.durationMinutes} min</span>
    </div>
    <p className="text-xs text-white/70">{session.guidance}</p>
  </div>
);

const StatCard = ({
  icon,
  heading,
  value,
  subLabel,
}: {
  icon: ReactNode;
  heading: string;
  value: string;
  subLabel: string;
}) => (
  <div className="rounded-2xl border border-white/10 bg-black/30 p-4 text-white">
    <div className="flex items-center gap-2 text-sm text-white/60">
      {icon}
      <span>{heading}</span>
    </div>
    <p className="mt-1 text-2xl font-semibold">{value}</p>
    <p className="text-xs text-white/50">{subLabel}</p>
  </div>
);

function usePomodoroTimer(sessions: RoutineSession[]) {
  const [timer, setTimer] = useState(() => ({
    currentIndex: 0,
    remainingSeconds: sessions[0] ? sessions[0].durationMinutes * 60 : 0,
  }));
  const [isRunning, setIsRunning] = useState(false);

  const currentIndex = timer.currentIndex;
  const remainingSeconds = timer.remainingSeconds;

  useEffect(() => {
    if (!isRunning) return;
    if (!sessions[currentIndex]) return;

    const intervalId = setInterval(() => {
      setTimer((prev) => {
        if (prev.remainingSeconds <= 1) {
          const nextIndex = prev.currentIndex + 1;
          if (nextIndex >= sessions.length) {
            setIsRunning(false);
            return { currentIndex: prev.currentIndex, remainingSeconds: 0 };
          }

          const nextSeconds = sessions[nextIndex]?.durationMinutes
            ? sessions[nextIndex].durationMinutes * 60
            : 0;

          return { currentIndex: nextIndex, remainingSeconds: nextSeconds };
        }

        return {
          currentIndex: prev.currentIndex,
          remainingSeconds: prev.remainingSeconds - 1,
        };
      });
    }, 1000);

    return () => clearInterval(intervalId);
  }, [isRunning, sessions, currentIndex]);

  const start = useCallback(() => {
    if (!sessions.length) return;
    setIsRunning(true);
  }, [sessions]);

  const pause = useCallback(() => setIsRunning(false), []);

  const skip = useCallback(() => {
    if (!sessions.length) return;
    setTimer((prev) => {
      const nextIndex = Math.min(prev.currentIndex + 1, sessions.length - 1);
      if (nextIndex === prev.currentIndex) {
        setIsRunning(false);
        return { currentIndex: prev.currentIndex, remainingSeconds: 0 };
      }

      const nextSeconds = sessions[nextIndex]?.durationMinutes
        ? sessions[nextIndex].durationMinutes * 60
        : 0;

      return { currentIndex: nextIndex, remainingSeconds: nextSeconds };
    });
  }, [sessions]);

  const reset = useCallback(
    (newSessions?: RoutineSession[]) => {
      const list = newSessions && newSessions.length > 0 ? newSessions : sessions;
      const initialSeconds = list[0] ? list[0].durationMinutes * 60 : 0;
      setTimer({ currentIndex: 0, remainingSeconds: initialSeconds });
      setIsRunning(false);
    },
    [sessions],
  );

  return {
    currentIndex,
    currentSession: sessions[currentIndex],
    nextSession: sessions[currentIndex + 1],
    remainingSeconds,
    isRunning,
    start,
    pause,
    skip,
    reset,
  } as const;
}

const paceOptions: Array<{ value: PlannerPreferences["desiredPace"]; label: string; hint: string }> = [
  { value: "steady", label: "Steady", hint: "Classic 25/5 Pomodoro loop" },
  { value: "sprint", label: "Sprint", hint: "Shorter bursts, minimal rest" },
  { value: "relaxed", label: "Calm", hint: "Longer focus with softer breaks" },
];

const formatSeconds = (value: number): string => {
  const safeValue = Math.max(0, value);
  const minutes = Math.floor(safeValue / 60)
    .toString()
    .padStart(2, "0");
  const seconds = (safeValue % 60).toString().padStart(2, "0");
  return `${minutes}:${seconds}`;
};
