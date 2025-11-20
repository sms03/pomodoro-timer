## Flowstate Pomodoro

An AI-assisted Pomodoro timer that turns a free-form task description into a structured routine with focus blocks, recovery cues, and an in-app countdown. Built with Next.js (App Router), Tailwind CSS, and an OpenAI-powered route (with a resilient offline fallback) so you can keep momentum even without API access.

### Features

- **Natural-language planner:** Describe your day and receive a customized schedule (focus cycles, breaks, summary, energy cues).
- **AI + heuristic safety net:** Uses OpenAI when `OPENAI_API_KEY` is provided, otherwise generates a smart fallback routine locally.
- **Live timer controls:** Start/pause/skip/reset the current block with a visually rich display that mirrors the generated sessions.
- **Session insights:** See total focus minutes, block count, and upcoming guidance so you're never guessing what's next.

### Getting Started

```bash
npm install
npm run dev
# visit http://localhost:3000
```

### Environment Variables

| Name | Required | Description |
| --- | --- | --- |
| `OPENAI_API_KEY` | No | Enables high-fidelity plans via OpenAI. Without it, the app falls back to the local heuristic planner. |
| `OPENAI_MODEL` | No | Override the default `gpt-4.1-mini` model used by the `/api/routine` route. |

Create a `.env.local` file and add the variables you need:

```
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4.1-mini
```

Restart `npm run dev` after changing env vars.

### Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start Next.js in development mode with hot reloading. |
| `npm run lint` | Run ESLint against the entire project. |
| `npm run build` | Produce an optimized production build. |
| `npm run start` | Serve the production build. |

### Deployment

Any Next.js-friendly platform (Vercel, Netlify, Render, etc.) works. Ensure the `OPENAI_API_KEY` secret is configured in your hosting provider, or accept the built-in offline heuristic planner if API access is unavailable.
