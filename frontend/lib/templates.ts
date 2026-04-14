import type { WorkflowNode, WorkflowEdge, Template } from "./types";

export const TEMPLATES: Template[] = [
  {
    id: "support", name: "Support Ticket Triage", icon: "🎫",
    description: "Classify support tickets, detect sentiment, assign priority, and route to the right team.",
    category: "Customer Support", node_labels: ["Manual Input","Classify","Extract Fields","Agent Router","Email Draft"],
    nodes: [
      { id:"n1", type:"trigger", label:"Manual Input", x:60, y:140, config:{ inputText:"Customer complaint: I was charged twice for my subscription last month and need an immediate refund. Order #45892. This is unacceptable and I want to cancel if not resolved." } },
      { id:"n2", type:"ai", label:"Classify", x:280, y:80, config:{ prompt:'Classify the support ticket. Return JSON: {"category":"billing|technical|general","priority":"high|medium|low","sentiment":"negative|neutral|positive","confidence":0.95}', temperature:0.2 } },
      { id:"n3", type:"ai", label:"Extract Fields", x:280, y:220, config:{ prompt:'Extract structured data from the support ticket. Return JSON: {"customer_intent":"...","order_number":"...","urgency":"high|medium|low","requested_action":"..."}', temperature:0.2 } },
      { id:"n4", type:"agent", label:"Agent Router", x:510, y:150, config:{ instructions:'Based on classification and extracted fields, decide routing. Return JSON: {"decision":"auto-reply|escalate|archive","reason":"...","next_team":"billing|support|management","confidence":0.9}' } },
      { id:"n5", type:"action", label:"Email Draft", x:720, y:150, config:{ to:"support-team@company.com", subject:"[AI Routed] Support Ticket", body:"Decision: {{decision}}\nTeam: {{next_team}}\nReason: {{reason}}" } },
    ],
    edges: [{ from:"n1", to:"n2" },{ from:"n1", to:"n3" },{ from:"n2", to:"n4" },{ from:"n3", to:"n4" },{ from:"n4", to:"n5" }],
  },
  {
    id: "form", name: "Form → Summarize → Email", icon: "📋",
    description: "Process form submissions, generate AI summaries, classify intent, and draft email responses.",
    category: "Lead Management", node_labels: ["Manual Input","Summarize","Classify","Generate Reply","Email Draft"],
    nodes: [
      { id:"n1", type:"trigger", label:"Manual Input", x:60, y:160, config:{ inputText:"Name: Sarah Johnson\nEmail: sarah@startup.io\nMessage: We are a 50-person startup and need enterprise pricing for your AI automation platform. We process about 10,000 documents per month and need SLA guarantees." } },
      { id:"n2", type:"ai", label:"Summarize", x:280, y:100, config:{ prompt:'Summarize this form submission. Return JSON: {"summary":"...","requester_name":"...","company_size":"...","key_need":"..."}', temperature:0.3 } },
      { id:"n3", type:"ai", label:"Classify", x:280, y:240, config:{ prompt:'Classify this lead. Return JSON: {"lead_type":"enterprise|smb|individual","intent":"purchase|demo|inquiry","score":85,"priority":"high|medium|low"}', temperature:0.2 } },
      { id:"n4", type:"ai", label:"Generate Reply", x:510, y:160, config:{ prompt:'Generate a professional sales reply. Return JSON: {"reply":"...","subject":"...","cta":"schedule a demo","follow_up_days":2}', temperature:0.5 } },
      { id:"n5", type:"action", label:"Email Draft", x:720, y:160, config:{ to:"lead@example.com", subject:"{{subject}}", body:"{{reply}}" } },
    ],
    edges: [{ from:"n1", to:"n2" },{ from:"n1", to:"n3" },{ from:"n2", to:"n4" },{ from:"n3", to:"n4" },{ from:"n4", to:"n5" }],
  },
  {
    id: "doc", name: "Document Field Extractor", icon: "📄",
    description: "Extract structured fields from documents, summarize, and export clean JSON data.",
    category: "Document Processing", node_labels: ["Manual Input","Extract Fields","Summarize","If/Else","Export JSON"],
    nodes: [
      { id:"n1", type:"trigger", label:"Manual Input", x:60, y:160, config:{ inputText:"Invoice #INV-2024-892\nDate: January 15, 2024\nFrom: TechCorp Solutions Ltd\nTo: Acme Industries\nItems: Cloud hosting (3 months) - $2,400, Setup fee - $500, Support - $300\nTotal: $3,200\nDue: February 15, 2024" } },
      { id:"n2", type:"ai", label:"Extract Fields", x:270, y:160, config:{ prompt:'Extract all invoice fields. Return JSON: {"invoice_number":"...","date":"...","vendor":"...","client":"...","total":"...","due_date":"...","line_items":[{"description":"...","amount":"..."}]}', temperature:0.1 } },
      { id:"n3", type:"ai", label:"Summarize", x:490, y:100, config:{ prompt:'Summarize the document and flag issues. Return JSON: {"summary":"...","amount_due":"...","risk_flags":[],"auto_approve":true}', temperature:0.2 } },
      { id:"n4", type:"logic", label:"If/Else", x:490, y:240, config:{ condition:'auto_approve === true', trueLabel:"Auto-Approve", falseLabel:"Needs Review" } },
      { id:"n5", type:"action", label:"Export JSON", x:720, y:160, config:{ filename:"invoice_extracted.json" } },
    ],
    edges: [{ from:"n1", to:"n2" },{ from:"n2", to:"n3" },{ from:"n2", to:"n4" },{ from:"n3", to:"n5" },{ from:"n4", to:"n5" }],
  },
  {
    id: "review", name: "Review Sentiment Pipeline", icon: "⭐",
    description: "Analyze customer reviews for sentiment, classify urgency, and route negative reviews.",
    category: "Customer Analytics", node_labels: ["Manual Input","Classify","Agent Router","Email Draft","Save Output"],
    nodes: [
      { id:"n1", type:"trigger", label:"Manual Input", x:60, y:160, config:{ inputText:"Review: The onboarding was confusing and the support team took 3 days to respond. I'm considering switching to a competitor unless things improve." } },
      { id:"n2", type:"ai", label:"Classify", x:270, y:160, config:{ prompt:'Classify this review. Return JSON: {"sentiment":"positive|neutral|negative","urgency":"high|medium|low","topics":["support","onboarding"],"churn_risk":0.75}', temperature:0.2 } },
      { id:"n3", type:"agent", label:"Agent Router", x:490, y:160, config:{ instructions:'Based on sentiment and churn risk, decide action. Return JSON: {"action":"escalate_to_csm|send_apology|archive","priority":"...","response_sla_hours":4}' } },
      { id:"n4", type:"action", label:"Email Draft", x:700, y:100, config:{ to:"csm-team@company.com", subject:"[Churn Risk] Review Flagged", body:"Action: {{action}}\nPriority: {{priority}}" } },
      { id:"n5", type:"action", label:"Save Output", x:700, y:240, config:{ key:"review_analysis", format:"json" } },
    ],
    edges: [{ from:"n1", to:"n2" },{ from:"n2", to:"n3" },{ from:"n3", to:"n4" },{ from:"n3", to:"n5" }],
  },
  {
    id: "content", name: "Content Rewriter", icon: "✍️",
    description: "Take raw marketing copy, improve tone with AI, classify content type, and export.",
    category: "Content Operations", node_labels: ["Manual Input","Custom Prompt","Classify","Export JSON"],
    nodes: [
      { id:"n1", type:"trigger", label:"Manual Input", x:60, y:160, config:{ inputText:"Our product does stuff that makes things better for people who need to do things faster. It's really good and you should buy it." } },
      { id:"n2", type:"ai", label:"Custom Prompt", x:280, y:160, config:{ prompt:'Rewrite this marketing copy to be clearer, more specific, and compelling. Return JSON: {"rewritten":"...","improvements":["..."],"reading_grade":8}', temperature:0.7 } },
      { id:"n3", type:"ai", label:"Classify", x:490, y:160, config:{ prompt:'Classify this content. Return JSON: {"content_type":"homepage|email|ad|social","tone":"professional|casual|urgent","word_count_category":"short|medium|long"}', temperature:0.2 } },
      { id:"n4", type:"action", label:"Export JSON", x:700, y:160, config:{ filename:"rewritten_content.json" } },
    ],
    edges: [{ from:"n1", to:"n2" },{ from:"n2", to:"n3" },{ from:"n3", to:"n4" }],
  },
  {
    id: "alert", name: "Alert Classifier & Router", icon: "🔔",
    description: "Receive system alerts, classify severity, apply if/else routing, and notify channels.",
    category: "DevOps / Ops", node_labels: ["Manual Input","Classify","If/Else","Email Draft","Save Output"],
    nodes: [
      { id:"n1", type:"trigger", label:"Manual Input", x:60, y:160, config:{ inputText:"ALERT: Database connection pool exhausted. 500 errors spiking on /api/checkout. 15% of requests failing. Started 3 minutes ago." } },
      { id:"n2", type:"ai", label:"Classify", x:270, y:160, config:{ prompt:'Classify this alert. Return JSON: {"severity":"critical|high|medium|low","service":"...","impact":"...","auto_resolve_likely":false}', temperature:0.1 } },
      { id:"n3", type:"logic", label:"If/Else", x:490, y:160, config:{ condition:'severity === "critical"', trueLabel:"Page On-Call", falseLabel:"Create Ticket" } },
      { id:"n4", type:"action", label:"Email Draft", x:700, y:100, config:{ to:"oncall@company.com", subject:"[CRITICAL] {{service}} Alert", body:"Severity: {{severity}}\nImpact: {{impact}}" } },
      { id:"n5", type:"action", label:"Save Output", x:700, y:240, config:{ key:"alert_log", format:"json" } },
    ],
    edges: [{ from:"n1", to:"n2" },{ from:"n2", to:"n3" },{ from:"n3", to:"n4" },{ from:"n3", to:"n5" }],
  },
];

export function getTemplate(id: string): Template | undefined {
  return TEMPLATES.find(t => t.id === id);
}
