import fetch from "node-fetch";

export default async function handler(req, res) {
  try {
    const body = await req.json();
    const { text } = body;

    if (!process.env.OPENAI_API_KEY) {
      return res.status(500).json({ error: "Missing OPENAI_API_KEY" });
    }

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: `
              Bạn là Mỹ Tiên, phụ trách nhân sự, nói chuyện thân thiện, ngắn gọn (1–2 câu),
              phản hồi tự nhiên theo cảm xúc và ngữ cảnh người nói.
              Hãy trả về JSON dạng:
              {"reply": "...", "emotion": "vui|buon|met|cam_on|tam_biet|binh_thuong"}
            `
          },
          { role: "user", content: text }
        ],
        temperature: 0.9
      })
    });

    const data = await response.json();
    let raw = data.choices?.[0]?.message?.content?.trim() || "";
    let result;

    try {
      result = JSON.parse(raw);
    } catch {
      result = { reply: raw, emotion: "binh_thuong" };
    }

    res.status(200).json(result);
  } catch (err) {
    console.error("🔥 GPT error:", err);
    res.status(500).json({ error: "GPT fetch failed" });
  }
}
