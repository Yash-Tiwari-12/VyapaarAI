import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "15mb" }));

  app.get("/api/health", (_req, res) => {
    const hasKey = Boolean(
      process.env.GEMINI_API_KEY?.trim() &&
        process.env.GEMINI_API_KEY?.trim() !== "MY_GEMINI_API_KEY"
    );
    res.json({ ok: true, aiConfigured: hasKey });
  });

  app.post("/api/ai/chat", async (req, res) => {
    try {
      const ai = getGeminiClient();
      if (!ai) {
        return res.status(503).json({
          error:
            "GEMINI_API_KEY configured nahi hai. AI Studio ke Secrets panel mein GEMINI_API_KEY add karein.",
        });
      }

      const { message, history, storeContext, language } = req.body as {
        message: string;
        history?: Array<{ role: "user" | "assistant"; text: string }>;
        storeContext?: unknown;
        language?: "hinglish" | "hindi" | "english";
      };

      if (!message || typeof message !== "string" || !message.trim()) {
        return res.status(400).json({ error: "Message khaali nahi ho sakta." });
      }

      const langInstruction =
        language === "hindi"
          ? "Reply in simple, clear Hindi (Devanagari script) that a local Indian shopkeeper easily understands."
          : language === "english"
          ? "Reply in simple, practical English tailored for an Indian local shopkeeper."
          : "Reply in simple, friendly Hinglish (Roman Hindi + everyday English words) like 'Namaste! Aapke store mein...' that an Indian local shopkeeper easily understands.";

      const systemInstruction = `You are VyapaarAI — Aapka Digital Sahayak, an intelligent, trustworthy business assistant for Indian local shopkeepers (Kirana, General Store, Garments, Stationery).
${langInstruction}
CRITICAL RULES:
1. Base all numbers, product names, sales totals, profits, expenses, udhaar balances, and low stock warnings STRICTLY on the live STORE DATA JSON provided below. Never invent numbers or fake transactions.
2. Keep answers concise, clear, actionable, and use Indian Rupees (₹) formatting.
3. If the user asks about profit, explain using actual selling price minus purchase price (or today's bills/expenses).
4. Offer practical dukaan tips when asked for business improvement or stock suggestions.

LIVE STORE DATA:
${JSON.stringify(storeContext ?? {}, null, 2)}`;

      const recentHistory = (history || [])
        .slice(-8)
        .map((m) => `${m.role === "user" ? "Shopkeeper" : "VyapaarAI"}: ${m.text}`)
        .join("\n");

      const prompt = recentHistory
        ? `${recentHistory}\nShopkeeper: ${message.trim()}\nVyapaarAI:`
        : message.trim();

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          systemInstruction,
        },
      });

      const reply = response.text?.trim();
      if (!reply) {
        return res
          .status(502)
          .json({ error: "AI se koi jawab nahi aaya. Dobara koshish karein." });
      }

      return res.json({ reply });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "AI request failed";
      console.error("AI Chat Error:", msg);
      return res.status(500).json({ error: msg });
    }
  });

  app.post("/api/ai/ocr-bill", async (req, res) => {
    try {
      const ai = getGeminiClient();
      if (!ai) {
        return res.status(503).json({
          error:
            "OCR ke liye GEMINI_API_KEY zaroori hai. Kripya AI Studio Secrets panel mein GEMINI_API_KEY set karein ya Haath Se Likho (Manual Entry) use karein.",
        });
      }

      const { imageBase64, mimeType } = req.body as {
        imageBase64?: string;
        mimeType?: string;
      };

      if (!imageBase64 || !mimeType) {
        return res
          .status(400)
          .json({ error: "Bill ki photo (imageBase64 aur mimeType) bhejein." });
      }

      const cleanBase64 = imageBase64.includes(",")
        ? imageBase64.split(",")[1]
        : imageBase64;

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: {
          parts: [
            {
              inlineData: {
                mimeType,
                data: cleanBase64,
              },
            },
            {
              text: "Extract all line-item products from this supplier purchase bill / invoice image. For each item return product name, category (one of: Kirana, Dairy, Kapde, Stationery, Ghar, Personal Care, Electronics, Other), unit (pcs, kg, packet, bottle, bag, box, dozen, meter, litre), quantity (number), purchasePrice per unit in INR (number), and suggested sellingPrice per unit in INR (number, ~15-20% margin if not printed). Also extract supplierName and billDate if visible. Only extract items actually visible in the image.",
            },
          ],
        },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              supplierName: { type: Type.STRING },
              billDate: { type: Type.STRING },
              items: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    category: { type: Type.STRING },
                    unit: { type: Type.STRING },
                    quantity: { type: Type.NUMBER },
                    purchasePrice: { type: Type.NUMBER },
                    sellingPrice: { type: Type.NUMBER },
                  },
                  required: ["name", "quantity", "purchasePrice"],
                },
              },
            },
            required: ["items"],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? "{}").trim());
      if (!parsed.items || !Array.isArray(parsed.items)) {
        return res.status(422).json({
          error:
            "Bill photo se items saaf padhe nahi ja sake. Saaf photo upload karein ya Haath Se Likho use karein.",
        });
      }

      return res.json(parsed);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "OCR processing failed";
      console.error("OCR Error:", msg);
      return res.status(500).json({ error: msg });
    }
  });

  app.post("/api/ai/explain-document", async (req, res) => {
    try {
      const ai = getGeminiClient();
      if (!ai) {
        return res.status(503).json({
          error:
            "GEMINI_API_KEY set nahi hai. Aasaan bhasha explanation ke liye API key configure karein.",
        });
      }

      const { title, text, language } = req.body as {
        title?: string;
        text?: string;
        language?: string;
      };

      if (!text?.trim()) {
        return res
          .status(400)
          .json({ error: "Document text khali hai." });
      }

      const lang =
        language === "hindi"
          ? "simple Hindi (Devanagari)"
          : language === "english"
          ? "simple English"
          : "simple Hinglish (Roman Hindi)";

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: `Document Title: ${title || "Shop Document"}\nDetails: ${text}\n\nExplain what this business document or compliance rule means for an Indian shopkeeper in 2-3 short, very clear sentences in ${lang}. Include renewal or penalty tip if relevant.`,
      });

      return res.json({ explanation: response.text?.trim() || "" });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Explain failed";
      return res.status(500).json({ error: msg });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`VyapaarAI server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
