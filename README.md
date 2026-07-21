<div align="center">

<img src="assets/logo.svg" width="72" height="72" alt="Tour Guide logo" />

# Tour Guide

**AI-powered repository onboarding and architecture visualization for developers.**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)](https://vitejs.dev)
[![Node.js](https://img.shields.io/badge/Node.js-Express-339933?logo=node.js&logoColor=white)](https://nodejs.org)
[![OpenAI](https://img.shields.io/badge/OpenAI-GPT-412991?logo=openai&logoColor=white)](https://openai.com)
[![Ollama](https://img.shields.io/badge/Ollama-Local%20AI-000000?logo=ollama&logoColor=white)](https://ollama.com)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](#contributing)

</div>

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Architecture](#architecture)
- [Graphify](#graphify)
- [Dashboard](#dashboard)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Installation](#installation)
- [Usage](#usage)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License](#license)
- [Team](#team)

---

## Overview

Tour Guide is an AI-powered developer onboarding platform that transforms unfamiliar repositories into interactive, easy-to-understand experiences.

Instead of manually clicking through hundreds of files, Tour Guide analyzes your project and generates architecture visualizations, AI-written documentation, repository insights, and a suggested first contribution — so new contributors can get productive in minutes, not days.

---

## Features

<table>
<tr>
<td width="52"><img src="https://api.iconify.design/lucide:upload.svg?color=%236366f1" width="28" height="28" /></td>
<td><strong>Repository Upload</strong><br/>Upload any repository and start analysis instantly.</td>
</tr>
<tr>
<td><img src="https://api.iconify.design/lucide:brain.svg?color=%236366f1" width="28" height="28" /></td>
<td><strong>AI Repository Analysis</strong><br/>Get an AI-generated summary of purpose, structure, and conventions.</td>
</tr>
<tr>
<td><img src="https://api.iconify.design/lucide:workflow.svg?color=%236366f1" width="28" height="28" /></td>
<td><strong>Graphify Architecture Visualization</strong><br/>Explore an interactive graph of how your codebase fits together.</td>
</tr>
<tr>
<td><img src="https://api.iconify.design/lucide:bar-chart-3.svg?color=%236366f1" width="28" height="28" /></td>
<td><strong>Project Metrics</strong><br/>See file counts, languages, frameworks, and entry points at a glance.</td>
</tr>
<tr>
<td><img src="https://api.iconify.design/lucide:file-text.svg?color=%236366f1" width="28" height="28" /></td>
<td><strong>AI Documentation</strong><br/>Auto-generated docs covering architecture and design decisions.</td>
</tr>
<tr>
<td><img src="https://api.iconify.design/lucide:target.svg?color=%236366f1" width="28" height="28" /></td>
<td><strong>First Contribution Suggestions</strong><br/>A beginner-friendly task, picked and scoped by AI.</td>
</tr>
<tr>
<td><img src="https://api.iconify.design/lucide:zap.svg?color=%236366f1" width="28" height="28" /></td>
<td><strong>Fast Repository Parsing</strong><br/>Efficient parsing built to handle large codebases.</td>
</tr>
<tr>
<td><img src="https://api.iconify.design/lucide:folder-search.svg?color=%236366f1" width="28" height="28" /></td>
<td><strong>Repository Explorer</strong><br/>Browse the full file tree without leaving the dashboard.</td>
</tr>
</table>

---

## Architecture

```mermaid
flowchart TD
    A[Repository Upload] --> B[Repository Parser]
    B --> C[File Structure]
    B --> D[Dependency Scanner]
    C --> E[Graphify Engine]
    D --> E
    E --> F[Architecture Graph]
    E --> G[AI Analysis Engine]
    F --> H[React Dashboard]
    G --> H
```

---

## Graphify

Graphify is Tour Guide's visualization engine. It transforms a repository into an interactive architecture graph by:

- Detecting project entry points
- Mapping folders and files
- Identifying dependency relationships
- Highlighting important configuration files
- Discovering application architecture
- Connecting modules through import analysis

Instead of reading hundreds of files manually, developers can visually understand the project structure in seconds.

---

## Dashboard

The interface is organized into multiple panels.

### <img src="https://api.iconify.design/lucide:folder-tree.svg?color=%236366f1" width="20" height="20" valign="middle" /> Repository Explorer
Browse project folders and files through an intuitive tree view.

### <img src="https://api.iconify.design/lucide:workflow.svg?color=%236366f1" width="20" height="20" valign="middle" /> Graphify
Interactive architecture graph showing repository relationships.

### <img src="https://api.iconify.design/lucide:sparkles.svg?color=%236366f1" width="20" height="20" valign="middle" /> AI Analysis
- Repository summary
- Project purpose
- Architecture explanation
- Technology detection
- Development recommendations

### <img src="https://api.iconify.design/lucide:bar-chart-3.svg?color=%236366f1" width="20" height="20" valign="middle" /> Project Metrics
- Total files
- Total folders
- Languages
- Frameworks
- Entry points
- Configuration files

### <img src="https://api.iconify.design/lucide:target.svg?color=%236366f1" width="20" height="20" valign="middle" /> First Contribution
AI-generated beginner task containing:
- Files to edit
- Acceptance criteria
- Estimated difficulty
- Suggested implementation

---

## Tech Stack

**Frontend**
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)

**Backend**
![Node.js](https://img.shields.io/badge/Node.js-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?logo=express&logoColor=white)

**AI**
![OpenAI](https://img.shields.io/badge/OpenAI-412991?logo=openai&logoColor=white)
![Ollama](https://img.shields.io/badge/Ollama-gpt--oss-000000?logo=ollama&logoColor=white)

**Utilities**
`dotenv`

---

## Project Structure

```text
TourGuide/
├── client/
│   ├── src/
│   ├── components/
│   ├── pages/
│   └── assets/
│
├── server/
│   ├── parser/
│   ├── graphify/
│   ├── routes/
│   └── services/
│
├── public/
│
├── package.json
└── README.md
```

---

## Installation

**1. Clone the repository**
```bash
git clone https://github.com/ACCETRA/Hackathon-Build-week.git
```

**2. Navigate into the project**
```bash
cd tour-guide
```

**3. Install dependencies**
```bash
npm install
```

**4. Optional: install Ollama for local mode**
Download and open [Ollama](https://ollama.com/download). When local AI is selected, choose either `gpt-oss:20b` (14 GB, smallest) or `gpt-oss:120b` (65 GB). Repo Tour Guide downloads the selected model automatically if needed.

**5. Optional: customize local model settings**
```env
OLLAMA_BASE_URL=http://127.0.0.1:11434
OLLAMA_MODEL=gpt-oss:20b
OLLAMA_TIMEOUT_MS=300000
```

OpenAI API mode always uses `gpt-5.4-nano`. Do not put an API key in this file; keys entered in the setup screen are authenticated server-side and held only in memory.

**6. Build and run the app**
```bash
npm start
```

---

## Usage

1. Start the application and wait for the splash screen.
2. Choose **OpenAI API** or **Local OpenAI**.
3. For API mode, enter and authenticate an API key. For local mode, choose a 20B or 120B weight and let the app install it through Ollama.
4. Upload a repository and create its guide.
5. Explore the Graphify visualization and AI-generated insights.
6. Begin with the recommended first contribution.

---

## Roadmap

- [ ] GitHub integration
- [ ] GitLab support
- [ ] Bitbucket support
- [ ] Interactive dependency graphs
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
