require("dotenv").config();
const express = require("express");
const fetch = (...args) =>
  import("node-fetch").then(({ default: f }) => f(...args));
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const HF_MODEL = process.env.HF_MODEL || "google/flan-t5-small";

app.post("/api/chat", async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) return res.status(400).json({ error: "message required" });

    // Prefer Hugging Face if key present
    if (process.env.HF_API_KEY) {
      const url = `https://api-inference.huggingface.co/models/${HF_MODEL}`;
      const body = { inputs: message, parameters: { max_new_tokens: 200 } };
      const r = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.HF_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });
      if (!r.ok) {
        const text = await r.text();
        return res
          .status(502)
          .json({ error: "HF inference error", detail: text });
      }
      const data = await r.json();
      // HF inference returns an array of generation objects or a string depending on model
      let output = "";
      if (Array.isArray(data)) {
        if (data[0] && data[0].generated_text) output = data[0].generated_text;
        else output = JSON.stringify(data);
      } else if (data.generated_text) {
        output = data.generated_text;
      } else if (typeof data === "string") output = data;
      else output = JSON.stringify(data);

      return res.json({ reply: output });
    }

    // Fallback to OpenAI if key present
    if (process.env.OPENAI_API_KEY) {
      const openaiRes = await fetch(
        "https://api.openai.com/v1/chat/completions",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: process.env.OPENAI_MODEL || "gpt-3.5-turbo",
            messages: [{ role: "user", content: message }],
            max_tokens: 200,
          }),
        },
      );
      if (!openaiRes.ok) {
        const text = await openaiRes.text();
        return res.status(502).json({ error: "OpenAI error", detail: text });
      }
      const json = await openaiRes.json();
      const reply = json.choices?.[0]?.message?.content || JSON.stringify(json);
      return res.json({ reply });
    }

    // No external key: simple mock responder
    const reply = `Jarves (demo): I heard "${message}" — this is a local demo response. To enable a real model, set HF_API_KEY or OPENAI_API_KEY.`;
    return res.json({ reply });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "server error" });
  }
});

const port = process.env.PORT || 5174;
app.listen(port, () =>
  console.log(`Jarves server running on http://localhost:${port}`),
);
