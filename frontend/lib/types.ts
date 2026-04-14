export type NodeType = "trigger" | "ai" | "agent" | "logic" | "action";

export interface WorkflowNode {
  id: string;
  type: NodeType;
  label: string;
  x: number;
  y: number;
  config: Record<string, unknown>;
  output?: Record<string, unknown> | null;
  status?: "idle" | "running" | "done" | "error";
}

export interface WorkflowEdge {
  id?: string;
  from: string;
  to: string;
}

export interface Workflow {
  id: string;
  name: string;
  description?: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  updated_at?: string;
}

export interface RunStep {
  nodeId: string;
  nodeLabel: string;
  type: string;
  output?: Record<string, unknown>;
  error?: string;
  status: "done" | "error";
  duration_ms: number;
  tokens?: number;
}

export interface Run {
  id: string;
  workflow_id: string;
  workflow_name: string;
  status: "pending" | "running" | "success" | "error";
  steps: RunStep[];
  duration_ms: number;
  tokens_used: number;
  started_at: string;
  finished_at?: string;
}

export interface Template {
  id: string;
  name: string;
  description: string;
  category: string;
  icon: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  node_labels: string[];
}

export const NODE_COLORS: Record<NodeType, string> = {
  trigger: "#60a5fa",
  ai: "#a78bfa",
  agent: "#6ee7b7",
  logic: "#fbbf24",
  action: "#f472b6",
};

export const NODE_TYPE_LABELS: Record<NodeType, string> = {
  trigger: "Trigger",
  ai: "AI",
  agent: "Agent",
  logic: "Logic",
  action: "Action",
};
