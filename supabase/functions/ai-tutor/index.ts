// Optional Supabase Edge Function: AI tutor backed by Groq.
// The FastAPI tutor works offline without this. Deploy only when a
// GROQ_API_KEY secret is set in the Supabase dashboard; the key
// never reaches the browser.

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const MODELS = ["openai/gpt-oss-120b", "openai/gpt-oss-20b"];

const ALLOWED_GATES = new Set([
  "H", "X", "Y", "Z", "S", "T", "RX", "RY", "RZ", "CNOT", "CZ", "SWAP",
]);
const allowedOrigins = new Set(
  (Deno.env.get("CORS_ORIGINS") ?? "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
);

function corsHeaders(origin: string | null): HeadersInit {
  return {
    ...(origin && allowedOrigins.has(origin)
      ? { "Access-Control-Allow-Origin": origin }
      : {}),
    "Access-Control-Allow-Headers":
      "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
}

function jsonError(message: string, status: number, headers: HeadersInit) {
  return Response.json({ error: message }, { status, headers });
}

interface TutorRequest {
  gate?: string | null;
  question?: string | null;
}

Deno.serve(async (request: Request): Promise<Response> => {
  const origin = request.headers.get("origin");
  const headers = corsHeaders(origin);
  if (origin && !allowedOrigins.has(origin)) {
    return jsonError("Origin is not allowed.", 403, headers);
  }
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers });
  }
  if (request.method !== "POST") {
    return jsonError("Only POST is supported.", 405, headers);
  }
  const apiKey = Deno.env.get("GROQ_API_KEY");
  if (!apiKey) {
    return jsonError("GROQ_API_KEY is not configured on the server.", 500, headers);
  }

  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > 4096) {
    return jsonError("Request is too large.", 413, headers);
  }

  const rawBody = await request.text().catch(() => "");
  if (new TextEncoder().encode(rawBody).length > 4096) {
    return jsonError("Request is too large.", 413, headers);
  }
  let body: TutorRequest;
  try {
    body = JSON.parse(rawBody) as TutorRequest;
  } catch {
    return jsonError("Request body must be valid JSON.", 400, headers);
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return jsonError("Request body must be an object.", 400, headers);
  }
  const gate = typeof body.gate === "string" ? body.gate.trim().toUpperCase() : "";
  const question = typeof body.question === "string" ? body.question.trim() : "";
  if (gate && !ALLOWED_GATES.has(gate)) {
    return jsonError("Unknown gate.", 400, headers);
  }
  if (question.length > 1000) {
    return jsonError("Question must be 1000 characters or fewer.", 413, headers);
  }
  if (!gate && !question) {
    return jsonError("Provide a gate or question.", 400, headers);
  }
  const prompt = gate
    ? `Explain the quantum ${gate} gate to a beginner in 3 short lines, with one everyday example.`
    : `Answer this quantum computing question for a beginner, simply and correctly: ${question}`;

  for (const model of MODELS) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch(GROQ_API_URL, {
        method: "POST",
        signal: controller.signal,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey.trim()}`,
        },
        body: JSON.stringify({
          model,
          max_tokens: 300,
          messages: [
            { role: "system", content: "You are the QubitTouch quantum tutor. Simple words, correct physics, no hype." },
            { role: "user", content: prompt },
          ],
        }),
      });
      if (response.ok) {
        const data = await response.json();
        const explanation: string =
          data?.choices?.[0]?.message?.content ?? "No explanation returned.";
        return Response.json({ explanation, model }, { headers });
      }
    } catch {
      // Try the fallback model after a transient network or timeout error.
    } finally {
      clearTimeout(timeout);
    }
  }
  return jsonError("Tutor models unavailable, use the offline tutor.", 502, headers);
});
