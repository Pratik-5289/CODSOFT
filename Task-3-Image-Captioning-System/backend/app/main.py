import os
from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import HTMLResponse
from app.core.config import settings
from app.core.database import Base, engine
from app.api import auth, profile, image, caption, history, admin
import logging

# Setup Logger
logger = logging.getLogger(__name__)
logging.basicConfig(level=logging.INFO)

# Create Database tables on startup
try:
    logger.info("Verifying database tables exist...")
    Base.metadata.create_all(bind=engine)
    logger.info("Database initialization verified.")
except Exception as e:
    logger.error(f"Error during database table creation: {e}")

# Instantiate FastAPI application
app = FastAPI(
    title=settings.APP_NAME,
    description="Backend API for AI Image Captioning System including Object Detection and OCR capabilities.",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# Setup CORS Middleware
# Allow local React/Next frontend connections (default ports 3000, 3001, 8000)
origins = [
    "http://localhost",
    "http://localhost:3000",
    "http://localhost:3001",
    "http://127.0.0.1:3000",
    "http://127.0.0.1:3001"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Ensure upload directory exists
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)

# Mount Static Files folder for uploaded images to be served on /static/uploads
app.mount("/static/uploads", StaticFiles(directory=settings.UPLOAD_DIR), name="uploads")

# Include Routers
app.include_router(auth.router, prefix=settings.API_PREFIX)
app.include_router(profile.router, prefix=settings.API_PREFIX)
app.include_router(image.router, prefix=settings.API_PREFIX)
app.include_router(caption.router, prefix=settings.API_PREFIX)
app.include_router(history.router, prefix=settings.API_PREFIX)
app.include_router(admin.router, prefix=settings.API_PREFIX)

@app.get("/", response_class=HTMLResponse, tags=["Frontend Page"])
def read_root():
    """Serve the single-page application dashboard."""
    static_file_path = os.path.join(os.path.dirname(__file__), "static", "index.html")
    if os.path.exists(static_file_path):
        with open(static_file_path, "r", encoding="utf-8") as f:
            return HTMLResponse(content=f.read())
    return HTMLResponse(content="<h1>Frontend page loading error. Please check static/index.html</h1>")
