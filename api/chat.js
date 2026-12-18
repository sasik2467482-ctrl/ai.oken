module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const baseUrl = (process.env.OLLAMA_BASE_URL || "http://127.0.0.1:11434").replace(/\/$/, "");
  const model = process.env.OLLAMA_MODEL || "llama3.2";
  const messages = Array.isArray(req.body?.messages) ? req.body.messages : [];

  const safeMessages = messages
    .filter(item => ["user", "assistant"].includes(item.role) && typeof item.content === "string")
    .slice(-12);

  if (!safeMessages.length) {
    return res.status(400).json({ error: "Напиши сообщение." });
  }

  try {
    const response = await fetch(`${baseUrl}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: "system",
            content: "You are AI Oken, a helpful, clear, friendly AI assistant. Reply in the same language as the user."
          },
          ...safeMessages
        ],
        stream: false
      })
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(502).json({
        error: data?.error || "Ollama не смог обработать запрос. Проверь модель и сервер Ollama."
      });
    }

    return res.status(200).json({
      answer: data?.message?.content || "Ollama не вернул текстовый ответ."
    });
  } catch (error) {
    return res.status(503).json({
      error: "Не удалось подключиться к Ollama. Запусти Ollama на компьютере и проверь адрес сервера."
    });
  }
};
