from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import os

from database import engine, Base
from routers import workflows, runs, templates

@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    yield

app = FastAPI(
    title="FlowAI Studio API",
    description="Backend for FlowAI Studio — visual AI workflow automation",
    version="1.0.0",
    lifespan=lifespan,
)

origins = os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(workflows.router, prefix="/api/workflows", tags=["Workflows"])
app.include_router(runs.router, prefix="/api/runs", tags=["Runs"])
app.include_router(templates.router, prefix="/api/templates", tags=["Templates"])

@app.get("/health")
def health():
    return {"status": "ok", "service": "flowai-studio"}
