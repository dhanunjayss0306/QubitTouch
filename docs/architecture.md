# QubitTouch Studio architecture

## Layers

- `frontend/` React + Vite. Pages in `src/pages`, reusable pieces in
  `src/components` (layout, studio, charts, tutor), data in
  `src/data`, browser services in `src/services`, state hook in
  `src/hooks`, styles split in `src/styles`.
- `backend/` FastAPI. `app/routers` owns HTTP routes,
  `app/services` owns Qiskit simulation, algorithms, tutor text and
  challenge checking, `app/models` owns request schemas,
  `app/core` owns settings.
- `supabase/` optional scaffold: SQL schema with row level security
  and a Groq tutor Edge Function in TypeScript. The current frontend
  and FastAPI backend do not connect to either service.

## Simulation rule

The browser never simulates a circuit. Exact probabilities, amplitudes
and Bloch vectors come from Qiskit's Statevector simulator. Noisy
density-matrix and sampled-shot modes run on Qiskit Aer in
`backend/app/services/qiskit_simulator.py`.
Labels read q0 first: |10> means q0 is 1 and q1 is 0.

## Data flow

Gate click in `components/studio` -> `services/api.js` ->
`POST /api/simulate` -> router -> Qiskit service -> probability bars,
Bloch sphere and state vector re-render. Learning actions log
through `hooks/useQubitTouch.js` into `services/progress.js`, which
feeds the skill map, badges and admin analytics.
