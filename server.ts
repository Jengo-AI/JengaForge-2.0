import "dotenv/config";
import crypto from "crypto";
import express from "express";
import fs from "fs";
import helmet from "helmet";
import path from "path";
import { fileURLToPath } from "url";
import { z } from "zod";
import { initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { authorizeAi, createDailyQuota } from "./server/ai-access.ts";
import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT ?? 3000);
const HOST = process.env.HOST || "0.0.0.0";
const MODEL_TEXT = process.env.GEMINI_MODEL?.trim() ?? "";
const AI_TIMEOUT_MS = 45_000;
const firebaseProject = process.env.FIREBASE_AUTH_PROJECT_ID?.trim();
const aiEnabled = process.env.ENABLE_HOSTED_AI === "true"
  && Boolean(MODEL_TEXT && firebaseProject && process.env.GEMINI_API_KEY?.trim()
    && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY")
  && !process.env.FIREBASE_AUTH_EMULATOR_HOST;
const firebaseAuth = aiEnabled ? getAuth(initializeApp({ projectId: firebaseProject })) : null;
const takeAiRequest = createDailyQuota(10, 50);

async function guardAi(req: express.Request, res: express.Response, next: express.NextFunction) {
  const result = await authorizeAi(req.get("authorization"), aiEnabled, async (token) => {
    if (!firebaseAuth) throw new Error("Firebase Auth unavailable");
    return firebaseAuth.verifyIdToken(token);
  });
  if (result.status !== 200) {
    res.status(result.status).json({ error: result.error });
    return;
  }
  const retryAfter = takeAiRequest(result.uid);
  if (retryAfter) {
    res.setHeader("Retry-After", String(retryAfter));
    res.status(429).json({ error: "The hosted AI daily request limit has been reached." });
    return;
  }
  next();
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    throw new Error(
      "GEMINI_API_KEY is not configured. Open Settings > Secrets in AI Studio to attach a valid Gemini API key."
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      timeout: AI_TIMEOUT_MS,
      retryOptions: { attempts: 1 },
    },
  });
}

function sendAiError(res: express.Response, err: unknown) {
  const status = typeof err === "object" && err !== null && "status" in err
    ? Number(err.status) : 0;
  if (status === 429) {
    res.status(429).json({ error: "The AI provider is at capacity. Try again later." });
    return;
  }
  res.status(502).json({ error: "The AI provider could not complete this request." });
}

// Zod Validation Schemas
const PromptStudioSchema = z.object({
  mode: z.enum(["run", "compare", "optimize"]),
  systemPrompt: z.string().max(4000).optional(),
  userPrompt: z.string().trim().min(1, "Provide a task prompt before running.").max(8000),
  variantBPrompt: z.string().max(8000).optional(),
  constraints: z.string().max(4000).optional(),
});

const VizRemixSchema = z.object({
  imageBase64: z.string().max(8_000_000).optional(),
  mimeType: z
    .enum(["image/jpeg", "image/png", "image/webp"])
    .optional()
    .default("image/jpeg"),
  assetPath: z.string().max(300).optional(),
  targetStyle: z.string().trim().min(1).max(300),
  remixDirective: z.string().max(1500).optional().default(""),
  aspectRatio: z.enum(["4:3", "16:9", "1:1"]).optional().default("4:3"),
});

const ContextCompileSchema = z.object({
  blocks: z
    .array(
      z.object({
        title: z.string().trim().min(1).max(160),
        kind: z.string().trim().min(1).max(60),
        weight: z.string().trim().min(1).max(40),
        content: z.string().trim().min(1).max(5000),
      })
    )
    .min(1, "Enable at least one context block.")
    .max(20),
  testQuery: z.string().max(2000).optional().default(""),
});

const JengaUISchema = z.object({
  prompt: z.string().trim().min(1, "Describe the interface you want to build.").max(2000),
  styleMode: z.string().trim().min(1).max(200),
  viewport: z.enum(["desktop", "mobile"]),
});

const BunifuAgentSchema = z.object({
  agentRole: z.string().trim().min(1).max(150),
  goal: z.string().trim().min(1, "Enter a goal for BunifuAgent.").max(2000),
  context: z.string().max(3000).optional(),
});

const DataMamboSchema = z.object({
  channels: z
    .array(
      z.object({
        platform: z.string().min(1).max(60),
        followers: z.number().min(0),
        impressions: z.number().min(0),
        engagementRate: z.number().min(0).max(100),
        clicks: z.number().min(0),
        conversions: z.number().min(0),
      })
    )
    .min(1)
    .max(20),
  focusGoal: z.string().max(1000).optional().default(""),
});

const PostiFlowSchema = z.object({
  coreNote: z.string().trim().min(1, "Provide a core note or build update.").max(3000),
  ctaLink: z.string().max(300).optional(),
  tone: z.string().max(300).optional(),
});

const SafariTutorSchema = z.object({
  lessonTitle: z.string().trim().min(1).max(200),
  level: z.string().trim().min(1).max(40),
  question: z.string().trim().min(1, "Ask a question about this module.").max(2000),
});

function validateBody<T>(
  schema: z.ZodType<T>,
  body: unknown,
  res: express.Response
): T | null {
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    res.status(400).json({
      error: firstIssue?.message || "Invalid request payload.",
    });
    return null;
  }
  return parsed.data;
}

async function startServer() {
  const app = express();
  app.disable("x-powered-by");

  // Production HTTP security headers (iframe, Google OAuth popup & Firebase compatible)
  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginEmbedderPolicy: false,
      crossOriginOpenerPolicy: { policy: "same-origin-allow-popups" },
      crossOriginResourcePolicy: { policy: "cross-origin" },
      referrerPolicy: { policy: "strict-origin-when-cross-origin" },
      frameguard: false,
    })
  );

  // Request ID & structured latency logging
  app.use((req, res, next) => {
    const requestId = crypto.randomUUID();
    const start = Date.now();
    res.setHeader("X-Request-Id", requestId);
    res.on("finish", () => {
      if (req.path.startsWith("/api")) {
        console.log(
          JSON.stringify({
            requestId,
            method: req.method,
            path: req.path,
            status: res.statusCode,
            durationMs: Date.now() - start,
          })
        );
      }
    });
    next();
  });

  // Health check
  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      suite: "JengaForge",
      uptimeSec: Math.round(process.uptime()),
      aiConfigured: aiEnabled,
    });
  });

  app.use("/api/ai", (req, res, next) => {
    if (req.method !== "POST") {
      res.setHeader("Allow", "POST");
      res.status(405).json({ error: "Use POST for hosted AI requests." });
      return;
    }
    void guardAi(req, res, next);
  }, express.json({ limit: "12mb" }));
  app.use("/api/ai", (error: unknown, _req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (typeof error !== "object" || error === null || !("type" in error)) {
      next(error);
      return;
    }
    const tooLarge = error.type === "entity.too.large";
    res.status(tooLarge ? 413 : 400).json({
      error: tooLarge ? "AI request is too large." : "Invalid JSON request.",
    });
  });

  // 1. JengaPrompts — Run, Compare, or Optimize Prompts
  app.post("/api/ai/prompt-studio", async (req, res) => {
    const input = validateBody(PromptStudioSchema, req.body, res);
    if (!input) return;

    try {
      const { mode, systemPrompt, userPrompt, variantBPrompt, constraints } =
        input;
      const ai = getGeminiClient();

      if (mode === "optimize") {
        const response = await ai.models.generateContent({
            model: MODEL_TEXT,
            contents: `Refine and harden this prompt engineering setup for maximum reliability and clarity.\n\nCurrent System Role:\n${systemPrompt || "(none)"}\n\nCurrent Task Prompt:\n${userPrompt}\n\nConstraints:\n${constraints || "(none)"}`,
            config: {
              systemInstruction:
                "You are a senior prompt engineer. Return a tightened system instruction, an improved task prompt with explicit delimiters/variables, a crisp list of constraints, and 3 short diagnostic notes explaining why the improvements prevent ambiguity.",
              responseMimeType: "application/json",
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  optimizedSystem: { type: Type.STRING },
                  optimizedPrompt: { type: Type.STRING },
                  optimizedConstraints: { type: Type.STRING },
                  diagnostics: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                },
                required: [
                  "optimizedSystem",
                  "optimizedPrompt",
                  "optimizedConstraints",
                  "diagnostics",
                ],
              },
            },
          });

        res.json({ result: JSON.parse((response.text ?? "{}").trim()) });
        return;
      }

      if (mode === "compare") {
        const [resA, resB] = await Promise.all([
            ai.models.generateContent({
              model: MODEL_TEXT,
              contents: userPrompt,
              config: {
                systemInstruction: [systemPrompt, constraints]
                  .filter(Boolean)
                  .join("\n\n"),
                thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
              },
            }),
            ai.models.generateContent({
              model: MODEL_TEXT,
              contents: variantBPrompt || userPrompt,
              config: {
                systemInstruction: [systemPrompt, constraints]
                  .filter(Boolean)
                  .join("\n\n"),
                thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
              },
            }),
          ]);

        res.json({
          outputA: resA.text ?? "",
          outputB: resB.text ?? "",
        });
        return;
      }

      const response = await ai.models.generateContent({
          model: MODEL_TEXT,
          contents: userPrompt,
          config: {
            systemInstruction: [systemPrompt, constraints]
              .filter(Boolean)
              .join("\n\n"),
          },
        });

      res.json({ output: response.text ?? "" });
    } catch (err) {
      sendAiError(res, err);
    }
  });

  // 2. VizPrompts Studio — Multimodal Visual-to-Visual Remix Blueprint
  app.post("/api/ai/viz-remix", async (req, res) => {
    const input = validateBody(VizRemixSchema, req.body, res);
    if (!input) return;

    try {
      const {
        imageBase64,
        mimeType,
        assetPath,
        targetStyle,
        remixDirective,
        aspectRatio,
      } = input;

      let resolvedBase64 = imageBase64;

      if (!resolvedBase64 && assetPath) {
        const assetsBaseDir = path.resolve(__dirname, "src/assets/images");
        const cleanRelative = assetPath.replace(/^\/+/, "");
        const fullPath = path.resolve(__dirname, cleanRelative);
        if (
          fullPath.startsWith(assetsBaseDir + path.sep) &&
          fs.existsSync(fullPath)
        ) {
          resolvedBase64 = fs.readFileSync(fullPath).toString("base64");
        }
      }

      if (!resolvedBase64) {
        res.status(400).json({
          error: "Select a reference visual or upload an image first.",
        });
        return;
      }

      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
          model: MODEL_TEXT,
          contents: {
            parts: [
              {
                inlineData: {
                  mimeType,
                  data: resolvedBase64,
                },
              },
              {
                text: `Analyze this source visual and design a Visual-to-Visual Remix Specification.\nTarget Style Direction: ${targetStyle}\nAspect Ratio: ${aspectRatio}\nRemix Directive: ${remixDirective || "Preserve core architectural silhouette while transforming materials, lighting, and graphic language."}`,
              },
            ],
          },
          config: {
            systemInstruction:
              "You are an art director and visual prompt engineer. Inspect the source image composition, geometry, and light, then construct a visual-to-visual remix specification. Include a clean minimalist SVG composition blueprint (width='400' height='300', flat vector lines only in #0A0A0A, #FFD100, and #FAF9F5 representing the remixed layout geometry—no <script> tags).",
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                sourceAnalysis: { type: Type.STRING },
                remixPrompt: { type: Type.STRING },
                negativePrompt: { type: Type.STRING },
                paletteHexes: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                lightingSpec: { type: Type.STRING },
                compositionNotes: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                blueprintSvg: { type: Type.STRING },
              },
              required: [
                "sourceAnalysis",
                "remixPrompt",
                "negativePrompt",
                "paletteHexes",
                "lightingSpec",
                "compositionNotes",
                "blueprintSvg",
              ],
            },
          },
        });

      res.json({ remix: JSON.parse((response.text ?? "{}").trim()) });
    } catch (err) {
      sendAiError(res, err);
    }
  });

  // 3. JengaContext — Context Engineering Compiler & Evaluator
  app.post("/api/ai/context-compile", async (req, res) => {
    const input = validateBody(ContextCompileSchema, req.body, res);
    if (!input) return;

    try {
      const { blocks, testQuery } = input;
      const ai = getGeminiClient();
      const assembled = blocks
        .map(
          (b, idx) =>
            `[BLOCK ${idx + 1} | ${b.kind.toUpperCase()} | PRIORITY: ${b.weight.toUpperCase()}]\n${b.title}:\n${b.content}`
        )
        .join("\n\n---\n\n");

      const response = await ai.models.generateContent({
          model: MODEL_TEXT,
          contents: `Assembled Context Stack:\n\n${assembled}\n\nTest Query to Execute Against Stack:\n${testQuery || "Summarize the core operating rules and confirm readiness."}`,
          config: {
            systemInstruction:
              "You are a context engineering compiler. First, compress and normalize the context stack into a crisp XML-delimited system context packet eliminating redundancy while preserving every constraint. Second, audit for conflicts or missing edge-case rules. Third, simulate the exact answer to the Test Query strictly grounded in that compiled context.",
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                compiledPacket: { type: Type.STRING },
                tokenSavingsPct: { type: Type.NUMBER },
                auditFindings: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                testOutput: { type: Type.STRING },
              },
              required: [
                "compiledPacket",
                "tokenSavingsPct",
                "auditFindings",
                "testOutput",
              ],
            },
          },
        });

      res.json({ compiled: JSON.parse((response.text ?? "{}").trim()) });
    } catch (err) {
      sendAiError(res, err);
    }
  });

  // 4. JengaUI — UI/UX Component & Layout Generator
  app.post("/api/ai/jenga-ui", async (req, res) => {
    const input = validateBody(JengaUISchema, req.body, res);
    if (!input) return;

    try {
      const { prompt, styleMode, viewport } = input;
      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
          model: MODEL_TEXT,
          contents: `Design and build a complete, responsive UI component/screen.\nBrief: ${prompt}\nAesthetic Mode: ${styleMode}\nTarget Viewport: ${viewport}`,
          config: {
            systemInstruction:
              "You are a senior UI/UX engineer. Generate (1) a self-contained HTML snippet styled with Tailwind CSS utility classes (compatible with Tailwind Play CDN) for live preview (no <script> tags inside the HTML snippet), (2) clean React TypeScript JSX code for the same UI, and (3) 3 concise UX rationale notes covering hierarchy, spacing, and contrast. Follow Jengo AI style when requested (#0A0A0A black, #FFD100 yellow, #FAF9F5 paper white, 2px solid borders, crisp typography, zero gradients).",
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                componentName: { type: Type.STRING },
                previewHtml: { type: Type.STRING },
                reactTsx: { type: Type.STRING },
                uxNotes: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
              },
              required: ["componentName", "previewHtml", "reactTsx", "uxNotes"],
            },
          },
        });

      res.json({ ui: JSON.parse((response.text ?? "{}").trim()) });
    } catch (err) {
      sendAiError(res, err);
    }
  });

  // 5. BunifuAgent — Creativity & Productivity Execution Agent
  app.post("/api/ai/bunifu-agent", async (req, res) => {
    const input = validateBody(BunifuAgentSchema, req.body, res);
    if (!input) return;

    try {
      const { agentRole, goal, context } = input;
      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
          model: MODEL_TEXT,
          contents: `Agent Mode: ${agentRole}\nObjective: ${goal}\nAdditional Context: ${context || "Creator building and shipping with JengaForge in Nairobi / global market."}`,
          config: {
            systemInstruction:
              "You are BunifuAgent, a direct, practical execution agent for builders and creators. Break the objective into 4 concrete execution steps. For each step, provide an action title, the JengaForge tool or method to use, an estimated duration, and a ready-to-use deliverable draft (copy, outline, schema, or checklist).",
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                planSummary: { type: Type.STRING },
                steps: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      title: { type: Type.STRING },
                      toolRecommended: { type: Type.STRING },
                      duration: { type: Type.STRING },
                      deliverable: { type: Type.STRING },
                    },
                    required: [
                      "title",
                      "toolRecommended",
                      "duration",
                      "deliverable",
                    ],
                  },
                },
              },
              required: ["planSummary", "steps"],
            },
          },
        });

      res.json({ plan: JSON.parse((response.text ?? "{}").trim()) });
    } catch (err) {
      sendAiError(res, err);
    }
  });

  // 6. DataMambo — Social Metrics Diagnosis
  app.post("/api/ai/datamambo", async (req, res) => {
    const input = validateBody(DataMamboSchema, req.body, res);
    if (!input) return;

    try {
      const { channels, focusGoal } = input;
      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
          model: MODEL_TEXT,
          contents: `Creator Channel Metrics:\n${JSON.stringify(channels, null, 2)}\n\nGrowth Objective: ${focusGoal || "Increase qualified clicks and digital product conversions."}`,
          config: {
            systemInstruction:
              "You are DataMambo, a pragmatic creator analytics analyst. Compute clear bottleneck diagnostics from the exact numbers provided—never invent metrics. Return an executive summary, 3 channel-specific findings, and 3 concrete 7-day experiments.",
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                summary: { type: Type.STRING },
                topLever: { type: Type.STRING },
                findings: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                experiments: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
              },
              required: ["summary", "topLever", "findings", "experiments"],
            },
          },
        });

      res.json({ diagnosis: JSON.parse((response.text ?? "{}").trim()) });
    } catch (err) {
      sendAiError(res, err);
    }
  });

  // 7. PostiFlow — Content Distribution Repurposing
  app.post("/api/ai/postiflow", async (req, res) => {
    const input = validateBody(PostiFlowSchema, req.body, res);
    if (!input) return;

    try {
      const { coreNote, ctaLink, tone } = input;
      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
          model: MODEL_TEXT,
          contents: `Core Build Note:\n${coreNote}\n\nTarget Link / CTA: ${ctaLink || "jengaforge.app"}\nVoice: ${tone || "Direct, technical, grounded creator tone—no hype or exclamation spam."}`,
          config: {
            systemInstruction:
              "You are PostiFlow, a multi-channel distribution engine. Repurpose the core note into 4 native formats: an X/Twitter thread starter + 3 concise posts, a LinkedIn builder breakdown, a 45-second short video script, and a tight newsletter dispatch.",
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                xThread: { type: Type.STRING },
                linkedinPost: { type: Type.STRING },
                shortVideoScript: { type: Type.STRING },
                newsletterBlurb: { type: Type.STRING },
              },
              required: [
                "xThread",
                "linkedinPost",
                "shortVideoScript",
                "newsletterBlurb",
              ],
            },
          },
        });

      res.json({ repurposed: JSON.parse((response.text ?? "{}").trim()) });
    } catch (err) {
      sendAiError(res, err);
    }
  });

  // 8. SafariLearn — AI Curriculum Tutor
  app.post("/api/ai/safari-tutor", async (req, res) => {
    const input = validateBody(SafariTutorSchema, req.body, res);
    if (!input) return;

    try {
      const { lessonTitle, level, question } = input;
      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
          model: MODEL_TEXT,
          contents: `Module: ${lessonTitle} (${level})\nLearner Question or Practice Submission:\n${question}`,
          config: {
            systemInstruction:
              "You are a SafariLearn instructor teaching practical AI engineering from beginner to pro. Give clear, direct, hands-on explanations with one concrete example and one quick check-yourself exercise.",
          },
        });

      res.json({ answer: response.text ?? "" });
    } catch (err) {
      sendAiError(res, err);
    }
  });

  // Unknown /api routes return clean 404 JSON
  app.use("/api", (_req, res) => {
    res.status(404).json({ error: "API route not found." });
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(
      express.static(distPath, {
        maxAge: "7d",
        index: false,
      })
    );
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  const server = app.listen(PORT, HOST, () => {
    const address = server.address();
    const port = typeof address === "object" && address ? address.port : PORT;
    console.log(`JengaForge server running at http://${HOST}:${port}`);
  });

  const shutdown = (signal: string) => {
    console.log(`Received ${signal}, shutting down JengaForge server...`);
    server.close(() => {
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 8000);
  };

  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
