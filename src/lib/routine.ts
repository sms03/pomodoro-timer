import { nanoid } from "nanoid";

export type RoutineSessionType = "focus" | "short_break" | "long_break";

export type RoutineSession = {
  id: string;
  label: string;
  type: RoutineSessionType;
  durationMinutes: number;
  guidance: string;
};

export type RoutinePlan = {
  planName: string;
  summary: string;
  targetFocusMinutes: number;
  sessions: RoutineSession[];
  createdAt: string;
  suggestions: string[];
};

export type PlannerPreferences = {
  totalMinutes?: number;
  desiredPace?: "steady" | "sprint" | "relaxed";
};

const energizingSuggestions = {
  focus: [
    "Silence notifications for the entire focus block.",
    "Keep a single sticky note with the next micro goal.",
    "Use noise-cancelling audio or a single instrumental track.",
  ],
  break: [
    "Walk for two minutes and hydrate.",
    "Stretch shoulders, wrists, and jaw.",
    "Write down a quick win before resuming.",
  ],
};

export const createFallbackRoutine = (
  taskDescription: string,
  preferences?: PlannerPreferences,
): RoutinePlan => {
  const normalized = taskDescription.toLowerCase();
  const wordCount = taskDescription.trim().split(/\s+/).filter(Boolean).length;

  let focusMinutes = 25;
  let breakMinutes = 5;
  let longBreakMinutes = 15;
  let cycles = 4;

  if (
    normalized.includes("deep work") ||
    normalized.includes("research") ||
    normalized.includes("analysis") ||
    normalized.includes("writing")
  ) {
    focusMinutes = 40;
    breakMinutes = 10;
    longBreakMinutes = 20;
    cycles = 3;
  } else if (
    normalized.includes("meeting") ||
    normalized.includes("emails") ||
    normalized.includes("review") ||
    normalized.includes("planning")
  ) {
    focusMinutes = 20;
    breakMinutes = 5;
    longBreakMinutes = 15;
    cycles = 3;
  }

  if (preferences?.desiredPace === "sprint") {
    focusMinutes = Math.max(15, focusMinutes - 5);
    breakMinutes = 5;
  }

  if (preferences?.desiredPace === "relaxed") {
    focusMinutes = focusMinutes + 5;
    breakMinutes = breakMinutes + 2;
  }

  if (preferences?.totalMinutes) {
    const singleLoop = focusMinutes + breakMinutes;
    const availableMinutes = Math.max(45, preferences.totalMinutes - longBreakMinutes);
    cycles = Math.max(2, Math.min(6, Math.round(availableMinutes / singleLoop)));
  } else if (wordCount > 250) {
    cycles = 5;
  } else if (wordCount < 80) {
    cycles = Math.max(2, cycles - 1);
  }

  const themes = extractKeyThemes(taskDescription);
  const sessions: RoutineSession[] = [];

  for (let i = 0; i < cycles; i += 1) {
    const theme = themes[i % themes.length];
    sessions.push({
      id: `focus-${i + 1}-${nanoid(4)}`,
      label: `Focus ${i + 1}`,
      type: "focus",
      durationMinutes: focusMinutes,
      guidance: theme
        ? `Concentrate on ${theme} with a single measurable output.`
        : "Protect this block for deep focus on your highest-leverage task.",
    });

    if (i < cycles - 1) {
      sessions.push({
        id: `break-${i + 1}-${nanoid(4)}`,
        label: "Short Break",
        type: "short_break",
        durationMinutes: breakMinutes,
        guidance: energizingSuggestions.break[i % energizingSuggestions.break.length],
      });
    }
  }

  sessions.push({
    id: `long-break-${nanoid(4)}`,
    label: "Long Break",
    type: "long_break",
    durationMinutes: longBreakMinutes,
    guidance: "Close your loop: log progress, reset your space, and plan the next sprint.",
  });

  return {
    planName: generatePlanName(taskDescription),
    summary: summarisePlan(themes, cycles, focusMinutes),
    targetFocusMinutes: cycles * focusMinutes,
    sessions,
    createdAt: new Date().toISOString(),
    suggestions: buildSuggestions(preferences?.desiredPace),
  };
};

const extractKeyThemes = (description: string): string[] => {
  const keywords = description
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

  const stopwords = new Set([
    "the",
    "and",
    "for",
    "with",
    "that",
    "this",
    "from",
    "into",
    "about",
    "next",
    "week",
    "month",
  ]);

  const counts = new Map<string, number>();
  for (const word of keywords) {
    if (word.length < 4 || stopwords.has(word)) continue;
    counts.set(word, (counts.get(word) ?? 0) + 1);
  }

  const sorted = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([word]) => word);

  if (sorted.length === 0) {
    return ["your priority work"];
  }

  return sorted.map((word) => (word.endsWith("ing") ? word : `${word} tasks`));
};

const generatePlanName = (description: string): string => {
  const firstKeyword = extractKeyThemes(description)[0] ?? "Focus";
  return `${capitalize(firstKeyword.replace(/ tasks$/, ""))} Sprint`;
};

const summarisePlan = (themes: string[], cycles: number, focusMinutes: number): string => {
  const focusLabel = themes.slice(0, 2).join(" & ");
  return `Focused ${cycles}x${focusMinutes} minutes on ${focusLabel || "critical work"}.`;
};

const buildSuggestions = (pace?: PlannerPreferences["desiredPace"]): string[] => {
  const base = [
    energizingSuggestions.focus[0],
    energizingSuggestions.focus[1],
    energizingSuggestions.break[0],
  ];

  if (pace === "sprint") {
    base.push("Label a single deliverable for each sprint and check it off before resting.");
  }

  if (pace === "relaxed") {
    base.push("Use the first minute of each break for deep breathing to keep energy even.");
  }

  return base;
};

const capitalize = (value: string): string => value.charAt(0).toUpperCase() + value.slice(1);

export type RoutinePayload = {
  taskDescription: string;
  preferences?: PlannerPreferences;
};
