export default async function handler(req, res) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    return res.status(500).json({ ok: false, error: "GEMINI_API_KEY is not set" });
  }
  try {
    const r = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models?pageSize=100",
      { headers: { "x-goog-api-key": key } }
    );
    const data = await r.json();
    if (!r.ok) {
      return res
        .status(r.status)
        .json({ ok: false, error: data?.error?.message || "Gemini request failed" });
    }
    const models = (data.models || [])
      .filter((m) => (m.supportedGenerationMethods || []).includes("generateContent"))
      .map((m) => m.name.replace("models/", ""));
    return res.status(200).json({ ok: true, count: models.length, models });
  } catch (e) {
    return res.status(500).json({ ok: false, error: "Network error" });
  }
}
