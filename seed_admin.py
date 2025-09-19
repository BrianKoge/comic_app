# seed_admin.py
from sqlalchemy.orm import Session
from database import SessionLocal, engine
import models
from auth import hash_password

def create_admin_user():
    """Create a default admin user if it doesn't exist"""
    db = SessionLocal()
    try:
        # Check if admin already exists
        admin = db.query(models.User).filter(models.User.email == "admin@comicapp.com").first()
        if admin:
            print("Admin user already exists")
            return admin
        
        # Create admin user
        admin_user = models.User(
            username="admin",
            email="admin@comicapp.com",
            hashed_password=hash_password("admin123"),
            role="admin"
        )
        
        db.add(admin_user)
        db.commit()
        db.refresh(admin_user)
        
        print(f"Admin user created with ID: {admin_user.user_id}")
        print("Email: admin@comicapp.com")
        print("Password: admin123")
        
        return admin_user
        
    except Exception as e:
        print(f"Error creating admin user: {e}")
        db.rollback()
        return None
    finally:
        db.close()

if __name__ == "__main__":
    # Create tables first
    models.Base.metadata.create_all(bind=engine)
    create_admin_user()

