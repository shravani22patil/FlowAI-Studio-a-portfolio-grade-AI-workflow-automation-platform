from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
from models import Template

router = APIRouter()

SEED_TEMPLATES = [
    {
        "id": "support",
        "name": "Support Ticket Triage",
        "description": "Classify support tickets, detect sentiment, assign priority, and route to the right team.",
        "category": "Customer Support",
        "icon": "🎫",
        "node_labels": ["Manual Input", "Classify", "Extract Fields", "Agent Router", "Email Draft"],
        "nodes": [
            {"id":"n1","type":"trigger","label":"Manual Input","x":60,"y":140,"config":{"inputText":"Customer complaint: I was charged twice for my subscription last month and need an immediate refund. Order #45892."}},
            {"id":"n2","type":"ai","label":"Classify","x":280,"y":80,"config":{"prompt":'Classify the support ticket. Return JSON: {"category":"billing|technical|general","priority":"high|medium|low","confidence":0.95}',"temperature":0.2}},
            {"id":"n3","type":"ai","label":"Extract Fields","x":280,"y":220,"config":{"prompt":'Extract structured data. Return JSON: {"customer_intent":"...","order_number":"...","urgency":"high|medium|low"}',"temperature":0.2}},
            {"id":"n4","type":"agent","label":"Agent Router","x":510,"y":150,"config":{"instructions":'Decide routing. Return JSON: {"decision":"auto-reply|escalate|archive","reason":"...","next_team":"billing|support"}'}},
            {"id":"n5","type":"action","label":"Email Draft","x":720,"y":150,"config":{"to":"support@company.com","subject":"[AI Routed] Support Ticket","body":"Decision: {{decision}}\nTeam: {{next_team}}"}},
        ],
        "edges": [{"from":"n1","to":"n2"},{"from":"n1","to":"n3"},{"from":"n2","to":"n4"},{"from":"n3","to":"n4"},{"from":"n4","to":"n5"}],
    },
    {
        "id": "form",
        "name": "Form → Summarize → Email",
        "description": "Process form submissions, generate AI summaries, classify intent, and draft email responses.",
        "category": "Lead Management",
        "icon": "📋",
        "node_labels": ["Manual Input", "Summarize", "Classify", "Generate Reply", "Email Draft"],
        "nodes": [
            {"id":"n1","type":"trigger","label":"Manual Input","x":60,"y":160,"config":{"inputText":"Name: Sarah Johnson\nMessage: We are a 50-person startup and need enterprise pricing for your AI automation platform."}},
            {"id":"n2","type":"ai","label":"Summarize","x":280,"y":100,"config":{"prompt":'Summarize this form submission. Return JSON: {"summary":"...","requester_name":"...","company_size":"..."}',"temperature":0.3}},
            {"id":"n3","type":"ai","label":"Classify","x":280,"y":240,"config":{"prompt":'Classify this lead. Return JSON: {"lead_type":"enterprise|smb|individual","intent":"purchase|demo|inquiry","score":85}',"temperature":0.2}},
            {"id":"n4","type":"ai","label":"Generate Reply","x":510,"y":160,"config":{"prompt":'Generate a professional reply. Return JSON: {"reply":"...","subject":"...","cta":"..."}',"temperature":0.5}},
            {"id":"n5","type":"action","label":"Email Draft","x":720,"y":160,"config":{"to":"lead@example.com","subject":"{{subject}}","body":"{{reply}}"}},
        ],
        "edges": [{"from":"n1","to":"n2"},{"from":"n1","to":"n3"},{"from":"n2","to":"n4"},{"from":"n3","to":"n4"},{"from":"n4","to":"n5"}],
    },
    {
        "id": "doc",
        "name": "Document Field Extractor",
        "description": "Extract structured fields from documents, summarize, and export clean JSON.",
        "category": "Document Processing",
        "icon": "📄",
        "node_labels": ["Manual Input", "Extract Fields", "Summarize", "If/Else", "Export JSON"],
        "nodes": [
            {"id":"n1","type":"trigger","label":"Manual Input","x":60,"y":160,"config":{"inputText":"Invoice #INV-2024-892\nDate: January 15, 2024\nFrom: TechCorp Solutions\nTotal: $3,200\nDue: February 15, 2024"}},
            {"id":"n2","type":"ai","label":"Extract Fields","x":270,"y":160,"config":{"prompt":'Extract invoice fields. Return JSON: {"invoice_number":"...","date":"...","vendor":"...","total":"...","due_date":"..."}',"temperature":0.1}},
            {"id":"n3","type":"ai","label":"Summarize","x":490,"y":100,"config":{"prompt":'Summarize and flag issues. Return JSON: {"summary":"...","amount_due":"...","auto_approve":true}',"temperature":0.2}},
            {"id":"n4","type":"logic","label":"If/Else","x":490,"y":240,"config":{"condition":"auto_approve","trueLabel":"Auto-Approve","falseLabel":"Needs Review"}},
            {"id":"n5","type":"action","label":"Export JSON","x":720,"y":160,"config":{"filename":"invoice_extracted.json"}},
        ],
        "edges": [{"from":"n1","to":"n2"},{"from":"n2","to":"n3"},{"from":"n2","to":"n4"},{"from":"n3","to":"n5"},{"from":"n4","to":"n5"}],
    },
]

def seed_templates(db: Session):
    for t in SEED_TEMPLATES:
        exists = db.query(Template).filter(Template.id == t["id"]).first()
        if not exists:
            db.add(Template(**t))
    db.commit()

@router.get("/")
def list_templates(db: Session = Depends(get_db)):
    if db.query(Template).count() == 0:
        seed_templates(db)
    return db.query(Template).all()

@router.get("/{tpl_id}")
def get_template(tpl_id: str, db: Session = Depends(get_db)):
    t = db.query(Template).filter(Template.id == tpl_id).first()
    if not t:
        seed_templates(db)
        t = db.query(Template).filter(Template.id == tpl_id).first()
    return t
