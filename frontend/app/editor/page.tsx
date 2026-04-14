"use client";
import { useCallback, useRef, useState, useEffect } from "react";
import ReactFlow, {
  Background, Controls, MiniMap,
  addEdge, useNodesState, useEdgesState,
  type Node, type Edge, type Connection,
  BackgroundVariant,
} from "reactflow";
import "reactflow/dist/style.css";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { WorkflowNodeComponent } from "@/components/nodes/WorkflowNode";
import { Inspector } from "@/components/Inspector";
import { LogsPanel, type LogEntry } from "@/components/LogsPanel";
import type { WorkflowNode, NodeType } from "@/lib/types";
import { NODE_COLORS } from "@/lib/types";
import { TEMPLATES } from "@/lib/templates";
import { runWorkflow, setApiKey, setModel, getApiKey } from "@/lib/engine";

const nodeTypes = { workflowNode: WorkflowNodeComponent };

let nodeCounter = 1;

const DEFAULT_CONFIGS: Record<string, Record<string, unknown>> = {
  "Manual Input": { inputText: "Enter your input text here..." },
  "Webhook": { path: "/webhook/trigger", method: "POST" },
  "Summarize": { prompt: 'Summarize the following text in 2-3 sentences. Return JSON: {"summary":"...","key_points":["..."],"confidence":0.9}', temperature: 0.3 },
  "Classify": { prompt: 'Classify the text. Return JSON: {"category":"...","confidence":0.95,"reason":"..."}', temperature: 0.2 },
  "Extract Fields": { prompt: 'Extract key fields from the text. Return JSON: {"name":"...","date":"...","amount":"...","intent":"..."}', temperature: 0.1 },
  "Generate Reply": { prompt: 'Generate a professional reply. Return JSON: {"reply":"...","tone":"professional","subject":"..."}', temperature: 0.5 },
  "Custom Prompt": { prompt: "You are a helpful assistant. Process the input and return a JSON response.", temperature: 0.3 },
  "Agent Router": { instructions: 'Based on context, decide the best action. Return JSON: {"decision":"...","reason":"...","confidence":0.9}' },
  "If/Else": { condition: "confidence > 0.8", trueLabel: "High Confidence", falseLabel: "Low Confidence" },
  "Email Draft": { to: "team@company.com", subject: "AI Workflow Result", body: "{{summary}}" },
  "Save Output": { key: "workflow_result", format: "json" },
  "Export JSON": { filename: "output.json" },
};

const PALETTE_ITEMS: { type: NodeType; label: string }[] = [
  { type: "trigger", label: "Manual Input" },
  { type: "trigger", label: "Webhook" },
  { type: "ai", label: "Summarize" },
  { type: "ai", label: "Classify" },
  { type: "ai", label: "Extract Fields" },
  { type: "ai", label: "Generate Reply" },
  { type: "ai", label: "Custom Prompt" },
  { type: "agent", label: "Agent Router" },
  { type: "logic", label: "If/Else" },
  { type: "action", label: "Email Draft" },
  { type: "action", label: "Save Output" },
  { type: "action", label: "Export JSON" },
];

function toRFNode(wn: WorkflowNode): Node {
  return { id: wn.id, type: "workflowNode", position: { x: wn.x, y: wn.y }, data: { ...wn } };
}

function toRFEdge(e: { from: string; to: string }, i: number): Edge {
  return { id: `e${i}`, source: e.from, target: e.to, type: "smoothstep" };
}

export default function EditorPage() {
  const searchParams = useSearchParams();
  const [rfNodes, setRFNodes, onNodesChange] = useNodesState<WorkflowNode>([]);
  const [rfEdges, setRFEdges, onEdgesChange] = useEdgesState([]);
  const [selectedNode, setSelectedNode] = useState<WorkflowNode | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([{ time: "0.00", node: "system", msg: "FlowAI Studio ready.", type: "" }]);
  const [runStatus, setRunStatus] = useState<"idle" | "running" | "success" | "error">("idle");
  const [wfName, setWfName] = useState("Untitled Workflow");
  const [showApiModal, setShowApiModal] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState("");
  const [modelInput, setModelInput] = useState("claude-sonnet-4-20250514");
  const startTimeRef = useRef(Date.now());

  const addLog = useCallback((node: string, msg: string, type: LogEntry["type"] = "") => {
    const t = ((Date.now() - startTimeRef.current) / 1000).toFixed(2);
    setLogs(prev => [...prev, { time: t, node, msg, type }]);
  }, []);

  const onConnect = useCallback((params: Connection) => {
    setRFEdges(eds => addEdge({ ...params, type: "smoothstep" }, eds));
    addLog("system", "Nodes connected", "success");
  }, [setRFEdges, addLog]);

  const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    setSelectedNode(node.data as WorkflowNode);
  }, []);

  const onPaneClick = useCallback(() => setSelectedNode(null), []);

  const loadTemplate = useCallback((id: string) => {
    const tpl = TEMPLATES.find(t => t.id === id);
    if (!tpl) return;
    nodeCounter = tpl.nodes.length + 1;
    setRFNodes(tpl.nodes.map(toRFNode));
    setRFEdges(tpl.edges.map(toRFEdge));
    setWfName(tpl.name);
    addLog("system", `Loaded template: ${tpl.name}`, "success");
  }, [setRFNodes, setRFEdges, addLog]);

  // Auto-load template from URL param
  useEffect(() => {
    const tpl = searchParams.get("template");
    if (tpl) loadTemplate(tpl);
    else loadTemplate("support");
  }, []);

  const dropNode = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const type = e.dataTransfer.getData("nodeType") as NodeType;
    const label = e.dataTransfer.getData("nodeLabel");
    if (!type || !label) return;
    const bounds = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const id = `n${nodeCounter++}`;
    const wn: WorkflowNode = {
      id, type, label,
      x: e.clientX - bounds.left - 85,
      y: e.clientY - bounds.top - 40,
      config: { ...DEFAULT_CONFIGS[label] } || {},
      status: "idle",
    };
    setRFNodes(prev => [...prev, toRFNode(wn)]);
    addLog("system", `Added node: ${label}`, "info");
  }, [setRFNodes, addLog]);

  const updateNodeConfig = useCallback((id: string, config: Record<string, unknown>) => {
    setRFNodes(prev => prev.map(n => n.id === id ? { ...n, data: { ...n.data, config } } : n));
    setSelectedNode(prev => prev?.id === id ? { ...prev, config } : prev);
  }, [setRFNodes]);

  const setNodeStatus = useCallback((id: string, status: WorkflowNode["status"], output?: Record<string, unknown>) => {
    setRFNodes(prev => prev.map(n => n.id === id ? { ...n, data: { ...n.data, status, output: output ?? n.data.output } } : n));
    setSelectedNode(prev => prev?.id === id ? { ...prev, status, output: output ?? prev.output } : prev);
  }, [setRFNodes]);

  const handleRun = async () => {
    if (rfNodes.length === 0) { addLog("system", "No nodes on canvas.", "error"); return; }
    const triggerNodes = rfNodes.filter(n => n.data.type === "trigger");
    if (triggerNodes.length === 0) { addLog("system", "Add a trigger node to start.", "error"); return; }

    setRunStatus("running");
    startTimeRef.current = Date.now();
    rfNodes.forEach(n => setNodeStatus(n.id, "idle"));
    addLog("system", `Starting: ${wfName}`, "success");

    const wfNodes: WorkflowNode[] = rfNodes.map(n => ({ ...n.data, x: n.position.x, y: n.position.y }));
    const wfEdges = rfEdges.map(e => ({ from: e.source, to: e.target }));

    const result = await runWorkflow(
      wfNodes, wfEdges,
      (id) => { setNodeStatus(id, "running"); addLog(rfNodes.find(n => n.id === id)?.data.label || id, "Executing...", "ai"); },
      (id, output) => { setNodeStatus(id, "done", output); addLog(rfNodes.find(n => n.id === id)?.data.label || id, "Complete ✓", "success"); },
      (id, err) => { setNodeStatus(id, "error"); addLog(rfNodes.find(n => n.id === id)?.data.label || id, `Error: ${err}`, "error"); },
    );

    const status = result.success ? "success" : "error";
    setRunStatus(status);
    addLog("system", `Finished in ${result.steps.reduce((a, s) => a + s.duration_ms, 0)}ms · ${result.tokensUsed} tokens`, result.success ? "success" : "error");

    // Persist to localStorage for Runs page
    const run = { id: `run_${Date.now()}`, workflowName: wfName, status, steps: result.steps, duration: result.steps.reduce((a, s) => a + s.duration_ms, 0), startTime: Date.now(), tokensUsed: result.tokensUsed };
    const prev = JSON.parse(localStorage.getItem("flowai_runs") || "[]");
    localStorage.setItem("flowai_runs", JSON.stringify([run, ...prev].slice(0, 50)));
  };

  const saveApiKeyHandler = () => {
    setApiKey(apiKeyInput.trim());
    setModel(modelInput);
    setShowApiModal(false);
    addLog("system", apiKeyInput ? `API key saved. Model: ${modelInput}` : "Simulation mode (no API key)", "success");
  };

  return (
    <div className="h-screen bg-[#0a0a0b] text-white flex flex-col overflow-hidden">
      {/* Top bar */}
      <div className="h-12 bg-[#111113] border-b border-white/8 flex items-center px-4 gap-3 flex-shrink-0 z-10">
        <Link href="/" className="flex items-center gap-2 mr-3">
          <div className="w-5 h-5 bg-[#6ee7b7] rounded flex items-center justify-center">
            <svg viewBox="0 0 14 14" fill="none" className="w-3 h-3"><path d="M2 7h3M9 7h3M7 2v3M7 9v3" stroke="#0a0a0b" strokeWidth="1.8" strokeLinecap="round"/><circle cx="7" cy="7" r="2" fill="#0a0a0b"/></svg>
          </div>
          <span className="text-xs font-semibold">FlowAI Studio</span>
        </Link>
        {[["Dashboard","/dashboard"],["Editor","/editor"],["Templates","/templates"],["Runs","/runs"]].map(([label, href]) => (
          <Link key={href} href={href} className={`text-xs px-3 py-1 rounded-md transition-colors ${href === "/editor" ? "bg-[#18181b] text-white" : "text-white/40 hover:text-white"}`}>{label}</Link>
        ))}
        <div className="ml-auto flex items-center gap-2">
          <div className={`w-1.5 h-1.5 rounded-full ${getApiKey() ? "bg-[#6ee7b7]" : "bg-white/20"} animate-pulse`} />
          <button onClick={() => setShowApiModal(true)} className="px-3 py-1 text-xs border border-white/8 rounded-md hover:bg-white/5 transition-colors">⚙ API Key</button>
          <button
            onClick={handleRun}
            disabled={runStatus === "running"}
            className="px-4 py-1.5 bg-[#6ee7b7] text-[#0a0a0b] text-xs font-semibold rounded-md hover:bg-[#34d399] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {runStatus === "running" ? "⏳ Running..." : "▶ Run Workflow"}
          </button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <div className="w-52 bg-[#111113] border-r border-white/8 flex flex-col overflow-y-auto flex-shrink-0">
          <div className="p-3">
            <div className="text-[10px] font-semibold text-white/25 uppercase tracking-wider mb-2 px-1">Workflows</div>
            {TEMPLATES.slice(0, 3).map(t => (
              <button key={t.id} onClick={() => loadTemplate(t.id)} className={`w-full flex items-center gap-2 px-2 py-2 rounded-md text-xs transition-colors text-left ${wfName === t.name ? "bg-[#18181b] text-white" : "text-white/40 hover:bg-[#18181b] hover:text-white"}`}>
                <div className="w-2 h-2 rounded-full bg-[#6ee7b7] flex-shrink-0" />
                {t.name}
              </button>
            ))}
            <button onClick={() => { setRFNodes([]); setRFEdges([]); setWfName("Untitled Workflow"); }} className="w-full flex items-center gap-2 px-2 py-2 rounded-md text-xs text-white/30 hover:bg-[#18181b] hover:text-white transition-colors mt-1">
              <div className="w-2 h-2 rounded-full border border-white/20 flex-shrink-0" />
              + New Workflow
            </button>
          </div>

          <div className="p-3 border-t border-white/8 mt-2">
            <div className="text-[10px] font-semibold text-white/25 uppercase tracking-wider mb-2 px-1">Node Types</div>
            {PALETTE_ITEMS.map((item, i) => (
              <div
                key={i}
                draggable
                onDragStart={e => { e.dataTransfer.setData("nodeType", item.type); e.dataTransfer.setData("nodeLabel", item.label); }}
                className="flex items-center gap-2 px-2 py-1.5 rounded-md cursor-grab hover:bg-[#18181b] transition-colors mb-0.5"
              >
                <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: NODE_COLORS[item.type] }} />
                <span className="text-xs text-white/40">{item.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Canvas area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Canvas toolbar */}
          <div className="h-10 bg-[#111113] border-b border-white/8 flex items-center px-4 gap-3 flex-shrink-0">
            <span className="text-sm font-semibold tracking-tight">{wfName}</span>
            <span className="text-xs text-white/25">{rfNodes.length} nodes · {rfEdges.length} edges</span>
            <div className="ml-auto flex gap-2">
              <button onClick={() => loadTemplate("support")} className="text-[11px] px-2.5 py-1 border border-white/8 rounded hover:bg-white/5 transition-colors text-white/40">Support Triage</button>
              <button onClick={() => loadTemplate("form")} className="text-[11px] px-2.5 py-1 border border-white/8 rounded hover:bg-white/5 transition-colors text-white/40">Form Pipeline</button>
              <button onClick={() => loadTemplate("doc")} className="text-[11px] px-2.5 py-1 border border-white/8 rounded hover:bg-white/5 transition-colors text-white/40">Doc Extractor</button>
              <button onClick={() => { setRFNodes([]); setRFEdges([]); }} className="text-[11px] px-2.5 py-1 border border-white/8 rounded hover:bg-white/5 transition-colors text-white/40">Clear</button>
            </div>
          </div>

          {/* React Flow canvas */}
          <div
            className="flex-1 overflow-hidden"
            onDragOver={e => e.preventDefault()}
            onDrop={dropNode}
          >
            <ReactFlow
              nodes={rfNodes}
              edges={rfEdges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={onConnect}
              onNodeClick={onNodeClick}
              onPaneClick={onPaneClick}
              nodeTypes={nodeTypes}
              fitView
              fitViewOptions={{ padding: 0.2 }}
              defaultEdgeOptions={{ type: "smoothstep", style: { stroke: "rgba(110,231,183,0.35)", strokeWidth: 2 } }}
            >
              <Background variant={BackgroundVariant.Dots} color="rgba(255,255,255,0.05)" gap={28} size={1} />
              <Controls style={{ background: "#111113", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 8 }} />
              <MiniMap style={{ background: "#111113", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 8 }} nodeColor={() => "#18181b"} />
            </ReactFlow>
          </div>

          {/* Logs */}
          <LogsPanel logs={logs} onClear={() => { setLogs([]); startTimeRef.current = Date.now(); }} runStatus={runStatus} />
        </div>

        {/* Inspector */}
        <Inspector node={selectedNode} onUpdate={updateNodeConfig} />
      </div>

      {/* API Key Modal */}
      {showApiModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-8">
          <div className="bg-[#111113] border border-white/13 rounded-xl w-full max-w-md overflow-hidden">
            <div className="px-5 py-4 border-b border-white/8 flex items-center justify-between">
              <span className="text-sm font-semibold">Configure API Key</span>
              <button onClick={() => setShowApiModal(false)} className="text-white/30 hover:text-white text-lg">✕</button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="text-xs text-white/40 block mb-1.5">Anthropic API Key</label>
                <input
                  type="password"
                  className="w-full bg-[#18181b] border border-white/8 rounded-lg text-white text-xs px-3 py-2 outline-none focus:border-[#6ee7b7]/50 font-mono"
                  placeholder="sk-ant-..."
                  value={apiKeyInput}
                  onChange={e => setApiKeyInput(e.target.value)}
                />
              </div>
              <div>
                <label className="text-xs text-white/40 block mb-1.5">Model</label>
                <select
                  className="w-full bg-[#18181b] border border-white/8 rounded-lg text-white text-xs px-3 py-2 outline-none"
                  value={modelInput}
                  onChange={e => setModelInput(e.target.value)}
                >
                  <option value="claude-sonnet-4-20250514">claude-sonnet-4 (recommended)</option>
                  <option value="claude-haiku-4-5-20251001">claude-haiku-4 (fast)</option>
                </select>
              </div>
              <div className="bg-white/3 rounded-lg p-3 text-xs text-white/30 leading-relaxed">
                Without an API key, the workflow runs in <strong className="text-white/50">simulation mode</strong> with realistic mock outputs. Add a key for real Claude-powered results.
              </div>
            </div>
            <div className="px-5 py-3 border-t border-white/8 flex gap-2 justify-end">
              <button onClick={() => setShowApiModal(false)} className="px-4 py-1.5 text-xs border border-white/8 rounded-md hover:bg-white/5 transition-colors">Cancel</button>
              <button onClick={saveApiKeyHandler} className="px-4 py-1.5 bg-[#6ee7b7] text-[#0a0a0b] text-xs font-semibold rounded-md hover:bg-[#34d399] transition-colors">Save Key</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
