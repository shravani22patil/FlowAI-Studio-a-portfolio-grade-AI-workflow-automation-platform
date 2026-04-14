from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
from datetime import datetime

from database import get_db
from models import Workflow

router = APIRouter()

class WorkflowCreate(BaseModel):
    name: str
    description: Optional[str] = ""
    nodes: list = []
    edges: list = []

class WorkflowUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    nodes: Optional[list] = None
    edges: Optional[list] = None

@router.get("/")
def list_workflows(db: Session = Depends(get_db)):
    wfs = db.query(Workflow).order_by(Workflow.updated_at.desc()).all()
    return [{"id": w.id, "name": w.name, "description": w.description,
             "node_count": len(w.nodes or []), "updated_at": w.updated_at} for w in wfs]

@router.post("/")
def create_workflow(payload: WorkflowCreate, db: Session = Depends(get_db)):
    wf = Workflow(name=payload.name, description=payload.description,
                  nodes=payload.nodes, edges=payload.edges)
    db.add(wf); db.commit(); db.refresh(wf)
    return wf

@router.get("/{wf_id}")
def get_workflow(wf_id: str, db: Session = Depends(get_db)):
    wf = db.query(Workflow).filter(Workflow.id == wf_id).first()
    if not wf: raise HTTPException(404, "Workflow not found")
    return wf

@router.put("/{wf_id}")
def update_workflow(wf_id: str, payload: WorkflowUpdate, db: Session = Depends(get_db)):
    wf = db.query(Workflow).filter(Workflow.id == wf_id).first()
    if not wf: raise HTTPException(404, "Workflow not found")
    if payload.name is not None: wf.name = payload.name
    if payload.description is not None: wf.description = payload.description
    if payload.nodes is not None: wf.nodes = payload.nodes
    if payload.edges is not None: wf.edges = payload.edges
    wf.updated_at = datetime.utcnow()
    db.commit(); db.refresh(wf)
    return wf

@router.delete("/{wf_id}")
def delete_workflow(wf_id: str, db: Session = Depends(get_db)):
    wf = db.query(Workflow).filter(Workflow.id == wf_id).first()
    if not wf: raise HTTPException(404, "Workflow not found")
    db.delete(wf); db.commit()
    return {"deleted": wf_id}
