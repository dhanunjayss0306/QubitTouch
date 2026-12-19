# QubitTouch Studio

Interactive quantum algorithm learning and multi-simulator studio,
built for CH-68.

Build circuits. Compare simulators. Learn quantum by touch.

Every simulation runs in the backend on **IBM Qiskit** and
**Qiskit Aer**. The browser never simulates a circuit itself.

## What it does

- Circuit builder for 1 to 4 qubits: H, X, Y, Z, S, T, Rx, Ry, Rz,
  CNOT, CZ, SWAP, with presets, undo, clear and a shareable link.
- Multi-simulator studio: the same circuit on Qiskit Aer three ways,
  ideal statevector, noisy depolarising model, and 1024 sampled shots.
- Bloch sphere for q0 and the full state vector, updated per gate.
- Algorithm studio: Grover search for any marked 2-qubit state and
  Deutsch-Jozsa constant versus balanced, gates loaded into the builder.
- Offline tutor with curated explanations for every gate and topic. It
  does not call an external AI service.
- Auto-checked challenges, verified against the Qiskit result.
- 24-module curriculum, beginner to expert, with search, level
  filters, confidence ratings and completion tracking.
- Local demo profiles: progress is saved per profile in this browser.
  These are not server-backed accounts; guest mode is included.
- Assessment quiz, one question per competency, generating a
  personalised roadmap across all 24 modules.
- Skill map: radar and bars for 14 competencies, plus a progress
  summary of modules, challenges, puzzles, races and gates.
- Achievements: 12 badges derived from real progress.
- Classical vs quantum race simulator for Grover, Shor,
  Deutsch-Jozsa, Simon, HHL and QFT with animated step counters.
- Circuit puzzles: six levels with hints, checked against Qiskit.
- Admin panel: local analytics for profiles stored in this browser,
  including an activity heatmap, gate usage and module completion.

Labels read q0 first: |10> means q0 is 1 and q1 is 0.

## Repository structure

```text
QubitTouch/
  frontend/            React + Vite app
    public/            favicon, manifest, robots
    src/
      components/      layout, studio, charts, tutor pieces
      pages/           Studio, Learn, Roadmap, Skills, Race, ...
      data/            curriculum, algorithms, puzzles, badges
      services/        api client, auth, progress, storage
      hooks/           useQubitTouch session + progress hook
      styles/          base, layout, components, pages CSS
  backend/             FastAPI + IBM Qiskit
    app/
      core/            settings from environment
      models/          request schemas
      routers/         health, simulate, algorithms, tutor, challenges
      services/        Qiskit simulator, algorithms, tutor, challenges
    tests/             Bell, Grover, Deutsch-Jozsa, modes
  supabase/            optional cloud schema + ai-tutor function
  docs/                architecture and API notes
  render.yaml          Render blueprint (API + static frontend)
  Dockerfile           backend image
```


## Run it

Backend, terminal 1:

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python -m uvicorn app.main:app --reload --port 8000
```

Frontend, terminal 2:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. The Vite dev server proxies `/api` to the
backend on port 8000.

## Test it

```bash
cd backend
python -m pytest -q
```

Checks include the Bell state at 50% |00> and 50% |11>, Grover finding
every marked state, Deutsch-Jozsa balanced and constant, noisy and
shots modes, tutor text, and challenge checking.

## API

| Route | Purpose |
| --- | --- |
| `GET /api/health` | Service and Qiskit version |
| `POST /api/simulate` | Ideal, noisy or shots simulation |
| `GET /api/algorithms/bell` | Bell state preset result |
| `GET /api/algorithms/grover?marked=11` | Grover search |
| `GET /api/algorithms/deutsch-jozsa?kind=balanced` | Deutsch-Jozsa |
| `GET /api/presets` | Starter circuits |
| `POST /api/tutor` | Gate and topic explanations |
| `GET /api/challenges` | Challenge list |
| `POST /api/challenges/check` | Auto-check a circuit |

Example:

```bash
curl -X POST localhost:8000/api/simulate \
  -H "Content-Type: application/json" \
  -d '{"num_qubits":2,"gates":[{"name":"H","target":0},
       {"name":"CNOT","control":0,"target":1}],"mode":"ideal"}'
```

## Stack

React and Vite frontend (JavaScript and CSS). FastAPI backend (Python).
Qiskit Statevector produces exact results; Qiskit Aer handles noisy and
shot-sampled simulations. Supabase schema and tutor function are optional
scaffolds and are not connected to the app.

## Deploy on Render

Connect the repository to Render and apply `render.yaml`. The blueprint
creates a free FastAPI service and a static frontend. Confirm the URLs
Render assigns: if they differ from the values in `render.yaml`, update
`CORS_ORIGINS` on the API and `VITE_API_BASE_URL` on the frontend before
deploying. The API health check is `/api/health`. The free API service
may sleep when idle. Later pushes to the connected branch auto-redeploy.

Profiles and learning progress stay in the visitor's browser. The demo
profile form is not secure authentication; do not use a real or reused
password. No tutorial video files are included in this repository.
