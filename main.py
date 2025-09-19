# main.py
import os
from typing import List, Optional
from datetime import datetime

from fastapi import FastAPI, Depends, HTTPException, UploadFile, File, Form, status
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

import models, schemas, crud
from database import SessionLocal, engine
from auth import hash_password, verify_password, create_access_token, get_current_user, get_current_admin_user
from utils import save_image

# create tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Comic Management System", version="1.0.0")

# CORS (for frontend dev) - Add this BEFORE routes
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # change for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Seed admin user on startup
@app.on_event("startup")
def startup_event():
    from seed_admin import create_admin_user
    create_admin_user()

# static files for uploaded images
app.mount("/static", StaticFiles(directory="static"), name="static")

# Dependency: DB session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# ==================== AUTHENTICATION ====================

@app.post("/auth/login", response_model=schemas.Token)
def login(user_credentials: schemas.UserLogin, db: Session = Depends(get_db)):
    user = crud.get_user_by_email(db, email=user_credentials.email)
    if not user or not verify_password(user_credentials.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token = create_access_token(data={"sub": str(user.user_id)})
    return {"access_token": access_token, "token_type": "bearer"}

# ==================== USERS CRUD ====================

@app.post("/users/", response_model=schemas.UserOut)
def create_user(user_in: schemas.UserCreate, db: Session = Depends(get_db)):
    hashed = hash_password(user_in.password)
    user = models.User(
        username=user_in.username,
        email=user_in.email,
        hashed_password=hashed,
    )
    db.add(user)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=400, detail="username or email already exists")
    db.refresh(user)
    return user

@app.get("/users/", response_model=List[schemas.UserOut])
def read_users(skip: int = 0, limit: int = 10, db: Session = Depends(get_db)):
    return crud.get_users(db, skip=skip, limit=limit)

@app.get("/users/{user_id}", response_model=schemas.UserOut)
def read_user(user_id: int, db: Session = Depends(get_db)):
    db_user = crud.get_user(db, user_id=user_id)
    if db_user is None:
        raise HTTPException(status_code=404, detail="User not found")
    return db_user

@app.get("/users/email/{email}", response_model=schemas.UserOut)
def read_user_by_email(email: str, db: Session = Depends(get_db)):
    db_user = crud.get_user_by_email(db, email=email)
    if db_user is None:
        raise HTTPException(status_code=404, detail="User not found")
    return db_user

@app.put("/users/{user_id}", response_model=schemas.UserOut)
def update_user(user_id: int, user: schemas.UserUpdate, current_user = Depends(get_current_user), db: Session = Depends(get_db)):
    # Users can only update their own profile, admins can update any user
    if current_user.user_id != user_id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    # Only admins can change roles
    if user.role and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Only admins can change user roles")
    
    updated = crud.update_user(db, user_id, user.dict(exclude_unset=True))
    if not updated:
        raise HTTPException(status_code=404, detail="User not found")
    return updated

@app.delete("/users/{user_id}")
def delete_user(user_id: int, current_user = Depends(get_current_user), db: Session = Depends(get_db)):
    # Users can only delete their own account, admins can delete any user
    if current_user.user_id != user_id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    deleted = crud.delete_user(db, user_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="User not found")
    return {"message": "User deleted successfully"}

# ==================== PUBLISHERS CRUD ====================

@app.post("/publishers/", response_model=schemas.PublisherOut)
def create_publisher(publisher: schemas.PublisherCreate, current_user = Depends(get_current_admin_user), db: Session = Depends(get_db)):
    try:
        return crud.create_publisher(db, publisher)
    except IntegrityError:
        raise HTTPException(status_code=400, detail="Publisher name already exists")

@app.get("/publishers/", response_model=List[schemas.PublisherOut])
def read_publishers(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return crud.get_publishers(db, skip=skip, limit=limit)

@app.get("/publishers/{publisher_id}", response_model=schemas.PublisherOut)
def read_publisher(publisher_id: int, db: Session = Depends(get_db)):
    publisher = crud.get_publisher(db, publisher_id=publisher_id)
    if not publisher:
        raise HTTPException(status_code=404, detail="Publisher not found")
    return publisher

@app.delete("/publishers/{publisher_id}")
def delete_publisher(publisher_id: int, current_user = Depends(get_current_admin_user), db: Session = Depends(get_db)):
    deleted = crud.delete_publisher(db, publisher_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Publisher not found")
    return {"message": "Publisher deleted successfully"}

# ==================== GENRES CRUD ====================

@app.post("/genres/", response_model=schemas.GenreOut)
def create_genre(genre: schemas.GenreCreate, current_user = Depends(get_current_admin_user), db: Session = Depends(get_db)):
    try:
        return crud.create_genre(db, genre)
    except IntegrityError:
        raise HTTPException(status_code=400, detail="Genre name already exists")

@app.get("/genres/", response_model=List[schemas.GenreOut])
def read_genres(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return crud.get_genres(db, skip=skip, limit=limit)

@app.get("/genres/{genre_id}", response_model=schemas.GenreOut)
def read_genre(genre_id: int, db: Session = Depends(get_db)):
    genre = crud.get_genre(db, genre_id=genre_id)
    if not genre:
        raise HTTPException(status_code=404, detail="Genre not found")
    return genre

@app.delete("/genres/{genre_id}")
def delete_genre(genre_id: int, current_user = Depends(get_current_admin_user), db: Session = Depends(get_db)):
    deleted = crud.delete_genre(db, genre_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Genre not found")
    return {"message": "Genre deleted successfully"}

# ==================== COMICS CRUD ====================

@app.post("/comics/", response_model=schemas.ComicOut)
async def create_comic(
    title: str = Form(...),
    type: str = Form("Manga"),
    status: str = Form("ongoing"),
    description: Optional[str] = Form(None),
    release_date: Optional[str] = Form(None),
    publisher_id: Optional[int] = Form(None),
    genres: Optional[str] = Form(None),
    image: UploadFile = File(None),
    db: Session = Depends(get_db),
):
    image_url = save_image(image) if image else None

    rd = None
    if release_date:
        try:
            rd = datetime.strptime(release_date, "%Y-%m-%d").date()
        except ValueError:
            raise HTTPException(status_code=400, detail="release_date must be YYYY-MM-DD")

    comic_data = schemas.ComicCreate(
        title=title,
        type=type,
        status=status,
        description=description,
        release_date=rd,
        publisher_id=publisher_id,
        genres=[int(x.strip()) for x in genres.split(",") if x.strip()] if genres else None
    )
    
    comic = crud.create_comic(db, comic_data)
    comic.image_url = image_url
    db.commit()
    db.refresh(comic)
    
    return comic

@app.get("/comics/", response_model=List[schemas.ComicOut])
def list_comics(
    skip: int = 0,
    limit: int = 100,
    search: Optional[str] = None,
    genre: Optional[str] = None,
    publisher: Optional[str] = None,
    type: Optional[str] = None,
    status: Optional[str] = None,
    sort: Optional[str] = "newest",
    db: Session = Depends(get_db)
):
    def normalize(value: Optional[str]):
        return value if value not in (None, "") else None

    normalized_search = normalize(search)
    normalized_type = normalize(type)
    normalized_status = normalize(status)
    normalized_sort = normalize(sort) or "newest"

    try:
        genre_id = int(genre) if normalize(genre) is not None else None
    except ValueError:
        genre_id = None
    try:
        publisher_id = int(publisher) if normalize(publisher) is not None else None
    except ValueError:
        publisher_id = None

    return crud.get_comics(
        db,
        skip=skip,
        limit=limit,
        search=normalized_search,
        genre=genre_id,
        publisher=publisher_id,
        type=normalized_type,
        status=normalized_status,
        sort=normalized_sort,
    )

@app.get("/comics/{comic_id}", response_model=schemas.ComicOut)
def get_comic(comic_id: int, db: Session = Depends(get_db)):
    comic = crud.get_comic(db, comic_id=comic_id)
    if not comic:
        raise HTTPException(status_code=404, detail="Comic not found")
    return comic

@app.put("/comics/{comic_id}", response_model=schemas.ComicOut)
def update_comic(
    comic_id: int,
    comic: schemas.ComicUpdate,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    updated = crud.update_comic(db, comic_id, comic)
    if not updated:
        raise HTTPException(status_code=404, detail="Comic not found")
    return updated

@app.put("/comics/{comic_id}/image", response_model=schemas.ComicOut)
async def update_comic_image(
    comic_id: int,
    image: UploadFile = File(...),
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Update only the comic image using multipart upload
    comic = crud.get_comic(db, comic_id=comic_id)
    if not comic:
        raise HTTPException(status_code=404, detail="Comic not found")

    image_url = save_image(image)
    comic.image_url = image_url
    db.commit()
    db.refresh(comic)
    return comic

@app.delete("/comics/{comic_id}")
def delete_comic(comic_id: int, current_user = Depends(get_current_user), db: Session = Depends(get_db)):
    deleted = crud.delete_comic(db, comic_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Comic not found")
    return {"message": "Comic deleted successfully"}

# ==================== REVIEWS CRUD ====================

@app.post("/reviews/", response_model=schemas.ReviewOut)
async def create_review(
    user_id: int = Form(...),
    comic_id: int = Form(...),
    content: str = Form(...),
    image: UploadFile = File(None),
    db: Session = Depends(get_db),
):
    image_url = save_image(image) if image else None

    review_data = schemas.ReviewCreate(user_id=user_id, comic_id=comic_id, content=content)
    review = crud.create_review(db, review_data)
    review.image_url = image_url
    db.commit()
    db.refresh(review)
    return review

@app.get("/comics/{comic_id}/reviews", response_model=List[schemas.ReviewOut])
def get_reviews_by_comic(comic_id: int, skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return crud.get_reviews_by_comic(db, comic_id=comic_id, skip=skip, limit=limit)

@app.get("/users/{user_id}/reviews", response_model=List[schemas.ReviewOut])
def get_reviews_by_user(user_id: int, skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return crud.get_reviews_by_user(db, user_id=user_id, skip=skip, limit=limit)

@app.get("/reviews/{review_id}", response_model=schemas.ReviewOut)
def get_review(review_id: int, db: Session = Depends(get_db)):
    review = crud.get_review(db, review_id=review_id)
    if not review:
        raise HTTPException(status_code=404, detail="Review not found")
    return review

@app.put("/reviews/{review_id}", response_model=schemas.ReviewOut)
def update_review(
    review_id: int,
    review: schemas.ReviewUpdate,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Check if user owns the review
    existing_review = crud.get_review(db, review_id)
    if not existing_review:
        raise HTTPException(status_code=404, detail="Review not found")
    if existing_review.user_id != current_user.user_id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    updated = crud.update_review(db, review_id, review)
    return updated

@app.delete("/reviews/{review_id}")
def delete_review(
    review_id: int,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Check if user owns the review
    existing_review = crud.get_review(db, review_id)
    if not existing_review:
        raise HTTPException(status_code=404, detail="Review not found")
    if existing_review.user_id != current_user.user_id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    deleted = crud.delete_review(db, review_id)
    return {"message": "Review deleted successfully"}

# ==================== RATINGS CRUD ====================

@app.post("/ratings/", response_model=schemas.RatingOut)
def add_rating(rating: schemas.RatingCreate, current_user = Depends(get_current_user), db: Session = Depends(get_db)):
    # Ensure user can only rate for themselves
    if rating.user_id != current_user.user_id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    if not 1 <= rating.rating <= 5:
        raise HTTPException(status_code=400, detail="Rating must be between 1 and 5")
    
    try:
        return crud.create_or_update_rating(db, rating)
    except IntegrityError:
        raise HTTPException(status_code=400, detail="Invalid rating data")

@app.get("/ratings/user/{user_id}/comic/{comic_id}", response_model=schemas.RatingOut)
def get_user_rating(user_id: int, comic_id: int, current_user = Depends(get_current_user), db: Session = Depends(get_db)):
    # Users can only see their own ratings, admins can see any
    if user_id != current_user.user_id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    rating = crud.get_rating(db, user_id=user_id, comic_id=comic_id)
    if not rating:
        raise HTTPException(status_code=404, detail="Rating not found")
    return rating

@app.get("/ratings/comic/{comic_id}/stats", response_model=schemas.RatingStats)
def get_rating_stats(comic_id: int, db: Session = Depends(get_db)):
    return crud.get_rating_stats(db, comic_id=comic_id)

# ==================== FAVORITES CRUD ====================

@app.post("/favorites/", response_model=schemas.FavoriteOut)
def add_favorite(favorite: schemas.FavoriteCreate, current_user = Depends(get_current_user), db: Session = Depends(get_db)):
    # Ensure user can only favorite for themselves
    if favorite.user_id != current_user.user_id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    result = crud.create_favorite(db, favorite)
    if not result:
        raise HTTPException(status_code=400, detail="Already favorited")
    return result

@app.get("/favorites/user/{user_id}", response_model=List[schemas.FavoriteOut])
def get_user_favorites(user_id: int, skip: int = 0, limit: int = 100, current_user = Depends(get_current_user), db: Session = Depends(get_db)):
    # Users can only see their own favorites, admins can see any
    if user_id != current_user.user_id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    return crud.get_user_favorites(db, user_id=user_id, skip=skip, limit=limit)

@app.delete("/favorites/user/{user_id}/comic/{comic_id}")
def remove_favorite(user_id: int, comic_id: int, current_user = Depends(get_current_user), db: Session = Depends(get_db)):
    # Users can only unfavorite their own favorites, admins can unfavorite any
    if user_id != current_user.user_id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    deleted = crud.delete_favorite(db, user_id=user_id, comic_id=comic_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Favorite not found")
    return {"message": "Favorite removed successfully"}

# ==================== HEALTH CHECK ====================

@app.get("/")
def read_root():
    return {"message": "Comic Management System API", "version": "1.0.0"}

@app.get("/health")
def health_check():
    return {"status": "healthy"}