import "dotenv/config";
import cors from "cors";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();
const port = process.env.PORT || 8787;
const projectDirectory = path.dirname(fileURLToPath(import.meta.url));
const buildDirectory = path.join(projectDirectory, "dist");

app.use(cors());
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

app.post("/api/analyze", async (request, response) => {
  if (!process.env.OPENAI_API_KEY) {
    return response.status(503).json({ error: "Add OPENAI_API_KEY to enable live analysis." });
  }

  const { repoName, files } = request.body;
  if (!repoName || !Array.isArray(files) || files.length === 0) {
    return response.status(400).json({ error: "A repository name and at least one file are required." });
  }

  const inventory = files.slice(0, 120).map((file) => ({
    path: String(file.path).slice(0, 240),
    content: String(file.content || "").slice(0, 5000)
  }));

  try {
    const apiResponse = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || "gpt-5.6",
      input: [
        {
          role: "system",
          content: "You are Repo Tour Guide. Convert source-code context into a precise, welcoming onboarding path. Never invent files or commands. Explain relationships concretely, identify only a safe first task, and write for a capable developer joining an unfamiliar project."
        },
        {
          role: "user",
          content: `Analyze the repository ${repoName}. Here is a capped source inventory:\n${JSON.stringify(inventory)}`
        }
      ],
      text: {
        format: {
          type: "json_schema",
          name: "repo_tour",
          strict: true,
          schema: guideSchema
        }
      }
    })
  });

    const result = await apiResponse.json();
    if (!apiResponse.ok) {
      return response.status(apiResponse.status).json({ error: result.error?.message || "OpenAI analysis failed." });
    }

    if (!result.output_text) {
      return response.status(502).json({ error: "The analysis completed without structured output. Please try again." });
    }

    return response.json(JSON.parse(result.output_text));
  } catch (error) {
    return response.status(500).json({ error: error instanceof Error ? error.message : "Unable to generate the repo tour." });
  }
});

app.use(express.static(buildDirectory));
app.use((request, response, next) => {
  if (request.method !== "GET" || request.path.startsWith("/api/")) return next();
  return response.sendFile(path.join(buildDirectory, "index.html"));
});

app.listen(port, () => console.log(`Repo Tour Guide is running at http://localhost:${port}`));
