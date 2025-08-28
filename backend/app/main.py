from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.database import engine, Base
from app.routers import gardens, plants, plant_instances


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create database tables on startup
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield


app = FastAPI(
    title="Garden Guru API",
    description="A modern garden planner API for tracking plants and harvest schedules",
    version="1.0.0",
    lifespan=lifespan
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # Next.js development server
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(gardens.router)
app.include_router(plants.router)
app.include_router(plant_instances.router)


@app.get("/")
async def root():
    return {"message": "Welcome to Garden Guru API! 🌱"}


@app.get("/health")
async def health_check():
    return {"status": "healthy"}
