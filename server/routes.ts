import type { Express } from "express";
import { createServer, type Server } from "http";
import rateLimit from "express-rate-limit";
import OpenAI from "openai";
import dns from "dns";
import { promisify } from "util";
import { generateNamesRequestSchema, checkDomainRequestSchema } from "@shared/schema";

const resolveDns = promisify(dns.resolve);

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const AFFILIATE_ID = process.env.AFFILIATE_ID_NAMECHEAP || "";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  const generateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    message: { error: "Generation limit reached. Please wait 15 minutes." },
    standardHeaders: true,
    legacyHeaders: false,
  });

  const domainLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 50,
    message: { error: "Domain check limit reached. Please wait 15 minutes." },
    standardHeaders: true,
    legacyHeaders: false,
  });

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  app.post("/api/generate", generateLimiter, async (req, res) => {
    try {
      const parseResult = generateNamesRequestSchema.safeParse(req.body);
      
      if (!parseResult.success) {
        return res.status(400).json({ 
          error: parseResult.error.errors[0]?.message || "Invalid request" 
        });
      }

      const { businessIdea, keywords, quantity } = parseResult.data;
      const q = Math.min(quantity || 10, 20);

      const prompt = `Generate ${q} creative, brandable business names for: "${businessIdea}"
Keywords: ${keywords || "none"}

Requirements:
- 2-3 words max
- Easy to remember and spell
- Modern and trendy
- Suitable for a .com domain
- No numbers or special characters
- Unique and memorable

Return ONLY the names, one per line. No numbering, no explanations.`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        max_completion_tokens: 500,
      });

      const content = response.choices[0]?.message?.content || "";
      const names = content
        .split("\n")
        .filter((name: string) => name.trim().length > 0 && name.trim().length < 50)
        .map((name: string) => name.trim().replace(/^\d+\.\s*/, ""))
        .slice(0, q);

      res.json({
        success: true,
        names,
        generatedAt: new Date().toISOString(),
      });
    } catch (error: any) {
      console.error("OpenAI Error:", error.message);
      res.status(500).json({
        error: "Failed to generate names. Please try again.",
        details: error.message,
      });
    }
  });

  app.post("/api/check-domain", domainLimiter, async (req, res) => {
    try {
      const parseResult = checkDomainRequestSchema.safeParse(req.body);

      if (!parseResult.success) {
        return res.status(400).json({
          error: parseResult.error.errors[0]?.message || "Invalid request",
        });
      }

      const { names } = parseResult.data;
      const results = [];

      for (const name of names.slice(0, 50)) {
        const domain = `${name.toLowerCase().replace(/\s+/g, "")}.com`;
        let available = true;

        try {
          await resolveDns(domain, "A");
          available = false;
        } catch (error: any) {
          if (error.code === "ENOTFOUND" || error.code === "ENODATA") {
            available = true;
          } else {
            available = false;
          }
        }

        const affiliateLink =
          available && AFFILIATE_ID
            ? `https://www.namecheap.com/?aff=${AFFILIATE_ID}&domain=${domain}`
            : null;

        results.push({
          name,
          domain,
          available,
          affiliateLink,
          status: available ? "Likely Available" : "Taken",
        });
      }

      res.json({
        success: true,
        results,
        note: "Availability is checked via DNS records. Some parked domains may show as available. Always verify before purchasing.",
      });
    } catch (error: any) {
      console.error("Domain check error:", error.message);
      res.status(500).json({
        error: "Failed to check domains. Please try again.",
      });
    }
  });

  return httpServer;
}
