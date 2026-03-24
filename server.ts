
import express from "express";
import { createServer as createViteServer } from "vite";
import { WebSocketServer, WebSocket } from "ws";
import http from "http";
import path from "path";
import { fileURLToPath } from "url";
import cors from "cors";
import OpenAI from "openai";
import Anthropic from "@anthropic-ai/sdk";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

import { RawNewsItem } from "./types";

// AI Clients
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: process.env.OPENAI_BASE_URL || "https://api.openai.com/v1",
});

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
  baseURL: process.env.ANTHROPIC_BASE_URL || "https://api.anthropic.com",
});

const newsHistory: RawNewsItem[] = [];
const MAX_HISTORY = 50;

const mockTemplates = [
  {
    source: "BINANCE",
    title: "Binance Will List New Token ABC (ABC) with Seed Tag",
    content: "Binance will list ABC and open trading for ABC/USDT, ABC/BTC pairs on 2025-05-20.",
    isUrgent: true,
  },
  {
    source: "TREE_NEWS",
    title: "Tree News Alert",
    content: "US SEC Commissioner says clarity for ETH staking is coming sooner than expected.",
    isUrgent: true,
  },
  {
    source: "WHALE_ALERT",
    title: "Whale Alert",
    content: "🚨 750,000,000 USD (12,500 BTC) transferred from unknown wallet to Coinbase.",
    isUrgent: true,
  },
  {
    source: "TREE_NEWS",
    title: "Macro Update",
    content: "CPI Data for March 2025: 3.2% vs 3.1% expected.",
    isUrgent: false,
  },
  {
    source: "BINANCE",
    title: "Binance Futures Launches USD-M ZK-EVM Perpetual Contract",
    content: "Binance Futures will launch USDⓈ-M ZK-EVM Perpetual Contract at 2025-06-01 12:00 (UTC).",
    isUrgent: false,
  }
];

async function startServer() {
  const app = express();
  app.use(cors());
  app.use(express.json());

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server });

  // Broadcast to all connected clients
  const broadcast = (data: any) => {
    const message = JSON.stringify(data);
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message);
      }
    });
  };

  // API Routes
  app.get("/api/news", (req, res) => {
    res.json(newsHistory);
  });

  app.post("/api/analyze", async (req, res) => {
    const { content, targetLanguage } = req.body;
    const provider = process.env.AI_PROVIDER || "gemini";

    if (provider === "gemini") {
      return res.status(400).json({ error: "Gemini should be handled client-side" });
    }

    try {
      const prompt = `Analyze this crypto news for sentiment (BULLISH, BEARISH, or NEUTRAL) and provide a 1-sentence summary: "${content}" 并将内容全部翻译为${targetLanguage}. 
      Return the result as a JSON object with the following keys: sentiment, summary, isUrgent (boolean).`;

      let result;

      if (provider === "openai") {
        const response = await openai.chat.completions.create({
          model: process.env.OPENAI_MODEL || "gpt-4o-mini",
          messages: [{ role: "user", content: prompt }],
          response_format: { type: "json_object" },
        });
        result = JSON.parse(response.choices[0].message.content || "{}");
      } else if (provider === "anthropic") {
        const response = await anthropic.messages.create({
          model: process.env.ANTHROPIC_MODEL || "claude-3-5-sonnet-20240620",
          max_tokens: 1024,
          messages: [{ role: "user", content: prompt }],
          system: "You are a crypto news analyst. Always respond with valid JSON.",
        });
        const text = response.content[0].type === 'text' ? response.content[0].text : '';
        result = JSON.parse(text || "{}");
      } else {
        throw new Error(`Unsupported provider: ${provider}`);
      }

      res.json(result);
    } catch (error: any) {
      console.error("Backend Analysis Error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // News Generator
  setInterval(() => {
    const template = mockTemplates[Math.floor(Math.random() * mockTemplates.length)];
    const newItem: RawNewsItem = {
      ...template,
      id: Math.random().toString(36).substring(2, 11),
      timestamp: Date.now(),
    };

    newsHistory.unshift(newItem);
    if (newsHistory.length > MAX_HISTORY) {
      newsHistory.pop();
    }

    broadcast({ type: "NEW_NEWS", data: newItem });
  }, 10000); // Generate every 10 seconds

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
