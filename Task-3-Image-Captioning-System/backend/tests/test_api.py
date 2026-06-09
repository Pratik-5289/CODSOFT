import os
import sys
from fastapi.testclient import TestClient

# Add parent directory to system path
sys.path.append(os.path.join(os.path.dirname(__file__), ".."))

from app.main import app
from app.core.database import Base, engine, SessionLocal
from app.models.user import User

# Setup a clean SQLite database for tests
client = TestClient(app)

def setup_module(module):
    """Run database table setups before starting tests."""
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        # Check and remove dummy test user if present
        u = db.query(User).filter(User.username == "testuser").first()
        if u:
            db.delete(u)
            db.commit()
    finally:
        db.close()

def test_health_check():
    """Verify application health route behaves correctly."""
    response = client.get("/")
    assert response.status_code == 200
    assert "text/html" in response.headers.get("content-type", "")
    assert "CAPTION.AI" in response.text

def test_register_user():
    """Verify user registration records a new database row."""
    # Unique username/email for testing
    payload = {
        "username": "testuser",
        "email": "testuser@gmail.com",
        "password": "testpassword123"
    }
    response = client.post("/api/register", json=payload)
    assert response.status_code == 201
    data = response.json()
    assert data["username"] == "testuser"
    assert data["email"] == "testuser@gmail.com"
    assert "id" in data

def test_login_user():
    """Verify login authentication yields a valid JWT token access grant."""
    payload = {
        "username": "testuser",
        "password": "testpassword123"
    }
    response = client.post("/api/login", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"
    assert data["user"]["username"] == "testuser"

def test_login_invalid_credentials():
    """Verify entering incorrect credentials blocks the authentication grant."""
    payload = {
        "username": "testuser",
        "password": "wrongpassword"
      }
    response = client.post("/api/login", json=payload)
    assert response.status_code == 401
    assert "Incorrect username or password" in response.json()["detail"]

def test_upload_image_unauthorized():
    """Verify uploading an image without a JWT token is blocked with a 401 status."""
    # Attempting multipart upload without headers
    files = {"file": ("test.jpg", b"fakeimagecontent", "image/jpeg")}
    response = client.post("/api/upload-image", files=files)
    assert response.status_code == 401
