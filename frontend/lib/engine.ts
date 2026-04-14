/**
 * Client-side execution engine — runs entirely in the browser.
 * Uses Claude API directly (key stored in memory) or simulation mode.
 */
import type { WorkflowNode, WorkflowEdge, RunStep } from "./types";

let apiKey = "";
let modelId = "claude-sonnet-4-20250514";

export function setApiKey(key: string) { apiKey = key; }
export function setModel(m: string) { modelId = m; }
export function getApiKey() { return apiKey; }

// ── Topological sort ──────────────────────────────────────────────────────────
function topoSort(nodes: WorkflowNode[], edges: WorkflowEdge[]): WorkflowNode[] {
  const inDeg: Record<string, number> = {};
  const adj: Record<string, string[]> = {};
  nodes.forEach(n => { inDeg[n.id] = 0; adj[n.id] = []; });
  edges.forEach(e => { adj[e.from].push(e.to); inDeg[e.to] = (inDeg[e.to] || 0) + 1; });
  const queue = nodes.filter(n => inDeg[n.id] === 0);
  const order: WorkflowNode[] = [];
  const visited = new Set<string>();
  while (queue.length) {
    const node = queue.shift()!;
    if (visited.has(node.id)) continue;
    visited.add(node.id); order.push(node);
    adj[node.id].forEach(nxtId => {
      inDeg[nxtId]--;
      if (inDeg[nxtId] === 0) { const n = nodes.find(x => x.id === nxtId); if (n && !visited.has(n.id)) queue.push(n); }
    });
  }
  nodes.forEach(n => { if (!visited.has(n.id)) order.push(n); });
  return order;
}

// ── Claude API call ───────────────────────────────────────────────────────────
async function callClaude(system: string, user: string, temperature = 0.3): Promise<[Record<string, unknown>, number]> {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-api-key": apiKey, "anthropic-version": "2023-06-01" },
    body: JSON.stringify({
      model: modelId, max_tokens: 1024, temperature,
      system: system + "\n\nReturn ONLY valid JSON. No markdown, no explanation.",
      messages: [{ role: "user", content: user }],
    }),
  });
  if (!res.ok) throw new Error(`Claude API ${res.status}`);
  const data = await res.json();
  const raw: string = data.content?.[0]?.text || "{}";
  const tokens: number = (data.usage?.input_tokens || 0) + (data.usage?.output_tokens || 0);
  try { return [JSON.parse(raw), tokens]; } catch { return [{ raw_output: raw, parse_error: true }, tokens]; }
}

// ── Simulators ────────────────────────────────────────────────────────────────
const SIMS: Record<string, Record<string, unknown>> = {
  "Summarize": { summary: "Simulated summary of the input text highlighting the key information.", key_points: ["Point one", "Point two", "Point three"], confidence: 0.92, simulated: true },
  "Classify": { category: "support_request", subcategory: "billing", confidence: 0.87, reason: "Billing keywords detected", simulated: true },
  "Extract Fields": { name: "John Smith", date: "2024-01-15", amount: "$150.00", intent: "refund_request", priority: "medium", simulated: true },
  "Generate Reply": { reply: "Thank you for reaching out. We have received your request and our team will review it within 24 hours.", tone: "professional", simulated: true },
  "Custom Prompt": { result: "Custom prompt output", metadata: { processed: true }, simulated: true },
  "Agent Router": { decision: "escalate", reason: "Confidence below threshold", next_team: "billing", confidence: 0.72, simulated: true },
};

// ── Node executors ────────────────────────────────────────────────────────────
function executeTrigger(node: WorkflowNode): Record<string, unknown> {
  return { input: node.config.inputText || "", timestamp: new Date().toISOString(), type: "trigger_output" };
}

function buildContextString(context: Record<string, unknown>): string {
  return Object.entries(context)
    .filter(([k]) => k.startsWith("n"))
    .map(([, v]) => JSON.stringify(v, null, 2))
    .join("\n");
}

async function executeAINode(node: WorkflowNode, context: Record<string, unknown>): Promise<[Record<string, unknown>, number]> {
  if (!apiKey) return [SIMS[node.label] || { output: `${node.label} (simulated)`, simulated: true }, 0];
  const pk = node.type === "agent" ? "instructions" : "prompt";
  const system = (node.config[pk] as string) || "Process and return JSON.";
  const ctxStr = buildContextString(context);
  const user = ctxStr ? `Previous step context:\n${ctxStr}\n\nProcess and return JSON.` : "Process and return JSON response.";
  return callClaude(system, user, (node.config.temperature as number) || 0.3);
}

function executeLogic(node: WorkflowNode, context: Record<string, unknown>): Record<string, unknown> {
  const cfg = node.config;
  const last = (context.lastOutput || {}) as Record<string, unknown>;
  let result = false;
  try { result = Boolean(new Function(...Object.keys(last), `return ${cfg.condition}`)(...Object.values(last))); } catch {}
  return { condition: cfg.condition, result, branch: result ? cfg.trueLabel : cfg.falseLabel };
}

function executeAction(node: WorkflowNode, context: Record<string, unknown>): Record<string, unknown> {
  const cfg = node.config;
  const last = (context.lastOutput || {}) as Record<string, unknown>;
  const interp = (s: string) => s.replace(/\{\{(\w+)\}\}/g, (_, k) => String(last[k] ?? `{{${k}}}`));
  if (node.label === "Email Draft") return { simulated: true, to: cfg.to, subject: interp(String(cfg.subject || "")), body: interp(String(cfg.body || "")), status: "draft_created" };
  if (node.label === "Save Output") return { simulated: true, key: cfg.key, saved: last, status: "saved" };
  if (node.label === "Export JSON") return { simulated: true, filename: cfg.filename, data: last, status: "exported" };
  return { simulated: true, action: node.label, data: last };
}

// ── Main runner ───────────────────────────────────────────────────────────────
export async function runWorkflow(
  nodes: WorkflowNode[],
  edges: WorkflowEdge[],
  onNodeStart: (id: string) => void,
  onNodeDone: (id: string, output: Record<string, unknown>) => void,
  onNodeError: (id: string, err: string) => void,
): Promise<{ steps: RunStep[]; success: boolean; tokensUsed: number }> {
  const ordered = topoSort(nodes, edges);
  const context: Record<string, unknown> = {};
  const steps: RunStep[] = [];
  let totalTokens = 0;
  let allSuccess = true;

  for (const node of ordered) {
    const t0 = Date.now();
    onNodeStart(node.id);
    const step: RunStep = { nodeId: node.id, nodeLabel: node.label, type: node.type, status: "done", duration_ms: 0 };
    try {
      let output: Record<string, unknown>;
      let tokens = 0;
      if (node.type === "trigger") output = executeTrigger(node);
      else if (node.type === "ai" || node.type === "agent") { [output, tokens] = await executeAINode(node, context); totalTokens += tokens; }
      else if (node.type === "logic") output = executeLogic(node, context);
      else output = executeAction(node, context);

      context[node.id] = output; context.lastOutput = output;
      step.output = output; step.tokens = tokens; step.duration_ms = Date.now() - t0;
      onNodeDone(node.id, output);
    } catch (e) {
      step.status = "error"; step.error = String(e); step.duration_ms = Date.now() - t0;
      allSuccess = false;
      onNodeError(node.id, String(e));
      steps.push(step);
      break;
    }
    steps.push(step);
    await new Promise(r => setTimeout(r, 250));
  }
  return { steps, success: allSuccess, tokensUsed: totalTokens };
}
