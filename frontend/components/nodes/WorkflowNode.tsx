"use client";
import { memo } from "react";
import { Handle, Position } from "reactflow";
import type { WorkflowNode } from "@/lib/types";
import { NODE_COLORS, NODE_TYPE_LABELS } from "@/lib/types";

const ICONS: Record<string, string> = {
  trigger: "▷", ai: "⬡", agent: "◉", logic: "◈", action: "▦",
};

interface Props {
  data: WorkflowNode & { selected?: boolean };
}

function StatusBadge({ status }: { status?: string }) {
  if (!status || status === "idle") return null;
  const map: Record<string, { color: string; label: string }> = {
    running: { color: "#fbbf24", label: "Running..." },
    done: { color: "#6ee7b7", label: "✓ Complete" },
    error: { color: "#f87171", label: "✗ Error" },
  };
  const s = map[status];
  if (!s) return null;
  return (
    <div className="flex items-center gap-1.5 mt-1.5">
      {status === "running" && (
        <div className="w-2.5 h-2.5 rounded-full border border-transparent border-t-[#fbbf24] animate-spin" style={{ borderTopColor: "#fbbf24" }} />
      )}
      <span style={{ color: s.color }} className="text-[10px] font-medium">{s.label}</span>
    </div>
  );
}

export const WorkflowNodeComponent = memo(({ data }: Props) => {
  const color = NODE_COLORS[data.type];
  const typeLabel = NODE_TYPE_LABELS[data.type];
  const icon = ICONS[data.type] || "○";

  let desc = "";
  if (data.type === "trigger") desc = `"${String(data.config?.inputText || "").substring(0, 45)}..."`;
  else if (data.type === "ai") desc = String(data.config?.prompt || "").substring(0, 55) + "...";
  else if (data.type === "agent") desc = "Dynamic routing based on context";
  else if (data.type === "logic") desc = `If: ${data.config?.condition || "condition"}`;
  else if (data.type === "action") {
    if (data.label === "Email Draft") desc = `To: ${data.config?.to || "recipient"}`;
    else if (data.label === "Save Output") desc = `Key: ${data.config?.key || "result"}`;
    else desc = data.label;
  }

  const borderColor = data.status === "running" ? "#fbbf24"
    : data.status === "done" ? "#6ee7b7"
    : data.status === "error" ? "#f87171"
    : "rgba(255,255,255,0.13)";

  return (
    <div
      style={{ borderColor }}
      className="bg-[#111113] border rounded-xl min-w-[170px] max-w-[220px] shadow-lg transition-all duration-200"
    >
      {data.type !== "trigger" && (
        <Handle type="target" position={Position.Left} style={{ background: "#18181b", border: "1.5px solid rgba(255,255,255,0.15)", width: 10, height: 10 }} />
      )}

      <div className="flex items-center gap-2 px-3 py-2.5 border-b border-white/8">
        <div className="w-5 h-5 rounded flex items-center justify-center text-xs flex-shrink-0" style={{ background: color + "22" }}>
          <span style={{ color }}>{icon}</span>
        </div>
        <span className="text-xs font-semibold flex-1 truncate">{data.label}</span>
        <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded" style={{ background: color + "18", color }}>
          {typeLabel}
        </span>
      </div>

      <div className="px-3 py-2">
        <div className="text-[11px] text-white/40 leading-snug line-clamp-2">{desc}</div>
        <StatusBadge status={data.status} />
      </div>

      {data.type !== "action" && (
        <Handle type="source" position={Position.Right} style={{ background: "#18181b", border: "1.5px solid rgba(255,255,255,0.15)", width: 10, height: 10 }} />
      )}
    </div>
  );
});

WorkflowNodeComponent.displayName = "WorkflowNodeComponent";
