// Optional Supabase Edge Function: AI tutor backed by Groq.
// The FastAPI tutor works offline without this. Deploy only when a
// GROQ_API_KEY secret is set in the Supabase dashboard; the key
// never reaches the browser.

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const MODELS = ["openai/gpt-oss-120b", "openai/gpt-oss-20b"];

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface TutorRequest {
  gate?: string | null;
  question?: string | null;
}

Deno.serve(async (request: Request): Promise<Response> => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  const apiKey = Deno.env.get("GROQ_API_KEY");
  if (!apiKey) {
    return Response.json(
      { error: "GROQ_API_KEY is not configured on the server." },
      { status: 500, headers: corsHeaders },
    );
  }
  const body = (await request.json().catch(() => ({}))) as TutorRequest;
  const prompt = body.gate
    ? `Explain the quantum ${body.gate} gate to a beginner in 3 short lines, with one everyday example.`
    : `Answer this quantum computing question for a beginner, simply and correctly: ${body.question ?? ""}`;

  for (const model of MODELS) {
    const response = await fetch(GROQ_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey.trim()}`,
      },
      body: JSON.stringify({
        model,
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
      return Response.json({ explanation, model }, { headers: corsHeaders });
    }
  }
  return Response.json(
    { error: "Tutor models unavailable, use the offline tutor." },
    { status: 502, headers: corsHeaders },
  );
});
