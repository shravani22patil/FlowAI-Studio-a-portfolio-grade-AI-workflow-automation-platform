"use client";
import { useState } from "react";
import type { WorkflowNode } from "@/lib/types";
import { NODE_TYPE_LABELS } from "@/lib/types";

interface Props {
  node: WorkflowNode | null;
  onUpdate: (id: string, config: Record<string, unknown>) => void;
}

type Tab = "config" | "output" | "prompt";

function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <div className="mb-4">
      <div className="text-[11px] font-medium text-white/40 mb-1.5">{label}</div>
      {children}
      {hint && <div className="text-[10px] text-white/25 mt-1">{hint}</div>}
    </div>
  );
}

const inputCls = "w-full bg-[#18181b] border border-white/8 rounded-md text-white text-xs px-2.5 py-1.5 outline-none focus:border-[#6ee7b7]/50 transition-colors resize-none";

export function Inspector({ node, onUpdate }: Props) {
  const [tab, setTab] = useState<Tab>("config");

  const update = (key: string, val: unknown) => {
    if (!node) return;
    onUpdate(node.id, { ...node.config, [key]: val });
  };

  const tabs: { id: Tab; label: string }[] = [
    { id: "config", label: "Config" },
    { id: "output", label: "Output" },
    { id: "prompt", label: "Prompt" },
  ];

  return (
    <div className="w-72 bg-[#111113] border-l border-white/8 flex flex-col flex-shrink-0 overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-white/8 flex items-center gap-2">
        <span className="text-xs font-semibold truncate">{node ? node.label : "Inspector"}</span>
        {node && (
          <span className="text-[9px] font-semibold px-1.5 py-0.5 bg-white/8 rounded text-white/40 ml-auto">
            {NODE_TYPE_LABELS[node.type]}
          </span>
        )}
      </div>

      {/* Tabs */}
      <div className="flex border-b border-white/8">
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex-1 py-2 text-[11px] font-medium transition-colors border-b-2 ${tab === t.id ? "text-white border-[#6ee7b7]" : "text-white/30 border-transparent hover:text-white/60"}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-4">
        {!node ? (
          <div className="text-center py-12 text-white/20">
            <div className="text-3xl mb-3 opacity-30">◈</div>
            <div className="text-xs">Click a node to configure it</div>
          </div>
        ) : (
          <>
            {/* CONFIG TAB */}
            {tab === "config" && (
              <div>
                {node.type === "trigger" && (
                  <Field label="Input Text" hint="This text is passed as input to the first AI node">
                    <textarea
                      className={inputCls}
                      rows={6}
                      value={String(node.config.inputText || "")}
                      onChange={e => update("inputText", e.target.value)}
                    />
                  </Field>
                )}

                {(node.type === "ai" || node.type === "agent") && (
                  <>
                    <Field label="System Prompt">
                      <textarea
                        className={`${inputCls} font-mono`}
                        rows={8}
                        value={String(node.type === "agent" ? node.config.instructions || "" : node.config.prompt || "")}
                        onChange={e => update(node.type === "agent" ? "instructions" : "prompt", e.target.value)}
                      />
                    </Field>
                    {node.type === "ai" && (
                      <Field label={`Temperature: ${node.config.temperature ?? 0.3}`}>
                        <input
                          type="range" min="0" max="1" step="0.1"
                          value={Number(node.config.temperature ?? 0.3)}
                          onChange={e => update("temperature", parseFloat(e.target.value))}
                          className="w-full accent-[#6ee7b7]"
                        />
                      </Field>
                    )}
                  </>
                )}

                {node.type === "logic" && (
                  <>
                    <Field label="Condition" hint="Uses previous node output fields. E.g. confidence > 0.8">
                      <input className={inputCls} type="text" value={String(node.config.condition || "")} onChange={e => update("condition", e.target.value)} />
                    </Field>
                    <Field label="True Branch Label">
                      <input className={inputCls} type="text" value={String(node.config.trueLabel || "True")} onChange={e => update("trueLabel", e.target.value)} />
                    </Field>
                    <Field label="False Branch Label">
                      <input className={inputCls} type="text" value={String(node.config.falseLabel || "False")} onChange={e => update("falseLabel", e.target.value)} />
                    </Field>
                  </>
                )}

                {node.type === "action" && node.label === "Email Draft" && (
                  <>
                    <Field label="To"><input className={inputCls} type="text" value={String(node.config.to || "")} onChange={e => update("to", e.target.value)} /></Field>
                    <Field label="Subject"><input className={inputCls} type="text" value={String(node.config.subject || "")} onChange={e => update("subject", e.target.value)} /></Field>
                    <Field label="Body" hint="Use {{field}} to reference previous outputs">
                      <textarea className={inputCls} rows={4} value={String(node.config.body || "")} onChange={e => update("body", e.target.value)} />
                    </Field>
                  </>
                )}

                {node.type === "action" && node.label === "Save Output" && (
                  <Field label="Storage Key">
                    <input className={inputCls} type="text" value={String(node.config.key || "")} onChange={e => update("key", e.target.value)} />
                  </Field>
                )}

                {node.type === "action" && node.label === "Export JSON" && (
                  <Field label="Filename">
                    <input className={inputCls} type="text" value={String(node.config.filename || "output.json")} onChange={e => update("filename", e.target.value)} />
                  </Field>
                )}
              </div>
            )}

            {/* OUTPUT TAB */}
            {tab === "output" && (
              <div>
                {node.output ? (
                  <>
                    <div className="text-[10px] text-white/30 uppercase tracking-wider mb-2">Node Output</div>
                    <pre className="bg-[#0a0a0b] border border-white/8 rounded-lg p-3 text-[11px] text-white/50 font-mono leading-relaxed overflow-auto max-h-64">
                      {JSON.stringify(node.output, null, 2)}
                    </pre>
                    <div className="mt-3">
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${node.status === "done" ? "bg-[#6ee7b7]/12 text-[#6ee7b7]" : node.status === "error" ? "bg-[#f87171]/12 text-[#f87171]" : "bg-white/8 text-white/40"}`}>
                        {node.status}
                      </span>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-12 text-white/20">
                    <div className="text-3xl mb-3 opacity-30">◉</div>
                    <div className="text-xs">Run the workflow to see output</div>
                  </div>
                )}
              </div>
            )}

            {/* PROMPT TAB */}
            {tab === "prompt" && (
              <div>
                {(node.type === "ai" || node.type === "agent") ? (
                  <>
                    <div className="text-[10px] text-white/30 uppercase tracking-wider mb-2">Prompt Template</div>
                    <pre className="bg-[#0a0a0b] border border-white/8 rounded-lg p-3 text-[11px] text-white/50 font-mono leading-relaxed overflow-auto max-h-48 whitespace-pre-wrap">
                      {String(node.type === "agent" ? node.config.instructions || "" : node.config.prompt || "")}
                    </pre>
                    <div className="mt-4 text-[11px] text-white/30 leading-relaxed bg-white/3 rounded-lg p-3">
                      Previous node outputs are automatically injected as context. Each AI node receives the full output chain from upstream nodes.
                    </div>
                  </>
                ) : (
                  <div className="text-xs text-white/30 py-8 text-center">This node type does not use a prompt.</div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
