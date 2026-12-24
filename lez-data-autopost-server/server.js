import express from "express";

const app = express();
app.use(express.json({ limit: "20kb" }));

const PORT = process.env.PORT || 3000;
const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const ADMIN_API_KEY = process.env.ADMIN_API_KEY;
const ALLOWED_CHAT_IDS = (process.env.TELEGRAM_CHAT_IDS || "")
  .split(",").map(x => x.trim()).filter(Boolean);

let lastPublishAt = 0;
const MIN_INTERVAL_MS = 60_000; // minimum one minute between sends

app.get("/", (_req, res) => {
  res.json({ app: "LEZ DATA AUTOPOST", status: "online" });
});

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.post("/publish", async (req, res) => {
  try {
    if (!ADMIN_API_KEY || !BOT_TOKEN) {
      return res.status(503).json({ error: "El servidor aún no está configurado." });
    }

    const suppliedKey = req.get("x-admin-key");
    if (suppliedKey !== ADMIN_API_KEY) {
      return res.status(401).json({ error: "No autorizado." });
    }

    const text = typeof req.body?.text === "string" ? req.body.text.trim() : "";
    const chatId = typeof req.body?.chat_id === "string" ? req.body.chat_id.trim() : "";

    if (!text || text.length > 3000) {
      return res.status(400).json({ error: "El mensaje debe tener entre 1 y 3000 caracteres." });
    }
    if (!chatId || !ALLOWED_CHAT_IDS.includes(chatId)) {
      return res.status(403).json({ error: "Ese canal o grupo no está autorizado." });
    }

    const now = Date.now();
    if (now - lastPublishAt < MIN_INTERVAL_MS) {
      return res.status(429).json({ error: "Espera al menos un minuto antes de otra publicación." });
    }

    const response = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text })
    });

    const result = await response.json();
    if (!response.ok || !result.ok) {
      return res.status(502).json({ error: "Telegram no pudo enviar el mensaje." });
    }

    lastPublishAt = now;
    return res.json({ success: true, message: "Publicado correctamente." });
  } catch {
    return res.status(500).json({ error: "Error interno del servidor." });
  }
});

app.listen(PORT, () => {
  console.log(`LEZ DATA AUTOPOST server listening on ${PORT}`);
});
