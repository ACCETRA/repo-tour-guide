<div align="center">

<img src="assets/logo.svg" width="72" height="72" alt="Repo Tour Guide logo" />

# Repo Tour Guide

**A calm, AI-guided path from "Where do I start?" to a first meaningful contribution.**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)](https://vitejs.dev)
[![Node.js](https://img.shields.io/badge/Node.js-Express%205-339933?logo=node.js&logoColor=white)](https://nodejs.org)
[![OpenAI](https://img.shields.io/badge/OpenAI-Structured%20Outputs-412991?logo=openai&logoColor=white)](https://openai.com)
[![Ollama](https://img.shields.io/badge/Ollama-gpt--oss-000000?logo=ollama&logoColor=white)](https://ollama.com)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](#contributing)

</div>

---

## Table of Contents

- [Overview](#overview)
- [Screenshots](#screenshots)
- [Features](#features)
- [How It Works](#how-it-works)
- [Graphify](#graphify)
- [Dual AI Providers](#dual-ai-providers)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Installation](#installation)
- [Usage](#usage)
- [API Reference](#api-reference)
- [Security & Privacy](#security--privacy)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License](#license)
- [Team](#team)

---

## Overview

Repo Tour Guide turns an unfamiliar repository into a guided onboarding tour instead of a wall of files.

Drop in a project's source folder, choose how it should think (OpenAI's API or a fully local model through Ollama), and it reads the code to produce a structured tour: an entry-point map, an interactive dependency graph, a file-by-file explainer, a few things to watch out for, and one safe, scoped first task to attempt — so a new contributor can get productive in minutes instead of days.

---

## Screenshots

<table>
<tr>
<td width="50%">

**Splash**
<img src="assets/screenshots/splash.png" alt="Splash screen" width="100%" />

</td>
<td width="50%">

**Choose your AI provider**
<img src="assets/screenshots/provider-setup.png" alt="Provider setup screen" width="100%" />

</td>
</tr>
<tr>
<td width="50%">

**Connect an OpenAI API key**
<img src="assets/screenshots/provider-openai.png" alt="OpenAI API key form" width="100%" />

</td>
<td width="50%">

**Graphify — dependency graph**
<img src="assets/screenshots/graphify.png" alt="Graphify dependency graph" width="100%" />

</td>
</tr>
</table>

**Full dashboard**
<img src="assets/screenshots/dashboard.png" alt="Full onboarding dashboard" width="100%" />

---

## Features

<table>
<tr>
<td width="52"><img src="https://api.iconify.design/lucide:folder-input.svg?color=%23315f4e" width="28" height="28" /></td>
<td><strong>Local Repository Import</strong><br/>Drag a source folder in or pick one from disk. Dependencies, build output, and VCS folders (<code>node_modules</code>, <code>dist</code>, <code>.git</code>, <code>coverage</code>, …) are filtered out automatically.</td>
</tr>
<tr>
<td><img src="https://api.iconify.design/lucide:toggle-left.svg?color=%23315f4e" width="28" height="28" /></td>
<td><strong>Choice of AI Provider</strong><br/>Authenticate an OpenAI API key for speed, or run a local <code>gpt-oss</code> model through Ollama so source code never leaves the machine.</td>
</tr>
<tr>
<td><img src="https://api.iconify.design/lucide:brain.svg?color=%23315f4e" width="28" height="28" /></td>
<td><strong>Schema-Constrained AI Analysis</strong><br/>The model's response is validated against a strict JSON schema — overview, entry points, modules, connections, run commands, watch-outs, file guides, and a first task — so the UI never has to guess at the shape of the output.</td>
</tr>
<tr>
<td><img src="https://api.iconify.design/lucide:workflow.svg?color=%23315f4e" width="28" height="28" /></td>
<td><strong>Graphify Dependency Graph</strong><br/>An interactive SVG graph of how files connect. Click a node to see the reasoning behind each connection and jump straight to that file's explanation.</td>
</tr>
<tr>
<td><img src="https://api.iconify.design/lucide:file-text.svg?color=%23315f4e" width="28" height="28" /></td>
<td><strong>Per-File "Why It Matters"</strong><br/>Every file worth knowing gets a role, a plain-language reason it matters, and a suggested next file to read.</td>
</tr>
<tr>
<td><img src="https://api.iconify.design/lucide:target.svg?color=%23315f4e" width="28" height="28" /></td>
<td><strong>Scoped First Task</strong><br/>One beginner-safe task with concrete steps and a checklist of acceptance criteria — not a vague "look around and see what needs doing."</td>
</tr>
<tr>
<td><img src="https://api.iconify.design/lucide:shield-check.svg?color=%23315f4e" width="28" height="28" /></td>
<td><strong>Same-Origin Hardened API</strong><br/>The Express backend only accepts requests whose <code>Origin</code> matches its own <code>Host</code> — no open <code>cors()</code> wildcard.</td>
</tr>
<tr>
<td><img src="https://api.iconify.design/lucide:play.svg?color=%23315f4e" width="28" height="28" /></td>
<td><strong>Sample Tour Included</strong><br/>A built-in demo repository lets you explore the full experience instantly, with no API key or local model required.</td>
</tr>
</table>

---

## How It Works

```mermaid
flowchart TD
    A[Drag & drop or choose a folder] --> B[Client-side filter: text files only, no node_modules / dist / .git]
    B --> C["POST /api/analyze — capped file inventory (≤120 files, 60,000 chars)"]
    C --> D{Active provider}
    D -->|OpenAI| E["/v1/responses with json_schema strict mode"]
    D -->|Ollama, local| F["/api/chat with format: guideSchema"]
    E --> G[Structured guide JSON]
    F --> G
    G --> H[React dashboard: orientation, Graphify graph, file explainer, first task]
```

The backend never streams full files to the model without limits — `buildInventory()` caps the request to at most 120 files and a shared 60,000-character budget, so large repositories degrade gracefully instead of blowing past context limits or timing out.

---

## Graphify

Graphify is the interactive relationship graph inside the dashboard. It's built directly from the `connections` the model returns (`{ from, to, reason }` triples), not a separate static analysis pass:

- Up to 8 of the most relevant files are laid out as nodes around the entry point.
- Edges are drawn only between files that are both currently visible.
- Selecting a node shows the connections it participates in, with the model's plain-language reason for each edge, and lets you jump straight into that file's "why it matters" panel.

---

## Dual AI Providers

<table>
<tr><th>Provider</th><th>Model</th><th>Where code goes</th><th>Setup</th></tr>
<tr>
<td><strong>OpenAI API</strong></td>
<td><code>gpt-5.4-nano</code></td>
<td>Selected files are sent to OpenAI's API for analysis.</td>
<td>Paste an API key; it's verified against <code>/v1/models</code> server-side, held only in memory, and never written to disk.</td>
</tr>
<tr>
<td><strong>Local (Ollama)</strong></td>
<td><code>gpt-oss:20b</code> (14 GB) or <code>gpt-oss:120b</code> (65 GB)</td>
<td>Nothing leaves the machine — inference runs entirely through your local Ollama instance.</td>
<td>Install <a href="https://ollama.com/download">Ollama</a>; the app checks whether the chosen weight is installed and pulls it automatically if not.</td>
</tr>
</table>

You can switch providers at any time from the button in the top nav — it resets the active session and returns you to the setup screen.

---

## Tech Stack

**Frontend**
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)

**Backend**
![Node.js](https://img.shields.io/badge/Node.js-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express%205-000000?logo=express&logoColor=white)

**AI**
![OpenAI](https://img.shields.io/badge/OpenAI-412991?logo=openai&logoColor=white)
![Ollama](https://img.shields.io/badge/Ollama-gpt--oss-000000?logo=ollama&logoColor=white)

**Utilities**
`dotenv`

---

## Project Structure

```text
Hackathon-Build-week/
├── src/
│   ├── main.jsx        # Entire React app: splash, provider setup, dashboard, Graphify
│   └── styles.css       # All styling
├── public/
│   └── repo-tour-guide-logo.svg
├── assets/
│   ├── logo.svg          # README branding
│   └── screenshots/
├── index.html            # Vite entry HTML
├── server.mjs            # Express server: provider setup + /api/analyze
├── vercel.json            # Static frontend + serverless function routing for Vercel
├── .env.example           # Local-model configuration template
├── package.json
└── README.md
```

There's no separate `client/`/`server/` split — the frontend is a single-page React app (`src/main.jsx`) served in production by the same Express process (`server.mjs`) that exposes the `/api/*` routes.

---

## Installation

**1. Clone the repository**
```bash
git clone https://github.com/ACCETRA/Hackathon-Build-week.git
cd Hackathon-Build-week
```

**2. Install dependencies**
```bash
npm install
```

**3. Optional: install Ollama for local mode**
Download and open [Ollama](https://ollama.com/download). When local AI is selected in the app, choose either `gpt-oss:20b` (14 GB, smallest) or `gpt-oss:120b` (65 GB). Repo Tour Guide downloads the selected model automatically if it isn't installed yet.

**4. Optional: customize local model settings**

Copy `.env.example` to `.env` and adjust if needed:
```env
OLLAMA_BASE_URL=http://127.0.0.1:11434
OLLAMA_MODEL=gpt-oss:20b
OLLAMA_TIMEOUT_MS=300000
```

OpenAI API mode always uses `gpt-5.4-nano` and needs no environment variable — do not put an API key in `.env`. Keys entered on the setup screen are authenticated server-side and held only in memory for the life of the process.

**5. Build and run the app**
```bash
npm start
```
This runs `vite build` followed by `node server.mjs`, serving the production build at `http://localhost:8787` (override with the `PORT` env var).

**Development mode** (hot reload, frontend only):
```bash
npm run dev
```

### Deploy to Vercel

```bash
npx vercel --prod
```

`vercel.json` builds the Vite frontend as a static site and `server.mjs` as a Node serverless function, routing `/api/*` to it. On Vercel, `/api/analyze` runs statelessly per invocation, so the client resends the active provider's config (API key or local model) with each analyze request instead of relying on server memory.

Local `gpt-oss` models are only available when the app is running on your own computer — a hosted deployment has no way to reach an Ollama instance on your machine, and the setup screen disables that option automatically (`GET /api/providers/status` reports `hosted: true`).

---

## Usage

1. Start the application and wait for the splash screen.
2. Choose **OpenAI API** or **Local OpenAI**.
3. For API mode, paste and authenticate an API key. For local mode, pick a 20B or 120B weight and let the app install it through Ollama.
4. Drop in a repository's source folder (or click **View sample** to explore the built-in demo repo first).
5. Click **Create a guide** to generate a live, source-aware tour — or explore the sample tour with no setup at all.
6. Explore the Graphify graph, click through "Files worth knowing," and read the "why this matters" panel for each file.
7. Open the **First task** section and work through the checklist.

---

## API Reference

All routes are same-origin only (see [Security & Privacy](#security--privacy)).

| Method | Route | Purpose |
|---|---|---|
| `GET` | `/api/providers/status` | Current active provider plus Ollama availability/installed models. |
| `POST` | `/api/providers/openai` | Authenticate an OpenAI API key (`{ apiKey }`); verified against `/v1/models`. |
| `POST` | `/api/providers/ollama` | Select and, if needed, pull a local model (`{ model: "gpt-oss:20b" \| "gpt-oss:120b" }`). |
| `POST` | `/api/providers/reset` | Clear the active provider and any in-memory API key. |
| `POST` | `/api/analyze` | Generate a guide (`{ repoName, files: [{ path, content }], provider? }`) → structured guide JSON. `provider` is only needed on stateless (Vercel) deployments; the local server falls back to its in-memory active provider. |

---

## Security & Privacy

- **No open CORS.** The server checks that a request's `Origin` matches its own `Host` instead of allowing arbitrary cross-origin calls.
- **Keys never touch disk.** An OpenAI API key entered in the UI is never logged or written to the repository. On the local server it's held in process memory; on a stateless Vercel deployment it's kept only in the browser session and resent per-request to `/api/analyze`, since serverless functions don't persist memory between invocations.
- **Local mode keeps code local.** When Ollama is the active provider, file contents are sent only to `127.0.0.1` (or whatever `OLLAMA_BASE_URL` points to) — never to a third party.
- **Bounded input.** File uploads are capped client-side (120 files) and again server-side (120 files, 60,000 shared characters) before being sent to any model.

---

## Roadmap

- [ ] GitHub integration (import by URL instead of local folder)
- [ ] GitLab support
- [ ] Bitbucket support
- [ ] Persisted guides (currently in-memory / per-session only)
- [ ] Automatic README generation
- [ ] Pull request assistant
- [ ] Architecture timeline
- [ ] Team collaboration
- [ ] Exportable diagrams
- [ ] Multi-language repository support

---

## Contributing

Contributions are welcome.

```bash
git checkout -b feature/my-feature
git commit -m "Add feature"
git push origin feature/my-feature
```

Then open a Pull Request.

---

## License

Licensed under the [MIT License](LICENSE).

---

## Team

Built during a hackathon to improve developer onboarding through AI-powered repository analysis and interactive architecture visualization.

---

<div align="center">

If this project helped you, consider giving it a star.

[![GitHub stars](https://img.shields.io/github/stars/ACCETRA/Hackathon-Build-week?style=social)](https://github.com/ACCETRA/Hackathon-Build-week/stargazers)
</div>
