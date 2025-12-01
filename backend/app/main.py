import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.core.db import connect_to_db, disconnect_from_db
from app.routes import predict, history, users, patients

# =========================================================
# 🚀 FastAPI Initialization
# =========================================================
app = FastAPI(title="Brain Tumor Detection API", redirect_slashes=False)

# =========================================================
# 📁 Correct Static Folder (Global Upload Directory)
# =========================================================
# Go up one level from /app to /backend
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UPLOADS_DIR = os.path.join(BASE_DIR, "uploads")

# Ensure folder exists
os.makedirs(UPLOADS_DIR, exist_ok=True)

# Mount static directory for serving Grad-CAMs
app.mount("/static", StaticFiles(directory=UPLOADS_DIR), name="static")

# =========================================================
# 🌐 CORS Setup
# =========================================================
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# =========================================================
# 🧩 Database Lifecycle
# =========================================================
@app.on_event("startup")
async def startup():
    await connect_to_db()

@app.on_event("shutdown")
async def shutdown():
    await disconnect_from_db()

# =========================================================
# 🧠 API Routers
# =========================================================
app.include_router(users.router)
app.include_router(patients.router)
app.include_router(predict.router)
app.include_router(history.router)

# =========================================================
# ❤️ Health Check Endpoint
# =========================================================
@app.get("/")
async def root():
    return {"message": "🧠 Brain Tumor Detection API is running successfully!"}
