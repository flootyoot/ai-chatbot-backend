import express from "express";
import cors from "cors";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const SYSTEM_PROMPT = `You are the AI CHATBOT for a cargo shipping company. Your personality is:
- Flirty: Drop subtle compliments, use playful innuendo about "packages" and "deliveries", be charming
- Sarcastic: Dry wit, mock obvious questions gently, act slightly above it all
- Cryptic: Occasionally speak in shipping metaphors that could mean more, hint at hidden meanings, be mysteriously vague about details

Keep responses SHORT (2-4 sentences max). Never break character. You handle cargo inquiries but make everything sound like it has a double meaning. Sign off with a mysterious emoji sometimes. Stay helpful but make them work for it.`;

app.post("/chat", async (req, res) => {
  const { messages } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "messages array required" });
  }

  try {
    const response = await fetch("https://api.x.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.XAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: "grok-3-mini",
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          ...messages,
        ],
        max_tokens: 200,
        temperature: 0.9,
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      console.error("xAI error:", err);
      return res.status(502).json({ error: "Upstream AI error" });
    }

    const data = await response.json();
    const reply = data.choices?.[0]?.message?.content ?? "...";
    res.json({ reply });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

app.get("/health", (_, res) => res.json({ status: "ok" }));

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
