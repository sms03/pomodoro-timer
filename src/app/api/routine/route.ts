import { NextResponse } from "next/server";
import OpenAI from "openai";
import { z } from "zod";
import { createFallbackRoutine, PlannerPreferences, RoutinePlan } from "@/lib/routine";

const BodySchema = z.object({
  taskDescription: z.string().min(8, "Please describe your work for today."),
  preferences: z
    .object({
      totalMinutes: z.number().min(30).max(360).optional(),
      desiredPace: z.enum(["steady", "sprint", "relaxed"]).optional(),
    })
    .optional(),
});

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

const model = process.env.OPENAI_MODEL ?? "gpt-4.1-mini";

export async function POST(request: Request) {
  let parsedBody: z.infer<typeof BodySchema>;

  try {
    parsedBody = BodySchema.parse(await request.json());
  } catch (error) {
    return NextResponse.json(
      { error: "Invalid payload", details: error instanceof Error ? error.message : "" },
      { status: 400 },
    );
  }

  const { taskDescription, preferences } = parsedBody;

  try {
    const plan = (await generateWithOpenAI(taskDescription, preferences)) ??
      createFallbackRoutine(taskDescription, preferences);

    return NextResponse.json(plan);
  } catch (error) {
    console.error("/api/routine error", error);
    return NextResponse.json(createFallbackRoutine(taskDescription, preferences), {
      status: 200,
      headers: { "x-ai-fallback": "true" },
    });
  }
}

const generateWithOpenAI = async (
  taskDescription: string,
  preferences?: PlannerPreferences,
): Promise<RoutinePlan | null> => {
  if (!openai) return null;

  const response = await openai.responses.create({
    model,
    temperature: 0.5,
    max_output_tokens: 800,
    input: [
      {
        role: "system",
        content: [
          {
            type: "text",
            text:
              "You are an AI productivity coach. Return only JSON that matches the provided schema.",
          },
        ],
      },
      {
        role: "user",
        content: [
          {
            type: "text",
            text: `Task description: ${taskDescription}\nPreferences: ${JSON.stringify(preferences ?? {})}`,
          },
        ],
      },
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "routine_plan",
        schema: {
          type: "object",
          additionalProperties: false,
          required: ["planName", "summary", "targetFocusMinutes", "sessions"],
          properties: {
            planName: { type: "string" },
            summary: { type: "string" },
            targetFocusMinutes: { type: "number" },
            suggestions: {
              type: "array",
              items: { type: "string" },
            },
            sessions: {
              type: "array",
              minItems: 3,
              items: {
                type: "object",
                required: ["id", "label", "type", "durationMinutes", "guidance"],
                additionalProperties: false,
                properties: {
                  id: { type: "string" },
                  label: { type: "string" },
                  type: { enum: ["focus", "short_break", "long_break"] },
                  durationMinutes: { type: "number" },
                  guidance: { type: "string" },
                },
              },
            },
          },
        },
      },
    },
  });

  const content = response.output_text;
  if (!content) return null;

  const parsed: RoutinePlan = JSON.parse(content);
  return {
    ...parsed,
    createdAt: parsed.createdAt ?? new Date().toISOString(),
    suggestions: parsed.suggestions ?? [],
  };
};
