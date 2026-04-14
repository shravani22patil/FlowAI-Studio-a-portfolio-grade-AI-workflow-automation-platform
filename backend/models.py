from sqlalchemy import Column, String, Text, Float, Boolean, Integer, DateTime, JSON, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
import uuid
from database import Base

def gen_id():
    return str(uuid.uuid4())[:8]

class Workflow(Base):
    __tablename__ = "workflows"
    id = Column(String, primary_key=True, default=gen_id)
    name = Column(String, nullable=False)
    description = Column(Text, default="")
    nodes = Column(JSON, default=list)
    edges = Column(JSON, default=list)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    runs = relationship("Run", back_populates="workflow", cascade="all, delete")

class Run(Base):
    __tablename__ = "runs"
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    workflow_id = Column(String, ForeignKey("workflows.id"))
    workflow_name = Column(String)
    status = Column(String, default="pending")  # pending|running|success|error
    input_payload = Column(JSON, default=dict)
    steps = Column(JSON, default=list)       # list of {node_id, label, output, status, duration_ms}
    duration_ms = Column(Integer, default=0)
    tokens_used = Column(Integer, default=0)
    started_at = Column(DateTime, default=datetime.utcnow)
    finished_at = Column(DateTime, nullable=True)
    workflow = relationship("Workflow", back_populates="runs")

class Template(Base):
    __tablename__ = "templates"
    id = Column(String, primary_key=True, default=gen_id)
    name = Column(String, nullable=False)
    description = Column(Text, default="")
    category = Column(String, default="General")
    icon = Column(String, default="◈")
    nodes = Column(JSON, default=list)
    edges = Column(JSON, default=list)
    node_labels = Column(JSON, default=list)
