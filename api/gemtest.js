const MODELS = ["gemini-2.5-flash", "gemini-flash-latest", "gemini-2.5-flash-lite"];

export default async function handler(req, res) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(500).json({ error: "no key set" });
  const out = [];
  for (const model of MODELS) {
    try {
      const r = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent",
        {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": key },
          body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text: "Say hello in 3 words." }] }]
          })
        }
      );
      const data = await r.json();
      const parts = data?.candidates?.[0]?.content?.parts || [];
      out.push({
        model: model,
        status: r.status,
        error: data?.error?.message ? data.error.message.slice(0, 300) : null,
        text: parts.map((p) => p.text || "").join("").slice(0, 100) || null
      });
    } catch (e) {
      out.push({ model: model, status: "fetch failed", error: e.message });
    }
  }
  return res.status(200).json(out);
}
