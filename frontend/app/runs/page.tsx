"use client";
import Link from "next/link";
import { useState, useEffect } from "react";

interface RunStep {
  nodeId: string;
  nodeLabel: string;
  output?: Record<string, unknown>;
  error?: string;
  status: string;
  duration_ms: number;
  tokens?: number;
}

interface Run {
  id: string;
  workflowName: string;
  status: string;
  steps: RunStep[];
  duration: number;
  startTime: number;
  tokensUsed?: number;
}

export default function RunsPage() {
  const [runs, setRuns] = useState<Run[]>([]);
  const [selectedRun, setSelectedRun] = useState<Run | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem("flowai_runs");
    if (stored) {
      try { setRuns(JSON.parse(stored)); } catch {}
    }
  }, []);

  return (
    <div className="min-h-screen bg-[#0a0a0b] text-white">
      <div className="h-12 bg-[#111113] border-b border-white/8 flex items-center px-6 gap-4">
        <Link href="/" className="flex items-center gap-2 mr-4">
          <div className="w-5 h-5 bg-[#6ee7b7] rounded flex items-center justify-center">
            <svg viewBox="0 0 14 14" fill="none" className="w-3 h-3"><path d="M2 7h3M9 7h3M7 2v3M7 9v3" stroke="#0a0a0b" strokeWidth="1.8" strokeLinecap="round"/><circle cx="7" cy="7" r="2" fill="#0a0a0b"/></svg>
          </div>
          <span className="text-xs font-semibold">FlowAI Studio</span>
        </Link>
        {[["Dashboard","/dashboard"],["Editor","/editor"],["Templates","/templates"],["Runs","/runs"]].map(([label, href]) => (
          <Link key={href} href={href} className={`text-xs px-3 py-1 rounded-md transition-colors ${href === "/runs" ? "bg-[#18181b] text-white" : "text-white/40 hover:text-white"}`}>{label}</Link>
        ))}
      </div>

      <div className="flex h-[calc(100vh-48px)]">
        {/* Run list */}
        <div className="w-full max-w-2xl border-r border-white/8 overflow-y-auto">
          <div className="px-6 py-6">
            <h1 className="text-xl font-semibold tracking-tight mb-1">Run History</h1>
            <p className="text-sm text-white/40 mb-6">Execution traces for all workflow runs this session</p>

            {runs.length === 0 ? (
              <div className="text-center py-16 text-white/30">
                <div className="text-4xl mb-4 opacity-40">◉</div>
                <div className="text-sm">No runs yet.</div>
                <div className="text-xs mt-2">Go to the Editor and run a workflow.</div>
                <Link href="/editor" className="inline-block mt-4 px-4 py-2 bg-[#111113] border border-white/8 rounded-lg text-xs hover:border-white/20 transition-colors">Open Editor →</Link>
              </div>
            ) : (
              <div className="space-y-2">
                {runs.map((run) => (
                  <div
                    key={run.id}
                    onClick={() => setSelectedRun(run)}
                    className={`bg-[#111113] border rounded-xl p-4 cursor-pointer transition-all ${selectedRun?.id === run.id ? "border-[#6ee7b7]/40" : "border-white/8 hover:border-white/15"}`}
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${run.status === "success" ? "bg-[#6ee7b7]/12 text-[#6ee7b7]" : "bg-[#f87171]/12 text-[#f87171]"}`}>
                        {run.status === "success" ? "✓ Success" : "✗ Failed"}
                      </span>
                      <span className="text-sm font-semibold">{run.workflowName}</span>
                      <span className="text-xs text-white/30 ml-auto">{new Date(run.startTime).toLocaleTimeString()}</span>
                    </div>
                    <div className="flex gap-4 text-xs text-white/30">
                      <span>{run.steps.length} steps</span>
                      <span>{run.duration}ms</span>
                      {run.tokensUsed ? <span>{run.tokensUsed} tokens</span> : null}
                      <span className="font-mono text-[10px]">{run.id.slice(0, 14)}...</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Trace panel */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {selectedRun ? (
            <>
              <div className="mb-6">
                <div className="text-sm font-semibold mb-1">{selectedRun.workflowName}</div>
                <div className="flex gap-3 text-xs text-white/40">
                  <span className={`font-semibold ${selectedRun.status === "success" ? "text-[#6ee7b7]" : "text-[#f87171]"}`}>
                    {selectedRun.status === "success" ? "✓ Success" : "✗ Failed"}
                  </span>
                  <span>{selectedRun.duration}ms</span>
                  <span>{selectedRun.steps.length} steps</span>
                </div>
              </div>
              <div className="space-y-4">
                {selectedRun.steps.map((step, i) => (
                  <div key={i} className="bg-[#111113] border border-white/8 rounded-xl p-4">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-6 h-6 bg-[#18181b] rounded-full flex items-center justify-center text-[10px] font-semibold text-white/50">{i + 1}</div>
                      <span className="text-sm font-semibold">{step.nodeLabel}</span>
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${step.status === "done" ? "bg-[#6ee7b7]/12 text-[#6ee7b7]" : "bg-[#f87171]/12 text-[#f87171]"}`}>{step.status}</span>
                      <span className="text-[10px] text-white/30 ml-auto">{step.duration_ms}ms{step.tokens ? ` · ${step.tokens} tokens` : ""}</span>
                    </div>
                    {step.output && (
                      <pre className="bg-[#0a0a0b] border border-white/8 rounded-lg p-3 text-[11px] text-white/50 font-mono leading-relaxed overflow-x-auto max-h-48 overflow-y-auto">
                        {JSON.stringify(step.output, null, 2)}
                      </pre>
                    )}
                    {step.error && (
                      <div className="bg-[#f87171]/8 border border-[#f87171]/20 rounded-lg p-3 text-xs text-[#f87171]">{step.error}</div>
                    )}
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-full text-white/20 text-sm">
              Select a run to view its trace
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
