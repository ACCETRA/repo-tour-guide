import React, { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";

const demoFiles = [
  { path: "src/main.tsx", type: "Entry point", content: "import { createRoot } from 'react-dom/client';\nimport App from './App';", note: "Bootstraps React and mounts the application." },
  { path: "src/App.tsx", type: "Application shell", content: "export default function App() { return <RouterProvider router={router} />; }", note: "Owns the application layout, routes, and shared page state." },
  { path: "src/features/checkout/CheckoutPage.tsx", type: "Feature", content: "export function CheckoutPage() { return <OrderSummary />; }", note: "Coordinates the customer checkout experience." },
  { path: "src/features/checkout/checkoutApi.ts", type: "Data layer", content: "export async function createOrder(payload) { return api.post('/orders', payload); }", note: "Handles checkout requests and response mapping." },
  { path: "src/components/OrderSummary.tsx", type: "UI component", content: "export function OrderSummary({ items }) { return <section />; }", note: "Renders cart totals and line items." },
  { path: "src/lib/formatCurrency.ts", type: "Utility", content: "export const formatCurrency = (amount) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);", note: "Keeps monetary display formatting consistent." }
];

const demoGuide = {
  overview: "A focused commerce dashboard built with React. The app starts in main.tsx, hands control to App.tsx, and groups checkout code by feature so the customer flow stays easy to evolve.",
  entryPoints: ["src/main.tsx", "src/App.tsx"],
  modules: [
    { name: "Application shell", purpose: "Starts the app and connects global layout.", files: ["src/main.tsx", "src/App.tsx"] },
    { name: "Checkout feature", purpose: "Owns the purchase journey and API calls.", files: ["src/features/checkout/CheckoutPage.tsx", "src/features/checkout/checkoutApi.ts"] },
    { name: "Shared UI", purpose: "Provides reusable visual building blocks.", files: ["src/components/OrderSummary.tsx", "src/lib/formatCurrency.ts"] }
  ],
  connections: [
    { from: "src/main.tsx", to: "src/App.tsx", reason: "mounts the application shell" },
    { from: "src/App.tsx", to: "src/features/checkout/CheckoutPage.tsx", reason: "routes into the checkout feature" },
    { from: "src/features/checkout/CheckoutPage.tsx", to: "src/components/OrderSummary.tsx", reason: "renders the customer order view" }
  ],
  runCommands: ["npm install", "npm run dev"],
  watchOuts: ["Keep payment state out of presentational components.", "Use formatCurrency for all monetary display values."],
  fileGuides: [
    { path: "src/main.tsx", role: "Entry point", whyItMatters: "This is the first project code the browser runs. It reveals the framework and the root component.", next: "Follow the App import to see the top-level layout." },
    { path: "src/App.tsx", role: "Application shell", whyItMatters: "It defines the route and layout boundaries that every feature uses.", next: "Trace the checkout route into CheckoutPage.tsx." },
    { path: "src/features/checkout/CheckoutPage.tsx", role: "Checkout feature", whyItMatters: "This is the safest place to understand the purchase flow without changing global infrastructure.", next: "Open OrderSummary.tsx to see the rendered order state." },
    { path: "src/features/checkout/checkoutApi.ts", role: "Data layer", whyItMatters: "This file keeps request details separate from the page UI.", next: "Read it before changing any checkout data." },
    { path: "src/components/OrderSummary.tsx", role: "Reusable UI", whyItMatters: "It is a focused display component and an ideal place for a first visual contribution.", next: "Look for the branch that handles an empty item list." },
    { path: "src/lib/formatCurrency.ts", role: "Shared utility", whyItMatters: "It gives every order amount the same formatting behavior.", next: "Reuse it instead of formatting money inside components." }
  ],
  firstTask: {
    title: "Add a friendly empty-cart state",
    why: "It is a contained UI improvement that lets a new contributor understand the checkout feature without touching payments or API contracts.",
    steps: ["Open OrderSummary.tsx and locate the cart-items render branch.", "Render a clear empty state when no items are present.", "Check the checkout screen with an empty cart and with a populated cart."],
    acceptanceCriteria: ["An empty cart has a helpful message and a clear next action.", "Existing populated-cart totals still render correctly.", "No payment or API behavior changes."]
  }
};

const ignoredPaths = /(^|\/)(node_modules|\.git|dist|build|coverage|\.next)(\/|$)/;
const textExtensions = /\.(js|jsx|ts|tsx|mjs|cjs|json|md|mdx|css|scss|html|vue|svelte|py|rb|go|rs|java|kt|php|cs|swift|sql|yml|yaml|toml|sh|env|txt)$/i;

function fileType(path) {
  if (/main|index|app\./i.test(path)) return "Entry point";
  if (/api|service|client|repository/i.test(path)) return "Data layer";
  if (/component|\.tsx$|\.jsx$|\.vue$|\.svelte$/i.test(path)) return "UI component";
  if (/test|spec/i.test(path)) return "Test";
  if (/config|package\.json|vite\.config/i.test(path)) return "Configuration";
  return "Source file";
}

function hydrateFiles(selected) {
  return Promise.all(selected.map(async (file) => ({
    path: file.webkitRelativePath || file.name,
    type: fileType(file.name),
    note: "Ready for an AI explanation.",
    content: await file.text()
  })));
}

function Icon({ children }) {
  return <span className="icon" aria-hidden="true">{children}</span>;
}

function SplashScreen() {
  return <div className="splash-screen" role="status" aria-label="Repo Tour Guide is loading">
    <div className="splash-orbit" aria-hidden="true"><span></span><span></span><span></span></div>
    <div className="splash-brand"><img src="/repo-tour-guide-logo.svg" alt="" /><p>REPO TOUR</p><h1>guide</h1><span>Find your way through unfamiliar code.</span></div>
    <p className="splash-powered">Powered by <strong>OpenAI</strong></p>
  </div>;
}

function ProviderSetup({ onReady }) {
  const [choice, setChoice] = useState(null);
  const [apiKey, setApiKey] = useState("");
  const [localModel, setLocalModel] = useState("gpt-oss:20b");
  const [status, setStatus] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/providers/status")
      .then((response) => response.json())
      .then((providerStatus) => {
        setStatus(providerStatus);
        setLocalModel(providerStatus.ollama?.model || "gpt-oss:20b");
      })
      .catch(() => setStatus(null));
  }, []);

  async function readResult(response) {
    try {
      return await response.json();
    } catch {
      return {};
    }
  }

  async function connectOpenAI(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/providers/openai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiKey })
      });
      const result = await readResult(response);
      if (!response.ok) throw new Error(result.error || "OpenAI authentication failed.");
      onReady({ ...result, apiKey });
      setApiKey("");
    } catch (connectionError) {
      setError(connectionError.message || "Unable to authenticate with OpenAI.");
    } finally {
      setBusy(false);
    }
  }

  async function connectLocal() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/providers/ollama", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: localModel })
      });
      const result = await readResult(response);
      if (!response.ok) {
        const setupError = new Error(result.error || "Local AI setup failed.");
        setupError.installUrl = result.installUrl;
        throw setupError;
      }
      onReady(result);
    } catch (connectionError) {
      setError(connectionError.message || "Unable to configure local AI.");
    } finally {
      setBusy(false);
    }
  }

  const localReady = status?.ollama?.available;
  const hosted = Boolean(status?.hosted);
  const localModels = status?.ollama?.models || [
    { id: "gpt-oss:20b", label: "20B", size: "14 GB", memory: "16 GB memory", installed: false },
    { id: "gpt-oss:120b", label: "120B", size: "65 GB", memory: "80 GB GPU memory", installed: false }
  ];
  const selectedModel = localModels.find((model) => model.id === localModel) || localModels[0];
  const modelReady = Boolean(selectedModel?.installed);

  return <main className="provider-page">
    <nav className="setup-nav"><a className="brand" href="#setup"><img className="brand-logo" src="/repo-tour-guide-logo.svg" alt="Repo Tour Guide" />repo tour <em>guide</em></a><span>AI SETUP</span></nav>
    <section className="provider-intro" id="setup">
      <p className="eyebrow"><span></span> One quick choice before your tour</p>
      <h1>How should your guide think?</h1>
      <p>Choose cloud speed with your OpenAI API key, or keep every line of code on this computer with an OpenAI open-weight model.</p>
    </section>
    <section className="provider-grid" aria-label="Choose an AI provider">
      <button className={`provider-card ${choice === "openai" ? "selected" : ""}`} onClick={() => { setChoice("openai"); setError(""); }}>
        <span className="provider-icon cloud">O</span><span className="provider-copy"><small>CLOUD</small><strong>Use OpenAI API</strong><em>Fast, cost-effective guides using GPT-5.4 nano.</em></span><span className="provider-arrow">→</span>
      </button>
      <button className={`provider-card ${choice === "ollama" ? "selected" : ""}`} onClick={() => { setChoice("ollama"); setError(""); }}>
        <span className="provider-icon local">⌂</span><span className="provider-copy"><small>ON THIS DEVICE</small><strong>Use local OpenAI</strong><em>Choose a 20B or 120B gpt-oss model through Ollama.</em></span><span className="provider-arrow">→</span>
      </button>
    </section>

    {choice === "openai" && <form className="provider-config" onSubmit={connectOpenAI}>
      <div><p className="kicker">OPENAI API</p><h2>Connect your key</h2><p>Your key is authenticated on the server, held only in memory, and never saved to the repository.</p></div>
      <label><span>API key</span><input type="password" value={apiKey} onChange={(event) => setApiKey(event.target.value)} placeholder="sk-…" autoComplete="off" spellCheck="false" required /></label>
      <div className="config-actions"><button type="button" className="config-back" onClick={() => { setChoice(null); setError(""); }}>Back</button><button className="config-primary" disabled={busy || apiKey.length < 20}>{busy ? "Authenticating…" : "Authenticate & continue"}</button></div>
    </form>}

    {choice === "ollama" && <div className="provider-config local-config">
      <div><p className="kicker">LOCAL OPENAI</p><h2>{hosted ? "Run locally for Ollama" : "Choose a model weight"}</h2><p>{hosted ? "A hosted Vercel app cannot connect to Ollama on your computer. Clone and run Repo Tour Guide locally to use this private mode." : "Start with the smaller model for faster setup. Choose 120B only on a high-memory workstation."}</p></div>
      <div className="local-status"><span className={localReady ? "ready" : "offline"}></span><div><strong>{localReady ? `Ollama ${status.ollama.version || "ready"}` : "Ollama not detected"}</strong><small>{modelReady ? `${localModel} is installed` : `${localModel} will be installed`}</small></div></div>
      <div className="weight-picker" role="radiogroup" aria-label="Local OpenAI model weight">
        {localModels.map((model, index) => <button type="button" role="radio" aria-checked={localModel === model.id} className={`weight-option ${localModel === model.id ? "selected" : ""}`} key={model.id} onClick={() => { setLocalModel(model.id); setError(""); }}>
          <span className="weight-rank">{index === 0 ? "SMALLEST" : "LARGEST"}</span><strong>{model.label}</strong><small>{model.size} download · {model.memory}</small>{model.installed && <em>Installed</em>}
        </button>)}
      </div>
      <p className="weight-note">{hosted ? "Local mode remains available when this project is started with npm start." : modelReady ? `${selectedModel.label} is ready to use.` : `${selectedModel.id} will download through Ollama after you continue.`}</p>
      {!hosted && !localReady && <a className="ollama-link" href="https://ollama.com/download" target="_blank" rel="noreferrer">Install Ollama first ↗</a>}
      <div className="config-actions"><button type="button" className="config-back" onClick={() => { setChoice(null); setError(""); }}>Back</button><button className="config-primary" onClick={connectLocal} disabled={busy || hosted}>{hosted ? "Available in local app" : busy ? `Installing ${selectedModel.label}…` : modelReady ? `Use ${selectedModel.label} model` : `Install ${selectedModel.label} model`}</button></div>
    </div>}

    {error && <p className="provider-error" role="alert">{error}</p>}
    <p className="provider-footnote">You can switch providers later from the top of the guide.</p>
  </main>;
}

function displayRepoName(name) {
  if (!name || name.length <= 42) return name;
  return `${name.slice(0, 20)}…${name.slice(-18)}`;
}

function shortPath(path) {
  const segments = path.split("/");
  return segments.length > 2 ? `${segments.at(-2)}/${segments.at(-1)}` : path;
}

function Graphify({ connections, fallbackPaths, activePath, onSelect }) {
  const nodePaths = Array.from(new Set([
    ...connections.flatMap((connection) => [connection.from, connection.to]),
    ...fallbackPaths
  ])).slice(0, 8);
  const visibleConnections = connections.filter((connection) => nodePaths.includes(connection.from) && nodePaths.includes(connection.to));
  const nodes = nodePaths.map((path, index) => {
    const angle = (-Math.PI / 2) + (index * (Math.PI * 2 / Math.max(nodePaths.length, 1)));
    return { path, x: 305 + Math.cos(angle) * 190, y: 165 + Math.sin(angle) * 104 };
  });
  const nodeByPath = new Map(nodes.map((node) => [node.path, node]));
  const selectedConnections = connections.filter((connection) => connection.from === activePath || connection.to === activePath).slice(0, 3);

  return <section className="graphify" id="graphify">
    <div className="graphify-heading"><div><p className="kicker">GRAPHIFY</p><h2>See how the important pieces connect</h2></div><p>Start with the map, then follow a connection into the exact file that explains it.</p></div>
    <div className="graphify-layout">
      <div className="graph-stage">
        <div className="graph-legend"><span><i className="legend-dot active"></i>Current file</span><span><i className="legend-dot"></i>Connected file</span></div>
        <svg viewBox="0 0 610 330" role="img" aria-label="Interactive repository relationship graph">
          {visibleConnections.map((connection) => {
            const from = nodeByPath.get(connection.from);
            const to = nodeByPath.get(connection.to);
            if (!from || !to) return null;
            const isSelected = connection.from === activePath || connection.to === activePath;
            return <line key={`${connection.from}-${connection.to}`} className={isSelected ? "graph-edge selected" : "graph-edge"} x1={from.x} y1={from.y} x2={to.x} y2={to.y} />;
          })}
          {nodes.map((node) => <g className={`graph-node ${node.path === activePath ? "selected" : ""}`} key={node.path} onClick={() => onSelect(node.path)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") onSelect(node.path); }} role="button" tabIndex="0" aria-label={`Open ${node.path}`}>
            <circle cx={node.x} cy={node.y} r={node.path === activePath ? 24 : 18} />
            <text x={node.x} y={node.y + 39} textAnchor="middle">{shortPath(node.path)}</text>
          </g>)}
        </svg>
      </div>
      <aside className="graph-context"><p className="kicker">FOLLOW THE THREAD</p><h3>{shortPath(activePath)}</h3><p>{selectedConnections.length ? "This file is part of these important paths through the project." : "Choose a node to see where it fits in the project."}</p><div className="connection-list">{selectedConnections.map((connection) => <button key={`${connection.from}-${connection.to}`} onClick={() => onSelect(connection.from === activePath ? connection.to : connection.from)}><span>{shortPath(connection.from)} <b>→</b> {shortPath(connection.to)}</span><small>{connection.reason}</small></button>)}</div></aside>
    </div>
  </section>;
}

export function App() {
  const inputRef = useRef(null);
  const [showSplash, setShowSplash] = useState(true);
  const [provider, setProvider] = useState(null);
  const [files, setFiles] = useState(demoFiles);
  const [guide, setGuide] = useState(demoGuide);
  const [repoName, setRepoName] = useState("commerce-dashboard");
  const [activePath, setActivePath] = useState(demoFiles[0].path);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [notice, setNotice] = useState("Sample tour loaded — explore the experience.");
  const [checkedCriteria, setCheckedCriteria] = useState([]);
  const [isDragging, setIsDragging] = useState(false);

  const activeFile = useMemo(() => files.find((file) => file.path === activePath) || files[0], [files, activePath]);
  const activeGuide = useMemo(() => guide.fileGuides.find((file) => file.path === activePath), [guide, activePath]);
  const mappedFiles = useMemo(() => new Set(guide.fileGuides.map((file) => file.path)).size, [guide]);
  const firstCommand = guide.runCommands[0] || "Check the README";
  const journeyPercent = checkedCriteria.length > 0 ? 100 : isAnalyzing ? 55 : 30;

  useEffect(() => {
    const splashTimer = window.setTimeout(() => setShowSplash(false), 1900);
    return () => window.clearTimeout(splashTimer);
  }, []);

  function selectFile(path) {
    if (files.some((file) => file.path === path)) setActivePath(path);
  }

  async function analyzeRepository() {
    setIsAnalyzing(true);
    setNotice("Reading structure and preparing a contributor-safe path…");
    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ repoName, files: files.map(({ path, content }) => ({ path, content })), provider })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      setGuide(result);
      setCheckedCriteria([]);
      selectFile(result.entryPoints[0]);
      setNotice("Live tour ready — architecture, risks, and a first contribution are mapped.");
    } catch (error) {
      setNotice(error.message || "Live analysis needs the local API server. The interactive preview remains available.");
    } finally {
      setIsAnalyzing(false);
    }
  }

  function handleProviderReady(configuration) {
    setProvider(configuration);
    setNotice(configuration.provider === "ollama"
      ? `${configuration.model} is ready locally. Your source stays on this device.`
      : `${configuration.model} is authenticated and ready through the OpenAI API.`);
  }

  async function changeProvider() {
    try {
      await fetch("/api/providers/reset", { method: "POST" });
    } finally {
      setProvider(null);
    }
  }

  async function importFiles(picked) {
    const sourceFiles = picked.filter((file) => textExtensions.test(file.name) && !ignoredPaths.test(file.webkitRelativePath || file.name)).slice(0, 120);
    if (!sourceFiles.length) {
      setNotice("Choose a folder with readable source files. Dependencies and build output are skipped automatically.");
      return;
    }
    const hydrated = await hydrateFiles(sourceFiles);
    setFiles(hydrated);
    setActivePath(hydrated[0].path);
    setRepoName(sourceFiles[0].webkitRelativePath?.split("/")[0] || "uploaded-repository");
    setGuide({ ...demoGuide, overview: "Your repository is loaded. Generate a live guide to turn its actual code into an onboarding path.", fileGuides: hydrated.slice(0, 12).map((file) => ({ path: file.path, role: file.type, whyItMatters: "This source file is part of the imported project.", next: "Generate the live guide for a source-aware walkthrough." })) });
    setCheckedCriteria([]);
    setNotice(`${hydrated.length} readable files loaded. Dependencies and generated output were safely excluded.`);
  }

  async function handleFiles(event) {
    await importFiles(Array.from(event.target.files || []));
    event.target.value = "";
  }

  async function handleDrop(event) {
    event.preventDefault();
    setIsDragging(false);
    await importFiles(Array.from(event.dataTransfer.files || []));
  }

  function loadDemo() {
    setFiles(demoFiles);
    setGuide(demoGuide);
    setRepoName("commerce-dashboard");
    setActivePath(demoFiles[0].path);
    setCheckedCriteria([]);
    setNotice("Sample tour restored — ready for your demo flow.");
  }

  async function copyCommand() {
    try {
      await navigator.clipboard.writeText(firstCommand);
      setNotice(`Copied: ${firstCommand}`);
    } catch {
      setNotice(`Run this first: ${firstCommand}`);
    }
  }

  if (showSplash) return <SplashScreen />;
  if (!provider) return <ProviderSetup onReady={handleProviderReady} />;

  const providerLabel = provider.provider === "ollama" ? "Local OpenAI" : "OpenAI API";

  return <main>
    <nav>
      <a className="brand" href="#top"><img className="brand-logo" src="/repo-tour-guide-logo.svg" alt="Repo Tour Guide" />repo tour <em>guide</em></a>
      <div className="nav-center"><a className="active" href="#tour">Tour</a><a href="#graphify">Graphify</a><a href="#files">Files</a><a href="#task">First task</a></div>
      <div className="nav-actions"><button className="provider-switch" onClick={changeProvider}><span></span>{providerLabel}</button><button className="text-button" onClick={loadDemo}>View sample</button><button className="ghost" onClick={() => inputRef.current?.click()}><Icon>＋</Icon> Add repository{files.length > 0 && <span className="file-count-badge">{files.length}</span>}</button></div>
      <input ref={inputRef} className="visually-hidden" type="file" multiple webkitdirectory="" onChange={handleFiles} />
    </nav>

    <section className="hero" id="top">
      <div className="eyebrow"><span></span> A better way into unfamiliar code</div>
      <div className="hero-copy"><div><p className="repo-label">CURRENT REPOSITORY</p><h1 title={repoName}>{displayRepoName(repoName)}</h1><p className="subtitle">A calm, guided path from <strong>“Where do I start?”</strong> to a first meaningful contribution.</p></div>
        <div className="hero-actions"><button className="analyze" onClick={analyzeRepository} disabled={isAnalyzing}>{isAnalyzing ? "Making your guide…" : "Create a guide"} <span>→</span></button><button className="secondary-action" onClick={() => inputRef.current?.click()}>Choose another repo</button></div>
      </div>
      <div className="hero-guide"><div><p className="kicker">HOW TO START</p><strong>Three steps. No codebase archaeology.</strong></div><ol><li><span>01</span><p><b>Add your repository</b><small>Choose or drop its source folder below.</small></p></li><li><span>02</span><p><b>Create the guide</b><small>{provider.provider === "ollama" ? "Local OpenAI reads the selected files." : "OpenAI analyzes the selected files through your API key."}</small></p></li><li><span>03</span><p><b>Follow the path</b><small>Start at the entry point and finish one safe task.</small></p></li></ol></div>
      <div className="notice-row"><p className="notice"><span className="status-dot"></span>{notice}</p><span className="privacy-note"><Icon>🔒</Icon>{provider.provider === "ollama" ? "Local mode: code stays on this device." : "API mode: selected code is sent to OpenAI."}</span></div>
      <div className="journey" aria-label="Repository onboarding journey"><div className="journey-step complete"><span>01</span><div><b>Add a repository</b><small>{files.length} readable files ready</small></div></div><div className="journey-line"></div><div className={`journey-step ${isAnalyzing ? "active" : ""}`}><span>02</span><div><b>Get your bearings</b><small>{isAnalyzing ? "Reading the code…" : "Create a guide"}</small></div></div><div className="journey-line"></div><div className="journey-step"><span>03</span><div><b>Make a change</b><small>Start with one safe task</small></div></div></div>
      <div className="journey-progress" aria-hidden="true"><div className="journey-progress-fill" style={{ width: `${journeyPercent}%` }}></div></div>
      <button className={`dropzone ${isDragging ? "dragging" : ""}`} onClick={() => inputRef.current?.click()} onDragOver={(event) => { event.preventDefault(); setIsDragging(true); }} onDragLeave={() => setIsDragging(false)} onDrop={handleDrop}><span className="drop-icon">+</span><span><b>Add a repository</b><small>Drop a folder here, or choose one from your computer</small></span><em>Source files only</em></button>
    </section>

    <section className="dashboard" id="tour">
      <div className="section-head"><div><p className="kicker">01 / START HERE</p><h2>Your 5-minute orientation</h2></div><span className="pill">{mappedFiles} files explained</span></div>
      <p className="overview">{guide.overview}</p>
      <div className="orientation-grid"><div className="command-card"><p className="card-label">START LOCALLY</p><code>{firstCommand}</code><button onClick={copyCommand}>Copy</button></div><div className="signal-card"><p className="card-label">AT A GLANCE</p><span><b>{guide.connections.length}</b> important connections</span><span><b>{guide.watchOuts.length}</b> things to know</span></div></div>

      <div className="architecture">
        <div className="arch-title"><span>HOW THE PIECES CONNECT</span><span className="line"></span><small>CLICK A FILE TO EXPLORE</small></div>
        <div className="map">
          <div className="map-col"><p>START</p><button className="node entry" onClick={() => selectFile(guide.entryPoints[0])}><b>◉</b>{guide.entryPoints[0] || "Not identified"}<small>{guide.connections[0]?.reason || "Primary application entry"}</small></button></div>
          <div className="connector">→</div>
          <div className="map-col"><p>CORE</p><button className="node core" onClick={() => selectFile(guide.entryPoints[1] || guide.modules[0]?.files[0])}><b>◇</b>{guide.entryPoints[1] || guide.modules[0]?.files[0] || "Core module"}<small>{guide.modules[0]?.purpose || "Core project structure"}</small></button></div>
          <div className="connector">→</div>
          <div className="map-col grow"><p>FEATURES</p><div className="feature-row">{guide.modules.slice(1, 3).map((module) => <button className="node feature" key={module.name} onClick={() => selectFile(module.files[0])}><b>✦</b>{module.name}<small>{module.purpose}</small></button>)}</div></div>
        </div>
      </div>
    </section>

    <Graphify connections={guide.connections} fallbackPaths={[...guide.entryPoints, ...guide.modules.flatMap((module) => module.files)]} activePath={activePath} onSelect={selectFile} />

    <section className="content-grid">
      <div className="files-panel" id="files"><div className="section-head compact"><div><p className="kicker">02 / FILE MAP</p><h2>Files worth knowing</h2></div><span className="sort">Source-aware ranking</span></div>
        <div className="file-list">{files.slice(0, 20).map((file, index) => <button className={`file-row ${file.path === activePath ? "selected" : ""}`} onClick={() => selectFile(file.path)} key={file.path}><span className="file-number">{String(index + 1).padStart(2, "0")}</span><span className="file-name">{file.path}</span><span className="file-type">{guide.fileGuides.find((item) => item.path === file.path)?.role || file.type}</span><span className="arrow">↗</span></button>)}</div>
      </div>
      <aside className="explain-panel"><p className="kicker">WHY THIS MATTERS</p><div className="file-badge">{activeGuide?.role || activeFile?.type || "File"}</div><h3>{activeFile?.path || "Select a file"}</h3><p>{activeGuide?.whyItMatters || activeFile?.note || "Choose a file from the map to understand its place in the system."}</p><div className="next-stop"><span>READ NEXT</span><strong>{activeGuide?.next || "Create a guide to see a recommended next file."}</strong></div><div className="explainer-foot"><span>YOUR TOUR</span><strong>Step 2 of 4</strong></div></aside>
    </section>

    <section className="insights"><div><p className="kicker">A LITTLE CONTEXT</p><h2>Things worth knowing before you make a change</h2></div><div className="watch-list">{guide.watchOuts.map((watchOut, index) => <p key={watchOut}><span>0{index + 1}</span>{watchOut}</p>)}</div></section>

    <section className="task-card" id="task"><div className="task-index">03<br/><span>FIRST TASK</span></div><div className="task-body"><p className="kicker">A GOOD PLACE TO START</p><h2>{guide.firstTask.title}</h2><p>{guide.firstTask.why}</p><ol>{guide.firstTask.steps.map((step) => <li key={step}>{step}</li>)}</ol><div className="acceptance"><p>YOU'RE DONE WHEN</p>{guide.firstTask.acceptanceCriteria.map((criterion, index) => <label key={criterion}><input type="checkbox" checked={checkedCriteria.includes(index)} onChange={() => setCheckedCriteria((items) => items.includes(index) ? items.filter((item) => item !== index) : [...items, index])} /><span>{criterion}</span></label>)}</div></div><div className="task-action"><span>Likely time</span><strong>20 min</strong><button onClick={() => { selectFile(guide.modules.at(-1)?.files[0] || guide.entryPoints[0]); document.querySelector("#files")?.scrollIntoView({ behavior: "smooth" }); }}>Start here <span>→</span></button></div></section>

    <footer><span>REPO TOUR GUIDE</span><span>Made for builders joining something new.</span></footer>
  </main>;
}

if (typeof document !== "undefined") {
  createRoot(document.getElementById("root")).render(<App />);
}
