"use client";
import Link from "next/link";
import { motion } from "framer-motion";

const features = [
  { icon: "◈", title: "Visual Node Canvas", desc: "Drag-and-drop React Flow editor. Connect AI nodes, logic branches, and actions into pipelines without writing YAML." },
  { icon: "⬡", title: "AI-Native Steps", desc: "Built-in nodes for summarize, classify, extract fields, generate reply — all powered by Claude API with structured JSON output." },
  { icon: "◉", title: "Agent Router", desc: "An intelligent agent node that uses Claude to decide the next step dynamically based on context and confidence scores." },
  { icon: "▦", title: "Execution Traces", desc: "Every run logs node-by-node outputs. Step into failures, replay with new inputs, inspect the full payload chain." },
  { icon: "◑", title: "Template Gallery", desc: "6 real business templates: ticket triage, doc extraction, form pipelines, review analysis — ready to deploy." },
  { icon: "◐", title: "Open Alternative", desc: "No seat licensing. No per-automation fees. Self-hostable with Postgres + FastAPI backend." },
];

const stack = ["Next.js 15", "TypeScript", "React Flow", "Tailwind CSS", "FastAPI", "Claude API", "PostgreSQL", "Framer Motion"];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0a0a0b] text-white font-sans">
      {/* Nav */}
      <nav className="border-b border-white/8 px-8 h-12 flex items-center gap-6">
        <div className="flex items-center gap-2 mr-auto">
          <div className="w-6 h-6 bg-[#6ee7b7] rounded-md flex items-center justify-center">
            <svg viewBox="0 0 14 14" fill="none" className="w-3.5 h-3.5">
              <path d="M2 7h3M9 7h3M7 2v3M7 9v3" stroke="#0a0a0b" strokeWidth="1.8" strokeLinecap="round"/>
              <circle cx="7" cy="7" r="2" fill="#0a0a0b"/>
            </svg>
          </div>
          <span className="text-sm font-semibold tracking-tight">FlowAI Studio</span>
        </div>
        <Link href="/dashboard" className="text-xs text-white/50 hover:text-white transition-colors">Dashboard</Link>
        <Link href="/templates" className="text-xs text-white/50 hover:text-white transition-colors">Templates</Link>
        <Link href="/editor" className="px-3 py-1.5 bg-[#6ee7b7] text-[#0a0a0b] text-xs font-semibold rounded-md hover:bg-[#34d399] transition-colors">Open Editor →</Link>
      </nav>

      {/* Hero */}
      <div className="max-w-4xl mx-auto px-8 pt-20 pb-16">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#6ee7b7]/10 border border-[#6ee7b7]/20 rounded-full text-[#6ee7b7] text-xs font-medium mb-6">
            <div className="w-1.5 h-1.5 rounded-full bg-[#6ee7b7]" />
            Open Source · AI-Native · No Enterprise Pricing
          </div>
          <h1 className="text-5xl font-semibold tracking-tight leading-tight mb-4">
            Build AI workflows<br />
            <span className="text-[#6ee7b7]">without the complexity</span>
          </h1>
          <p className="text-lg text-white/50 leading-relaxed max-w-xl mb-8">
            FlowAI Studio is a visual, node-based workflow builder with native LLM steps, agent routing, and real-time execution traces. Ship AI automations in minutes.
          </p>
          <div className="flex gap-3">
            <Link href="/editor" className="px-5 py-2.5 bg-[#6ee7b7] text-[#0a0a0b] text-sm font-semibold rounded-lg hover:bg-[#34d399] transition-colors">Open Editor →</Link>
            <Link href="/templates" className="px-5 py-2.5 border border-white/13 text-sm font-medium rounded-lg hover:bg-white/5 transition-colors">Browse Templates</Link>
          </div>
        </motion.div>

        {/* Feature grid */}
        <motion.div
          className="grid grid-cols-3 gap-3 mt-16"
          initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }}
        >
          {features.map((f, i) => (
            <div key={i} className="bg-[#111113] border border-white/8 rounded-xl p-5 hover:border-white/15 transition-colors">
              <div className="text-2xl mb-3 opacity-80">{f.icon}</div>
              <div className="text-sm font-semibold mb-2">{f.title}</div>
              <div className="text-xs text-white/40 leading-relaxed">{f.desc}</div>
            </div>
          ))}
        </motion.div>

        {/* Differentiation */}
        <motion.div
          className="mt-12 bg-[#111113] border border-white/8 rounded-xl p-6"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}
        >
          <h2 className="text-sm font-semibold mb-4">How FlowAI differs from Zapier / n8n</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-white/8">
                  <th className="text-left pb-2 text-white/30 font-medium">Feature</th>
                  <th className="pb-2 text-white/30 font-medium">Zapier / n8n</th>
                  <th className="pb-2 text-[#6ee7b7] font-medium">FlowAI Studio</th>
                </tr>
              </thead>
              <tbody className="text-white/50">
                {[
                  ["Primary use case","API integrations","LLM text processing"],
                  ["AI support","Bolted-on","Native, first-class"],
                  ["Structured outputs","Manual mapping","Automatic JSON schema"],
                  ["Agent routing","Not supported","Built-in agent node"],
                  ["Run traces","Limited","Full step-by-step"],
                  ["Pricing","Per-task fees","Self-hosted, open"],
                ].map(([f, a, b], i) => (
                  <tr key={i} className="border-b border-white/5">
                    <td className="py-2 text-white/70">{f}</td>
                    <td className="py-2 text-center">{a}</td>
                    <td className="py-2 text-center text-[#6ee7b7]">{b}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* Stack */}
        <div className="mt-8 flex flex-wrap gap-2">
          {stack.map(s => (
            <span key={s} className="px-3 py-1 bg-white/5 border border-white/8 rounded-full text-xs text-white/40">{s}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
