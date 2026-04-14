from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from datetime import datetime
import time

from database import get_db
from models import Run, Workflow
from services.execution_engine import run_workflow

router = APIRouter()

class RunRequest(BaseModel):
    workflow_id: str
    nodes: list
    edges: list
    input_payload: dict = {}

@router.post("/")
def execute_run(req: RunRequest, db: Session = Depends(get_db)):
    wf = db.query(Workflow).filter(Workflow.id == req.workflow_id).first()
    wf_name = wf.name if wf else "Unnamed Workflow"

    run = Run(workflow_id=req.workflow_id, workflow_name=wf_name,
              status="running", input_payload=req.input_payload,
              started_at=datetime.utcnow())
    db.add(run); db.commit()

    t0 = time.time()
    result = run_workflow(req.nodes, req.edges)
    duration = int((time.time() - t0) * 1000)

    run.steps = result["steps"]
    run.status = "success" if result["success"] else "error"
    run.duration_ms = duration
    run.tokens_used = result.get("tokens_used", 0)
    run.finished_at = datetime.utcnow()
    db.commit(); db.refresh(run)
    return run

@router.get("/")
def list_runs(limit: int = 50, db: Session = Depends(get_db)):
    runs = db.query(Run).order_by(Run.started_at.desc()).limit(limit).all()
    return runs

@router.get("/{run_id}")
def get_run(run_id: str, db: Session = Depends(get_db)):
    run = db.query(Run).filter(Run.id == run_id).first()
    if not run: raise HTTPException(404, "Run not found")
    return run

@router.delete("/{run_id}")
def delete_run(run_id: str, db: Session = Depends(get_db)):
    run = db.query(Run).filter(Run.id == run_id).first()
    if not run: raise HTTPException(404, "Run not found")
    db.delete(run); db.commit()
    return {"deleted": run_id}
