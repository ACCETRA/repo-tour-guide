<div align="center">

<img src="https://api.iconify.design/lucide:compass.svg?color=%236366f1" width="56" height="56" alt="Tour Guide logo" />

# Tour Guide

**AI-powered repository onboarding and architecture visualization for developers.**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)](https://vitejs.dev)
[![Node.js](https://img.shields.io/badge/Node.js-Express-339933?logo=node.js&logoColor=white)](https://nodejs.org)
[![OpenAI](https://img.shields.io/badge/OpenAI-GPT-412991?logo=openai&logoColor=white)](https://openai.com)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](#contributing)

</div>

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Screenshots](#screenshots)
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

## Screenshots

> Replace these placeholders with real screenshots.

| Dashboard | Graphify | Analysis |
|---|---|---|
| `screenshots/dashboard.png` | `screenshots/graphify.png` | `screenshots/analysis.png` |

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

**Utilities**
`dotenv` · `cors`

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
git clone https://github.com/yourusername/tour-guide.git
```

**2. Navigate into the project**
```bash
cd tour-guide
```

**3. Install dependencies**
```bash
npm install
```

**4. Create an environment file**
```env
OPENAI_API_KEY=your_api_key
```

**5. Run the backend**
```bash
npm run server
```

**6. Run the frontend**
```bash
npm run dev
```

---

## Usage

1. Start the application.
2. Upload a repository.
3. Wait for analysis.
4. Explore the Graphify visualization.
5. Review AI-generated insights.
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

[![GitHub stars](https://img.shields.io/github/stars/yourusername/tour-guide?style=social)](https://github.com/yourusername/tour-guide/stargazers)

</div>
