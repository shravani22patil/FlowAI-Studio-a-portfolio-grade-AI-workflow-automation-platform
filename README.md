# FlowAI Studio

> **Visual AI workflow automation — without enterprise pricing.**

Build multi-step AI automations visually. Connect trigger nodes, AI nodes (summarize, classify, extract, generate), agent routing nodes, logic branches, and action nodes into powerful pipelines — powered by Claude API.

![FlowAI Studio](https://placeholder.com/screenshots/editor.png)

---

## Problem Statement

Modern workflow tools like Zapier, Make, and n8n treat LLMs as one connector among thousands. They were built for API integrations — not for text-heavy, reasoning-based automations. FlowAI Studio is designed **AI-first**: every node is optimized for LLM-powered processing, structured JSON output, and agent-style routing.

## Why AI Workflow Tools Matter

- Businesses have massive volumes of unstructured text: support tickets, forms, documents, emails
- LLMs can classify, extract, summarize, and route this content automatically
- Visual builders lower the barrier for non-engineers to deploy AI pipelines
- Agentic routing (deciding next steps dynamically) is the future of automation

---

## Key Features

| Feature | Description |
|---|---|
| Visual Node Canvas | Drag-and-drop React Flow editor with live edge connections |
| AI Nodes | Summarize, Classify, Extract Fields, Generate Reply, Custom Prompt |
| Agent Router | LLM decides next action dynamically based on context |
| Execution Engine | DAG topological sort, context passing, per-step logging |
| Run Traces | Full step-by-step inspection of every workflow run |
| Template Gallery | 6 real business templates ready to deploy |
| Claude API | Structured JSON outputs from every AI node |
| Simulation Mode | Works without API key using realistic mock outputs |

---

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                   Next.js Frontend                   │
│  ┌──────────┐  ┌──────────┐  ┌────────────────────┐ │
│  │ Editor   │  │Dashboard │  │ Templates / Runs   │ │
│  │(ReactFlow│  │          │  │                    │ │
│  └────┬─────┘  └──────────┘  └────────────────────┘ │
│       │ REST API calls                               │
└───────┼─────────────────────────────────────────────┘
        │
┌───────▼──────────────────────────────────────────────┐
│                  FastAPI Backend                      │
│  /api/workflows  /api/run  /api/runs  /api/templates │
│                                                      │
│  ┌──────────────────┐   ┌──────────────────────────┐ │
│  │ Execution Engine │   │    Claude API Client     │ │
│  │ (DAG runner)     │   │    (anthropic SDK)       │ │
│  └────────┬─────────┘   └──────────────────────────┘ │
│           │                                          │
│  ┌────────▼──────────────────────────────────────┐   │
│  │            PostgreSQL / SQLite DB             │   │
│  │  workflows · nodes · edges · runs · logs      │   │
│  └───────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────┘
```

## Tech Stack

- **Frontend**: Next.js 15, TypeScript, Tailwind CSS, shadcn/ui, React Flow, Framer Motion
- **Backend**: Python FastAPI, SQLAlchemy, Pydantic
- **AI**: Anthropic Claude API (claude-sonnet-4, claude-haiku-4)
- **Database**: PostgreSQL (prod) / SQLite (dev)
- **Deployment**: Vercel (frontend), Render (backend), Neon (DB)

---

## Local Setup

### Prerequisites
- Node.js 18+
- Python 3.11+
- PostgreSQL (or use SQLite for dev)

### 1. Clone & Install

```bash
git clone https://github.com/yourname/flowai-studio
cd flowai-studio

# Frontend
cd frontend
npm install

# Backend
cd ../backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 2. Environment Variables

```bash
# frontend/.env.local
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_APP_NAME=FlowAI Studio

# backend/.env
DATABASE_URL=sqlite:///./flowai.db
ANTHROPIC_API_KEY=sk-ant-your-key-here
SECRET_KEY=your-secret-key-here
CORS_ORIGINS=http://localhost:3000
```

### 3. Run Dev Servers

```bash
# Terminal 1 — Backend
cd backend
uvicorn main:app --reload --port 8000

# Terminal 2 — Frontend
cd frontend
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Deployment

### Frontend → Vercel

```bash
cd frontend
npm run build
# Push to GitHub, connect repo to Vercel
# Add env vars in Vercel dashboard:
#   NEXT_PUBLIC_API_URL = https://your-backend.onrender.com
```

### Backend → Render

1. Create a new **Web Service** on render.com
2. Connect your GitHub repo, set root to `backend/`
3. Build command: `pip install -r requirements.txt`
4. Start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
5. Add environment variables:
   - `DATABASE_URL` = your Neon/Supabase PostgreSQL URL
   - `ANTHROPIC_API_KEY` = your key
   - `CORS_ORIGINS` = https://your-frontend.vercel.app

### Database → Neon (PostgreSQL)

```bash
# In Neon dashboard, create a new project
# Copy the connection string
# Set DATABASE_URL=postgresql://user:pass@host/dbname
# Tables auto-created on first startup via SQLAlchemy
```

---

## Sample Workflows

### 1. Support Ticket Triage
```
Input: "Charged twice, want refund, order #45892"
→ Classify: {category: "billing", priority: "high", confidence: 0.94}
→ Extract: {intent: "refund", order_number: "45892", urgency: "high"}
→ Agent Router: {decision: "escalate", team: "billing"}
→ Email Draft: routes to billing team with context
```

### 2. Form Submission Pipeline
```
Input: Lead form submission text
→ Summarize: key info extracted
→ Classify: {lead_type: "enterprise", score: 85}
→ Generate Reply: personalized email draft
→ Email Draft: ready to send
```

### 3. Document Field Extractor
```
Input: Invoice text
→ Extract Fields: {invoice_number, vendor, total, due_date, line_items}
→ Summarize: human-readable summary + risk flags
→ If/Else: route based on amount threshold
→ Export JSON: clean structured output
```

---

## Agent Node Explanation

The **Agent Router** node is what makes FlowAI feel agentic rather than linear. Instead of hardcoded routing rules, it:

1. Receives all context from previous nodes as structured JSON
2. Sends this context to Claude with instructions about available downstream paths
3. Claude decides which path to take and returns `{decision, reason, confidence}`
4. The execution engine routes accordingly

This mirrors how real AI agents work: observe context → reason → act. Unlike If/Else nodes that use rigid conditions, the Agent Router handles ambiguity and edge cases naturally.

---

## How This Differs from Zapier / n8n

| | Zapier/n8n | FlowAI Studio |
|---|---|---|
| Primary use case | API integrations | LLM-powered text processing |
| AI support | Bolted-on | Native, first-class |
| Structured outputs | Manual mapping | Automatic JSON schema |
| Agent routing | Not supported | Built-in agent node |
| Pricing | Per-task fees | Self-hosted, open |
| Run traces | Limited | Full step-by-step inspection |
| Prompt management | External | Inline node config |

---

## Why Relevant for GenAI / Agentic AI Roles

- Demonstrates understanding of LLM orchestration patterns
- Shows DAG-based execution engine design (like LangGraph, Temporal)
- Implements agent-style dynamic routing (not just linear pipelines)
- Structured JSON output handling from LLMs
- Context passing between nodes mirrors RAG/chain-of-thought patterns
- Real API integration with Anthropic Claude

---

## Resume Bullets

```
• Built FlowAI Studio, an AI-native visual workflow automation platform with node-based
  editor, multi-step LLM execution engine (Claude API), agent routing, and run trace
  viewer — deployed on Vercel/Render with Next.js 15, TypeScript, Python FastAPI, PostgreSQL

• Designed and implemented a DAG-based workflow execution engine performing topological
  sort, bidirectional context passing between AI nodes, per-step structured JSON output
  capture, and graceful error handling with full execution traces

• Engineered an agentic routing node using Claude API that dynamically selects downstream
  processing paths based on confidence scores and extracted field values, demonstrating
  modern AI agent orchestration patterns
```

---

## Future Roadmap

1. **Streaming execution** — stream token-by-token output from AI nodes in real time
2. **Custom tool nodes** — let users define Python functions as workflow nodes
3. **Webhook triggers** — fire workflows from real HTTP webhooks (Stripe, GitHub, Slack)
4. **Version history** — git-style versioning for workflow configurations
5. **Multi-agent subgraphs** — nest agent workflows inside parent workflows

---

## 2-Minute Demo Script

```
0:00 — Open landing page, explain the problem: "AI tools are expensive and hard to use"
0:20 — Open Editor, show the Support Triage template loaded
0:35 — Walk through each node: trigger input → classify → extract → agent → email
0:55 — Click a node, show the inspector: prompt config, temperature slider
1:10 — Hit Run, narrate as nodes light up one by one
1:25 — Open a log entry, show the JSON output from Claude
1:40 — Switch to Runs tab, open the trace modal
1:55 — Templates page: "6 real business use cases, ready to deploy"
2:00 — Wrap: "Self-hosted, open source, Claude-powered"
```

---

## GitHub Presentation Checklist

- [ ] Clean README with screenshots
- [ ] Live demo link in repo description
- [ ] `.env.example` with all required variables
- [ ] `docker-compose.yml` for one-command local setup
- [ ] GitHub Actions CI for frontend lint + backend tests
- [ ] Proper `.gitignore` (no `.env`, no `node_modules`)
- [ ] Semantic commit history

## LinkedIn Launch Checklist

- [ ] 30-second screen recording demo video
- [ ] Post with 3 key features as bullet points
- [ ] Tag: #GenAI #LLM #OpenSource #AgenticAI #NextJS #Python
- [ ] Pin to featured section on profile
- [ ] Add to resume + portfolio site
