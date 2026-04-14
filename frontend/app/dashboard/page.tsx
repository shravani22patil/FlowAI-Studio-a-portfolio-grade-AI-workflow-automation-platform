"use client";
import Link from "next/link";
import { TEMPLATES } from "@/lib/templates";

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-[#0a0a0b] text-white">
      {/* Top bar */}
      <div className="h-12 bg-[#111113] border-b border-white/8 flex items-center px-6 gap-4">
        <Link href="/" className="flex items-center gap-2 mr-4">
          <div className="w-5 h-5 bg-[#6ee7b7] rounded flex items-center justify-center">
            <svg viewBox="0 0 14 14" fill="none" className="w-3 h-3"><path d="M2 7h3M9 7h3M7 2v3M7 9v3" stroke="#0a0a0b" strokeWidth="1.8" strokeLinecap="round"/><circle cx="7" cy="7" r="2" fill="#0a0a0b"/></svg>
          </div>
          <span className="text-xs font-semibold">FlowAI Studio</span>
        </Link>
        {[["Dashboard","/dashboard"],["Editor","/editor"],["Templates","/templates"],["Runs","/runs"]].map(([label, href]) => (
          <Link key={href} href={href} className={`text-xs px-3 py-1 rounded-md transition-colors ${href === "/dashboard" ? "bg-[#18181b] text-white" : "text-white/40 hover:text-white"}`}>{label}</Link>
        ))}
      </div>

      <div className="max-w-5xl mx-auto px-8 py-10">
        <h1 className="text-xl font-semibold tracking-tight mb-1">Dashboard</h1>
        <p className="text-sm text-white/40 mb-8">Your workflow automations and activity</p>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-3 mb-10">
          {[
            { label: "Total Workflows", value: "3", change: "active" },
            { label: "Templates", value: "6", change: "available" },
            { label: "Node Types", value: "13", change: "supported" },
            { label: "AI Models", value: "2", change: "Claude Sonnet + Haiku" },
          ].map((s, i) => (
            <div key={i} className="bg-[#111113] border border-white/8 rounded-xl p-5">
              <div className="text-xs text-white/40 mb-2">{s.label}</div>
              <div className="text-2xl font-semibold tracking-tight">{s.value}</div>
              <div className="text-xs text-[#6ee7b7] mt-1">{s.change}</div>
            </div>
          ))}
        </div>

        {/* Workflows */}
        <h2 className="text-sm font-semibold mb-4">Your Workflows</h2>
        <div className="grid grid-cols-3 gap-3 mb-10">
          {TEMPLATES.slice(0, 3).map((t) => (
            <Link key={t.id} href={`/editor?template=${t.id}`} className="bg-[#111113] border border-white/8 rounded-xl p-5 hover:border-white/20 hover:bg-[#18181b] transition-all block">
              <div className="text-2xl mb-3">{t.icon}</div>
              <div className="text-sm font-semibold mb-2">{t.name}</div>
              <div className="text-xs text-white/40 leading-relaxed mb-4">{t.description}</div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 bg-[#6ee7b7]/12 text-[#6ee7b7] text-[10px] font-semibold rounded">Active</span>
                <span className="text-[10px] text-white/30">{t.nodes.length} nodes</span>
                <span className="text-[10px] text-white/30 ml-auto">Open →</span>
              </div>
            </Link>
          ))}
        </div>

        {/* Quick links */}
        <h2 className="text-sm font-semibold mb-4">Quick Actions</h2>
        <div className="flex gap-3">
          <Link href="/editor" className="flex-1 bg-[#111113] border border-white/8 rounded-xl p-5 hover:border-white/15 transition-colors">
            <div className="text-lg mb-2">◈</div>
            <div className="text-sm font-semibold mb-1">New Workflow</div>
            <div className="text-xs text-white/40">Start with a blank canvas</div>
          </Link>
          <Link href="/templates" className="flex-1 bg-[#111113] border border-white/8 rounded-xl p-5 hover:border-white/15 transition-colors">
            <div className="text-lg mb-2">◑</div>
            <div className="text-sm font-semibold mb-1">Browse Templates</div>
            <div className="text-xs text-white/40">6 real business automations</div>
          </Link>
          <Link href="/runs" className="flex-1 bg-[#111113] border border-white/8 rounded-xl p-5 hover:border-white/15 transition-colors">
            <div className="text-lg mb-2">◉</div>
            <div className="text-sm font-semibold mb-1">View Run History</div>
            <div className="text-xs text-white/40">Inspect execution traces</div>
          </Link>
        </div>
      </div>
    </div>
  );
}
