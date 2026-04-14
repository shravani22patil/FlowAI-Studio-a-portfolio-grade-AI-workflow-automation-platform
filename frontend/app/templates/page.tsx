"use client";
import Link from "next/link";
import { TEMPLATES } from "@/lib/templates";
import { NODE_COLORS } from "@/lib/types";

export default function TemplatesPage() {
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
          <Link key={href} href={href} className={`text-xs px-3 py-1 rounded-md transition-colors ${href === "/templates" ? "bg-[#18181b] text-white" : "text-white/40 hover:text-white"}`}>{label}</Link>
        ))}
      </div>

      <div className="max-w-5xl mx-auto px-8 py-10">
        <h1 className="text-xl font-semibold tracking-tight mb-1">Template Gallery</h1>
        <p className="text-sm text-white/40 mb-8">Real business automation templates — click to open in editor</p>

        <div className="grid grid-cols-3 gap-4">
          {TEMPLATES.map((t) => (
            <Link
              key={t.id}
              href={`/editor?template=${t.id}`}
              className="bg-[#111113] border border-white/8 rounded-xl p-5 hover:border-[#6ee7b7]/40 hover:bg-[#18181b] transition-all block group"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="text-3xl">{t.icon}</div>
                <span className="text-[10px] font-medium px-2 py-0.5 bg-[#60a5fa]/12 text-[#60a5fa] rounded-full">{t.category}</span>
              </div>
              <div className="text-sm font-semibold mb-2">{t.name}</div>
              <div className="text-xs text-white/40 leading-relaxed mb-4">{t.description}</div>
              <div className="flex flex-wrap gap-1 mb-4">
                {t.node_labels.map((label, i) => {
                  const nodeType = t.nodes[i]?.type || "ai";
                  const color = NODE_COLORS[nodeType as keyof typeof NODE_COLORS];
                  return (
                    <span key={i} className="text-[10px] px-2 py-0.5 rounded border" style={{ borderColor: color + "44", color }}>
                      {label}
                    </span>
                  );
                })}
              </div>
              <div className="text-xs text-[#6ee7b7] opacity-0 group-hover:opacity-100 transition-opacity">Open in Editor →</div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
