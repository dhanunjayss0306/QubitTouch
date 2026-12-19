# Supabase (optional cloud layer)

QubitTouch runs fully local today: accounts and progress live in the
browser, simulations run in the FastAPI backend. This folder is the
ready-to-apply cloud version for when accounts should sync.

- `migrations/20261219000000_qubittouch_schema.sql`: profiles,
  progress and activity tables with row level security.
- `functions/ai-tutor/index.ts`: Groq-backed tutor Edge Function.
  Set `GROQ_API_KEY` as a Supabase secret, never in the repo.
