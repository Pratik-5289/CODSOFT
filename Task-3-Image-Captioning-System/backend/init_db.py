import os
import sys

# Add the parent directory to system path to run from backend root
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.core.database import Base, engine, SessionLocal
from app.core.security import get_password_hash
from app.models.user import User
from app.models.image import Image
from app.models.caption import Caption

def init_db():
    print("Initializing database tables...")
    Base.metadata.create_all(bind=engine)
    print("Database tables created successfully!")

    # Seed initial Admin user if not present
    db = SessionLocal()
    try:
        admin_user = db.query(User).filter(User.username == "admin").first()
        if not admin_user:
            print("Seeding default admin user...")
            hashed_pwd = get_password_hash("admin123")
            new_admin = User(
                username="admin",
                email="admin@caption.ai",
                hashed_password=hashed_pwd,
                role="admin",
                is_active=True
            )
            db.add(new_admin)
            db.commit()
            print("Default admin user ('admin' / 'admin123') seeded successfully.")
        else:
            print("Admin user already exists.")
    except Exception as e:
        print(f"Error seeding database: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    init_db()
