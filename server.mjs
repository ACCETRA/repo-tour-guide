import "dotenv/config";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();
const port = process.env.PORT || 8787;
const ollamaBaseUrl = (process.env.OLLAMA_BASE_URL || "http://127.0.0.1:11434").replace(/\/$/, "");
const ollamaModelChoices = [
  { id: "gpt-oss:20b", label: "20B", size: "14 GB", memory: "16 GB memory" },
  { id: "gpt-oss:120b", label: "120B", size: "65 GB", memory: "80 GB GPU memory" }
];
const configuredOllamaModel = process.env.OLLAMA_MODEL || "gpt-oss:20b";
const defaultOllamaModel = ollamaModelChoices.some((model) => model.id === configuredOllamaModel) ? configuredOllamaModel : "gpt-oss:20b";
const ollamaTimeoutMs = Number(process.env.OLLAMA_TIMEOUT_MS) || 300000;
const openAiModel = "gpt-5.4-nano";
const isHosted = Boolean(process.env.VERCEL);
const projectDirectory = path.dirname(fileURLToPath(import.meta.url));
const buildDirectory = path.join(projectDirectory, "dist");
let activeProvider = null;
let openAiApiKey = null;
let selectedOllamaModel = defaultOllamaModel;

app.use((request, response, next) => {
  const origin = request.get("origin");
  if (!origin) return next();
  try {
    if (new URL(origin).host === request.get("host")) return next();
  } catch {
    // Reject malformed origins below.
  }
  return response.status(403).json({ error: "Cross-origin requests are not allowed." });
});
app.use(express.json({ limit: "2mb" }));

const guideSchema = {
  type: "object",
  additionalProperties: false,
  required: ["overview", "entryPoints", "modules", "connections", "runCommands", "watchOuts", "fileGuides", "firstTask"],
  properties: {
    overview: { type: "string" },
    entryPoints: { type: "array", items: { type: "string" } },
    modules: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["name", "purpose", "files"],
        properties: {
          name: { type: "string" },
          purpose: { type: "string" },
          files: { type: "array", items: { type: "string" } }
        }
      }
    },
    connections: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["from", "to", "reason"],
        properties: {
          from: { type: "string" },
          to: { type: "string" },
          reason: { type: "string" }
        }
      }
    },
    runCommands: { type: "array", items: { type: "string" } },
    watchOuts: { type: "array", items: { type: "string" } },
    fileGuides: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["path", "role", "whyItMatters", "next"],
        properties: {
          path: { type: "string" },
          role: { type: "string" },
          whyItMatters: { type: "string" },
          next: { type: "string" }
        }
      }
    },
    firstTask: {
      type: "object",
      additionalProperties: false,
      required: ["title", "why", "steps", "acceptanceCriteria"],
      properties: {
        title: { type: "string" },
        why: { type: "string" },
        steps: { type: "array", items: { type: "string" } },
        acceptanceCriteria: { type: "array", items: { type: "string" } }
      }
    }
  }
};

const systemPrompt = "You are Repo Tour Guide. Convert source-code context into a precise, welcoming onboarding path. Never invent files or commands. Explain relationships concretely, identify only a safe first task, and write for a capable developer joining an unfamiliar project.";

async function jsonFrom(response) {
  const text = await response.text();
  try {
    return text ? JSON.parse(text) : {};
  } catch {
    return {};
  }
}

function buildInventory(files) {
  let remainingCharacters = 60000;
  return files.slice(0, 120).map((file) => {
    const path = String(file.path).slice(0, 240);
    const content = String(file.content || "").slice(0, Math.min(3500, remainingCharacters));
    remainingCharacters -= content.length;
    return { path, content };
  });
}

async function getOllamaStatus(modelId = selectedOllamaModel) {
  try {
    const [versionResponse, tagsResponse] = await Promise.all([
      fetch(`${ollamaBaseUrl}/api/version`, { signal: AbortSignal.timeout(3000) }),
      fetch(`${ollamaBaseUrl}/api/tags`, { signal: AbortSignal.timeout(3000) })
    ]);
    if (!versionResponse.ok || !tagsResponse.ok) throw new Error("Ollama is unavailable.");
    const version = await jsonFrom(versionResponse);
    const tags = await jsonFrom(tagsResponse);
    const models = Array.isArray(tags.models) ? tags.models : [];
    const installedNames = new Set(models.flatMap((model) => [model.name, model.model]).filter(Boolean));
    return {
      available: true,
      version: version.version || null,
      modelInstalled: installedNames.has(modelId),
      models: ollamaModelChoices.map((model) => ({ ...model, installed: installedNames.has(model.id) }))
    };
  } catch {
    return { available: false, version: null, modelInstalled: false, models: ollamaModelChoices.map((model) => ({ ...model, installed: false })) };
  }
}

app.get("/api/providers/status", async (_request, response) => {
  const ollama = isHosted
    ? { available: false, version: null, modelInstalled: false, models: ollamaModelChoices.map((model) => ({ ...model, installed: false })) }
    : await getOllamaStatus();
  return response.json({
    hosted: isHosted,
    activeProvider,
    activeModel: activeProvider === "openai" ? openAiModel : activeProvider === "ollama" ? selectedOllamaModel : null,
    openai: { authenticated: Boolean(openAiApiKey), model: openAiModel },
    ollama: { ...ollama, model: selectedOllamaModel }
  });
});

app.post("/api/providers/openai", async (request, response) => {
  const apiKey = String(request.body?.apiKey || "").trim();
  if (apiKey.length < 20) {
    return response.status(400).json({ error: "Enter a valid OpenAI API key." });
  }

  try {
    const authResponse = await fetch("https://api.openai.com/v1/models", {
      headers: { Authorization: `Bearer ${apiKey}` },
      signal: AbortSignal.timeout(20000)
    });
    const result = await jsonFrom(authResponse);
    if (!authResponse.ok) {
      return response.status(authResponse.status).json({ error: result.error?.message || "OpenAI could not authenticate this API key." });
    }

    openAiApiKey = apiKey;
    activeProvider = "openai";
    return response.json({ provider: activeProvider, model: openAiModel });
  } catch (error) {
    return response.status(502).json({ error: error instanceof Error ? error.message : "Unable to contact OpenAI." });
  }
});

app.post("/api/providers/ollama", async (request, response) => {
  if (isHosted) {
    return response.status(409).json({ error: "Local Ollama mode is available only when Repo Tour Guide is running on your computer." });
  }

  const requestedModel = String(request.body?.model || defaultOllamaModel);
  if (!ollamaModelChoices.some((model) => model.id === requestedModel)) {
    return response.status(400).json({ error: "Choose one of the supported local OpenAI model sizes." });
  }

  const status = await getOllamaStatus(requestedModel);
  if (!status.available) {
    return response.status(503).json({
      error: "Ollama is not running. Install and open Ollama, then choose local AI again.",
      installUrl: "https://ollama.com/download"
    });
  }

  try {
    let installed = status.modelInstalled;
    if (!installed) {
      const pullResponse = await fetch(`${ollamaBaseUrl}/api/pull`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(1800000),
        body: JSON.stringify({ model: requestedModel, stream: false })
      });
      const result = await jsonFrom(pullResponse);
      if (!pullResponse.ok) {
        return response.status(pullResponse.status).json({ error: result.error || `Unable to install ${requestedModel}.` });
      }
      installed = true;
    }

    openAiApiKey = null;
    selectedOllamaModel = requestedModel;
    activeProvider = "ollama";
    return response.json({ provider: activeProvider, model: selectedOllamaModel, installed });
  } catch (error) {
    const timedOut = error?.name === "TimeoutError";
    return response.status(timedOut ? 504 : 500).json({
      error: timedOut ? `Installing ${requestedModel} took too long. Try again after Ollama finishes downloading it.` : error instanceof Error ? error.message : "Unable to configure Ollama."
    });
  }
});

app.post("/api/providers/reset", (_request, response) => {
  activeProvider = null;
  openAiApiKey = null;
  return response.status(204).end();
});

app.post("/api/analyze", async (request, response) => {
  const { repoName, files, provider: providerConfiguration } = request.body;
  if (!repoName || !Array.isArray(files) || files.length === 0) {
    return response.status(400).json({ error: "A repository name and at least one file are required." });
  }

  const analysisProvider = providerConfiguration?.provider || activeProvider;
  const analysisApiKey = providerConfiguration?.apiKey || openAiApiKey;
  const requestedLocalModel = providerConfiguration?.model || selectedOllamaModel;
  const analysisLocalModel = ollamaModelChoices.some((model) => model.id === requestedLocalModel) ? requestedLocalModel : defaultOllamaModel;

  if (!analysisProvider) {
    return response.status(409).json({ error: "Choose OpenAI API or local AI before creating a guide." });
  }
  if (analysisProvider === "openai" && String(analysisApiKey || "").length < 20) {
    return response.status(401).json({ error: "Authenticate your OpenAI API key again before creating a guide." });
  }
  if (analysisProvider === "ollama" && isHosted) {
    return response.status(409).json({ error: "Local Ollama analysis is available only in the locally running app." });
  }

  const inventory = buildInventory(files);

  try {
    const apiResponse = analysisProvider === "openai"
      ? await fetch("https://api.openai.com/v1/responses", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${analysisApiKey}`
          },
          signal: AbortSignal.timeout(120000),
          body: JSON.stringify({
            model: openAiModel,
            input: [
              { role: "system", content: systemPrompt },
              { role: "user", content: `Analyze the repository ${repoName}. Here is a capped source inventory:\n${JSON.stringify(inventory)}` }
            ],
            reasoning: { effort: "low" },
            text: {
              format: { type: "json_schema", name: "repo_tour", strict: true, schema: guideSchema }
            }
          })
        })
      : await fetch(`${ollamaBaseUrl}/api/chat`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: AbortSignal.timeout(ollamaTimeoutMs),
          body: JSON.stringify({
            model: analysisLocalModel,
            stream: false,
            think: analysisLocalModel.startsWith("gpt-oss") ? "low" : false,
            format: guideSchema,
            options: { temperature: 0 },
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: `Analyze the repository ${repoName}. Return only JSON matching this schema: ${JSON.stringify(guideSchema)}. Here is a capped source inventory:\n${JSON.stringify(inventory)}` }
            ]
          })
        });

    const result = await jsonFrom(apiResponse);
    if (!apiResponse.ok) {
      const providerError = analysisProvider === "openai" ? result.error?.message : result.error;
      return response.status(apiResponse.status).json({ error: providerError || `${analysisProvider === "openai" ? "OpenAI" : "Local Ollama"} analysis failed.` });
    }

    const output = analysisProvider === "openai"
      ? result.output_text || result.output?.flatMap((item) => item.content || []).find((item) => item.type === "output_text")?.text
      : result.message?.content;
    if (!output) {
      return response.status(502).json({ error: "The analysis completed without structured output. Please try again." });
    }

    return response.json(JSON.parse(output));
  } catch (error) {
    if (error instanceof SyntaxError) {
      return response.status(502).json({ error: "Ollama returned invalid structured output. Please try again." });
    }
    if (error?.name === "TimeoutError") {
      const seconds = analysisProvider === "openai" ? 120 : Math.round(ollamaTimeoutMs / 1000);
      return response.status(504).json({ error: `${analysisProvider === "openai" ? "OpenAI" : "Ollama"} did not finish within ${seconds} seconds.` });
    }
    const connectionFailed = error?.cause?.code === "ECONNREFUSED" || error?.cause?.code === "ECONNRESET";
    return response.status(500).json({
      error: connectionFailed
        ? `${analysisProvider === "openai" ? "OpenAI" : `Ollama at ${ollamaBaseUrl}`} is not reachable. Check the connection and try again.`
        : error instanceof Error ? error.message : `Unable to generate the repo tour with ${analysisProvider === "openai" ? "OpenAI" : "Ollama"}.`
    });
  }
});

app.use(express.static(buildDirectory));
app.use((request, response, next) => {
  if (request.method !== "GET" || request.path.startsWith("/api/")) return next();
  return response.sendFile(path.join(buildDirectory, "index.html"));
});

export default app;

if (!isHosted) {
  app.listen(port, () => console.log(`Repo Tour Guide is running at http://localhost:${port}`));
}
