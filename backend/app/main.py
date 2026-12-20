from fastapi import FastAPI
from app.api.projects import router as projects_router
from app.api.auth import router as auth_router
from app.api.datasets import router as datasets_router
from app.api.model_config import router as model_config
from app.api.experiment import router as experiment
from app.api.prompt import router as prompts_router
from app.api.evaluation_result import router as evaluation_results_router
from fastapi.middleware.cors import CORSMiddleware




app = FastAPI(
    title="EvalOps API",
    description="LLM Evaluation and Observability Platform",
    version="0.1.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(
    projects_router,
    prefix="/api/v1"
)

app.include_router(auth_router, prefix="/api/v1")

app.include_router(datasets_router , prefix="/api/v1")
app.include_router(model_config , prefix="/api/v1")
app.include_router(experiment , prefix="/api/v1")
app.include_router(prompts_router , prefix="/api/v1" )
app.include_router(evaluation_results_router, prefix="/api/v1")


@app.get("/")
def root():
    return {
        "message": "Welcome to EvalOps",
        "status": "running"
    }


@app.get("/api/v1/health")
def health_check():
    return {
        "status": "healthy",
        "service": "evalops-backend"
    }
