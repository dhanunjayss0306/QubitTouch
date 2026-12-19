# QubitTouch API

Local base URL: `http://127.0.0.1:8000`. The Vite dev server proxies
`/api` to it. For deployment, the frontend reads `VITE_API_BASE_URL`
and the API must allow the frontend origin in `CORS_ORIGINS`.

| Route | Purpose |
| --- | --- |
| `GET /api/health` | Service status and Qiskit version |
| `POST /api/simulate` | Ideal, noisy or shots simulation |
| `GET /api/algorithms/bell` | Bell state preset result |
| `GET /api/algorithms/grover?marked=11` | Grover search |
| `GET /api/algorithms/deutsch-jozsa?kind=balanced` | Deutsch-Jozsa |
| `GET /api/presets` | Starter circuits |
| `POST /api/tutor` | Gate and topic explanations |
| `GET /api/challenges` | Challenge list |
| `POST /api/challenges/check` | Auto-check a circuit |

Simulate example:

```bash
curl -X POST localhost:8000/api/simulate \
  -H "Content-Type: application/json" \
  -d '{"num_qubits":2,"gates":[{"name":"H","target":0},
       {"name":"CNOT","control":0,"target":1}],"mode":"ideal"}'
```

Bell result: 50% |00> and 50% |11>. Invalid gates return 422 with a
plain-language detail message.
