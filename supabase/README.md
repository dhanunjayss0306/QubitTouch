# Supabase (optional cloud layer)

QubitTouch runs fully local today: demo profiles and progress live in
the browser, simulations run in the FastAPI backend. This folder is an
optional schema and tutor-function scaffold; neither is connected to the
frontend or backend yet.

- `migrations/20261219000000_qubittouch_schema.sql`: profiles,
  progress and activity tables with row level security. New profiles
  are created as students; admin role changes require trusted database
  administration.
- `functions/ai-tutor/index.ts`: Groq-backed tutor Edge Function.
  Configure `GROQ_API_KEY` and `CORS_ORIGINS` as Supabase Function
  secrets, never in the repo. The function verifies JWTs by default and
  is not called by the current app.
