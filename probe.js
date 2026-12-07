const MODELS = ["gemini-2.5-flash", "gemini-flash-latest", "gemini-2.5-flash-lite"];

export default async function handler(req, res) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    return res.status(500).json({ ok: false, error: "No key set" });
  }
  const out = [];
  for (const model of MODELS) {
    try {
      const r = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent",
        {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": key },
          body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text: "Return a JSON array of 2 short strings." }] }],
            generationConfig: { temperature: 0.7, responseMimeType: "application/json" }
          })
        }
      );
      const data = await r.json();
      if (r.ok) {
        const parts = data?.candidates?.[0]?.content?.parts || [];
        const text = parts.map((p) => p.text || "").join("").trim();
        out.push({ model, status: r.status, result: text.slice(0, 120) || "EMPTY REPLY" });
      } else {
        out.push({ model, status: r.status, error: String(data?.error?.message || "").slice(0, 200) });
      }
    } catch (e) {
      out.push({ model, status: 0, error: String(e.message).slice(0, 200) });
    }
  }
  return res.status(200).json(out);
}
