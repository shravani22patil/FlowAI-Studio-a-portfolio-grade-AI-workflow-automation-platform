"use client";
import { useEffect, useRef } from "react";

export interface LogEntry {
  time: string;
  node: string;
  msg: string;
  type: "info" | "success" | "error" | "ai" | "";
}

interface Props {
  logs: LogEntry[];
  onClear: () => void;
  runStatus: "idle" | "running" | "success" | "error";
}

const typeColors: Record<string, string> = {
  success: "#6ee7b7",
  error: "#f87171",
  ai: "#a78bfa",
  info: "#60a5fa",
  "": "rgba(255,255,255,0.4)",
};

export function LogsPanel({ logs, onClear, runStatus }: Props) {
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }
  }, [logs]);

  const statusLabel = {
    idle: { text: "Idle", color: "rgba(255,255,255,0.2)" },
    running: { text: "Running...", color: "#fbbf24" },
    success: { text: "✓ Completed", color: "#6ee7b7" },
    error: { text: "✗ Failed", color: "#f87171" },
  }[runStatus];

  return (
    <div className="h-48 bg-[#111113] border-t border-white/8 flex flex-col flex-shrink-0">
      <div className="px-4 py-2 border-b border-white/8 flex items-center gap-3 flex-shrink-0">
        <span className="text-[10px] font-semibold text-white/30 uppercase tracking-wider">Execution Log</span>
        <span className="text-[11px] font-medium" style={{ color: statusLabel.color }}>{statusLabel.text}</span>
        <button
          onClick={onClear}
          className="ml-auto text-[10px] px-2 py-0.5 bg-white/5 border border-white/8 rounded hover:bg-white/8 transition-colors text-white/30"
        >
          Clear
        </button>
      </div>
      <div ref={bodyRef} className="flex-1 overflow-y-auto px-4 py-2 font-mono text-[11px] leading-relaxed">
        {logs.map((log, i) => (
          <div key={i} className="flex gap-3 mb-0.5">
            <span className="text-white/20 flex-shrink-0 w-14">{log.time}s</span>
            <span className="text-[#60a5fa] flex-shrink-0 min-w-[110px] truncate">{log.node}</span>
            <span style={{ color: typeColors[log.type] || typeColors[""] }}>{log.msg}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
