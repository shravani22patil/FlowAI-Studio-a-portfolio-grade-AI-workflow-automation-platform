"""
FlowAI Studio — Workflow Execution Engine
DAG-based executor: topological sort → node-by-node execution → context passing
"""
import json
import time
import os
from typing import Any
import anthropic

client = anthropic.Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY", ""))
DEFAULT_MODEL = os.getenv("CLAUDE_MODEL", "claude-sonnet-4-20250514")

# ── Topological sort ──────────────────────────────────────────────────────────

def topo_sort(nodes: list[dict], edges: list[dict]) -> list[dict]:
    in_degree = {n["id"]: 0 for n in nodes}
    adj = {n["id"]: [] for n in nodes}
    for e in edges:
        adj[e["from"]].append(e["to"])
        in_degree[e["to"]] = in_degree.get(e["to"], 0) + 1

    queue = [n for n in nodes if in_degree[n["id"]] == 0]
    order = []
    visited = set()
    while queue:
        node = queue.pop(0)
        if node["id"] in visited:
            continue
        visited.add(node["id"])
        order.append(node)
        for nxt_id in adj[node["id"]]:
            in_degree[nxt_id] -= 1
            if in_degree[nxt_id] == 0:
                nxt = next((n for n in nodes if n["id"] == nxt_id), None)
                if nxt and nxt["id"] not in visited:
                    queue.append(nxt)
    # append any orphan nodes
    for n in nodes:
        if n["id"] not in visited:
            order.append(n)
    return order

# ── Node executors ────────────────────────────────────────────────────────────

def execute_trigger(node: dict, context: dict) -> dict:
    cfg = node.get("config", {})
    return {
        "input": cfg.get("inputText", ""),
        "timestamp": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "type": "trigger_output",
    }

def build_context_string(context: dict) -> str:
    parts = []
    for k, v in context.items():
        if k.startswith("n") and isinstance(v, dict):
            parts.append(json.dumps(v, indent=2))
    return "\n".join(parts)

def call_claude(system: str, user: str, temperature: float = 0.3) -> tuple[dict, int]:
    """Returns (parsed_json_or_raw, tokens_used)"""
    response = client.messages.create(
        model=DEFAULT_MODEL,
        max_tokens=1024,
        system=system + "\n\nReturn ONLY valid JSON. No markdown fences, no explanation.",
        messages=[{"role": "user", "content": user}],
        temperature=temperature,
    )
    raw = response.content[0].text if response.content else "{}"
    tokens = (response.usage.input_tokens or 0) + (response.usage.output_tokens or 0)
    try:
        return json.loads(raw), tokens
    except json.JSONDecodeError:
        return {"raw_output": raw, "parse_error": True}, tokens

def execute_ai_node(node: dict, context: dict) -> tuple[dict, int]:
    cfg = node.get("config", {})
    prompt_key = "instructions" if node["type"] == "agent" else "prompt"
    system_prompt = cfg.get(prompt_key, "Process the input and return JSON.")
    temperature = float(cfg.get("temperature", 0.3))
    ctx_str = build_context_string(context)
    user_msg = f"Previous step context:\n{ctx_str}\n\nProcess and return your JSON response." if ctx_str else "Process and return JSON response."
    return call_claude(system_prompt, user_msg, temperature)

def execute_logic_node(node: dict, context: dict) -> dict:
    cfg = node.get("config", {})
    condition = cfg.get("condition", "False")
    last = context.get("lastOutput", {})
    result = False
    try:
        result = bool(eval(condition, {"__builtins__": {}}, last))
    except Exception:
        pass
    return {
        "condition": condition,
        "result": result,
        "branch": cfg.get("trueLabel", "True") if result else cfg.get("falseLabel", "False"),
        "evaluated_context": last,
    }

def execute_action_node(node: dict, context: dict) -> dict:
    cfg = node.get("config", {})
    last = context.get("lastOutput", {})
    label = node.get("label", "")

    def interpolate(template: str, ctx: dict) -> str:
        for k, v in ctx.items():
            template = template.replace("{{" + k + "}}", str(v))
        return template

    if label == "Email Draft":
        body = interpolate(cfg.get("body", ""), last)
        return {"simulated": True, "to": cfg.get("to"), "subject": cfg.get("subject"), "body": body, "status": "draft_created"}
    if label == "Save Output":
        return {"simulated": True, "key": cfg.get("key"), "saved": last, "status": "saved"}
    if label == "Export JSON":
        return {"simulated": True, "filename": cfg.get("filename", "output.json"), "data": last, "status": "exported"}
    return {"simulated": True, "action": label, "data": last}

# ── Main executor ─────────────────────────────────────────────────────────────

def run_workflow(nodes: list[dict], edges: list[dict]) -> dict:
    ordered = topo_sort(nodes, edges)
    context: dict[str, Any] = {}
    steps = []
    total_tokens = 0
    all_success = True

    for node in ordered:
        t0 = time.time()
        step = {"nodeId": node["id"], "nodeLabel": node.get("label", ""), "type": node["type"]}
        try:
            if node["type"] == "trigger":
                output = execute_trigger(node, context)
                tokens = 0
            elif node["type"] in ("ai", "agent"):
                if not client.api_key:
                    output = _simulate(node, context)
                    tokens = 0
                else:
                    output, tokens = execute_ai_node(node, context)
                total_tokens += tokens
            elif node["type"] == "logic":
                output = execute_logic_node(node, context)
                tokens = 0
            elif node["type"] == "action":
                output = execute_action_node(node, context)
                tokens = 0
            else:
                output = {"executed": True, "node": node.get("label")}
                tokens = 0

            context[node["id"]] = output
            context["lastOutput"] = output
            step.update({"output": output, "status": "done", "duration_ms": int((time.time() - t0) * 1000), "tokens": tokens})
        except Exception as exc:
            step.update({"error": str(exc), "status": "error", "duration_ms": int((time.time() - t0) * 1000)})
            all_success = False
            steps.append(step)
            break

        steps.append(step)

    return {"steps": steps, "success": all_success, "tokens_used": total_tokens}

def _simulate(node: dict, context: dict) -> dict:
    sims = {
        "Summarize": {"summary": "Simulated summary of the input text.", "key_points": ["Point one", "Point two"], "confidence": 0.92, "simulated": True},
        "Classify": {"category": "support_request", "subcategory": "billing", "confidence": 0.87, "simulated": True},
        "Extract Fields": {"name": "John Smith", "date": "2024-01-15", "amount": "$150.00", "intent": "refund_request", "simulated": True},
        "Generate Reply": {"reply": "Thank you for reaching out. We will review your request within 24 hours.", "tone": "professional", "simulated": True},
        "Agent Router": {"decision": "escalate", "reason": "Confidence below threshold", "next_team": "billing", "simulated": True},
    }
    return sims.get(node.get("label", ""), {"output": f"{node.get('label')} executed (simulated)", "simulated": True})
