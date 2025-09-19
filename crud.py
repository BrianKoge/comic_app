from sqlalchemy.orm import Session
from sqlalchemy import func
import models, schemas
from typing import List, Optional

from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def get_password_hash(password: str):
    return pwd_context.hash(password)

# CREATE
def create_user(db: Session, user: schemas.UserCreate):
    hashed_pw = get_password_hash(user.password)
    db_user = models.User(username=user.username, email=user.email, hashed_password=hashed_pw)
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

# READ - by ID
def get_user(db: Session, user_id: int):
    return db.query(models.User).filter(models.User.user_id == user_id).first()

# READ - by email
def get_user_by_email(db: Session, email: str):
    return db.query(models.User).filter(models.User.email == email).first()

# READ - all users
def get_users(db: Session, skip: int = 0, limit: int = 10):
    return db.query(models.User).offset(skip).limit(limit).all()

# UPDATE
def update_user(db: Session, user_id: int, update_data: dict):
    db_user = db.query(models.User).filter(models.User.user_id == user_id).first()
    if not db_user:
        return None
    for key, value in update_data.items():
        if key == "password" and value:
            from auth import hash_password
            value = hash_password(value)
        setattr(db_user, key, value)
    db.commit()
    db.refresh(db_user)
    return db_user

# DELETE
def delete_user(db: Session, user_id: int):
    db_user = db.query(models.User).filter(models.User.user_id == user_id).first()
    if db_user:
        db.delete(db_user)
        db.commit()
        return True
    return False

# ==================== PUBLISHERS ====================
def create_publisher(db: Session, publisher: schemas.PublisherCreate):
    db_publisher = models.Publisher(**publisher.dict())
    db.add(db_publisher)
    db.commit()
    db.refresh(db_publisher)
    return db_publisher

def get_publishers(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Publisher).offset(skip).limit(limit).all()

def get_publisher(db: Session, publisher_id: int):
    return db.query(models.Publisher).filter(models.Publisher.publisher_id == publisher_id).first()

def delete_publisher(db: Session, publisher_id: int):
    db_publisher = db.query(models.Publisher).filter(models.Publisher.publisher_id == publisher_id).first()
    if db_publisher:
        db.delete(db_publisher)
        db.commit()
        return True
    return False

# ==================== GENRES ====================
def create_genre(db: Session, genre: schemas.GenreCreate):
    db_genre = models.Genre(**genre.dict())
    db.add(db_genre)
    db.commit()
    db.refresh(db_genre)
    return db_genre

def get_genres(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Genre).offset(skip).limit(limit).all()

def get_genre(db: Session, genre_id: int):
    return db.query(models.Genre).filter(models.Genre.genre_id == genre_id).first()

def delete_genre(db: Session, genre_id: int):
    db_genre = db.query(models.Genre).filter(models.Genre.genre_id == genre_id).first()
    if db_genre:
        db.delete(db_genre)
        db.commit()
        return True
    return False

# ==================== COMICS ====================
def create_comic(db: Session, comic: schemas.ComicCreate):
    comic_data = comic.dict()
    genres = comic_data.pop('genres', [])
    
    db_comic = models.Comic(**comic_data)
    db.add(db_comic)
    db.commit()
    db.refresh(db_comic)
    
    if genres:
        for genre_id in genres:
            genre = db.query(models.Genre).filter(models.Genre.genre_id == genre_id).first()
            if genre:
                db_comic.genres.append(genre)
        db.commit()
        db.refresh(db_comic)
    
    return db_comic

def get_comics(
    db: Session,
    skip: int = 0,
    limit: int = 100,
    search: Optional[str] = None,
    genre: Optional[int] = None,
    publisher: Optional[int] = None,
    type: Optional[str] = None,
    status: Optional[str] = None,
    sort: Optional[str] = "newest",
):
    q = db.query(models.Comic)

    # Filters
    if publisher:
        q = q.filter(models.Comic.publisher_id == publisher)

    if type:
        q = q.filter(models.Comic.type == type)

    if status:
        q = q.filter(models.Comic.status == status)

    if genre:
        # Join through association to filter by genre_id
        q = q.join(models.Comic.genres).filter(models.Genre.genre_id == genre)

    if search:
        like = f"%{search}%"
        # Outer join publisher to search by publisher name as well
        q = q.outerjoin(models.Publisher, models.Comic.publisher).filter(
            (models.Comic.title.ilike(like)) |
            (models.Comic.description.ilike(like)) |
            (models.Publisher.name.ilike(like))
        )

    # Sort
    if sort == "oldest":
        q = q.order_by(models.Comic.created_at.asc())
    elif sort == "title":
        q = q.order_by(models.Comic.title.asc())
    elif sort == "rating":
        # Order by average rating, highest first
        from sqlalchemy import func
        q = (
            q.outerjoin(models.Rating, models.Rating.comic_id == models.Comic.comic_id)
             .group_by(models.Comic.comic_id)
             .order_by(func.coalesce(func.avg(models.Rating.rating), 0).desc())
        )
    else:
        # newest
        q = q.order_by(models.Comic.created_at.desc())

    # Avoid duplicates from joins
    q = q.distinct()

    return q.offset(skip).limit(limit).all()

def get_comic(db: Session, comic_id: int):
    return db.query(models.Comic).filter(models.Comic.comic_id == comic_id).first()

def update_comic(db: Session, comic_id: int, comic: schemas.ComicUpdate):
    db_comic = db.query(models.Comic).filter(models.Comic.comic_id == comic_id).first()
    if not db_comic:
        return None
    
    update_data = comic.dict(exclude_unset=True)
    genres = update_data.pop('genres', None)
    
    for key, value in update_data.items():
        setattr(db_comic, key, value)
    
    if genres is not None:
        db_comic.genres.clear()
        for genre_id in genres:
            genre = db.query(models.Genre).filter(models.Genre.genre_id == genre_id).first()
            if genre:
                db_comic.genres.append(genre)
    
    db.commit()
    db.refresh(db_comic)
    return db_comic

def delete_comic(db: Session, comic_id: int):
    db_comic = db.query(models.Comic).filter(models.Comic.comic_id == comic_id).first()
    if db_comic:
        db.delete(db_comic)
        db.commit()
        return True
    return False

# ==================== REVIEWS ====================
def create_review(db: Session, review: schemas.ReviewCreate):
    db_review = models.Review(**review.dict())
    db.add(db_review)
    db.commit()
    db.refresh(db_review)
    return db_review

def get_reviews_by_comic(db: Session, comic_id: int, skip: int = 0, limit: int = 100):
    return db.query(models.Review).filter(models.Review.comic_id == comic_id).offset(skip).limit(limit).all()

def get_reviews_by_user(db: Session, user_id: int, skip: int = 0, limit: int = 100):
    return db.query(models.Review).filter(models.Review.user_id == user_id).offset(skip).limit(limit).all()

def get_review(db: Session, review_id: int):
    return db.query(models.Review).filter(models.Review.review_id == review_id).first()

def update_review(db: Session, review_id: int, review: schemas.ReviewUpdate):
    db_review = db.query(models.Review).filter(models.Review.review_id == review_id).first()
    if not db_review:
        return None
    
    update_data = review.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_review, key, value)
    
    db.commit()
    db.refresh(db_review)
    return db_review

def delete_review(db: Session, review_id: int):
    db_review = db.query(models.Review).filter(models.Review.review_id == review_id).first()
    if db_review:
        db.delete(db_review)
        db.commit()
        return True
    return False

# ==================== RATINGS ====================
def create_or_update_rating(db: Session, rating: schemas.RatingCreate):
    existing = db.query(models.Rating).filter(
        models.Rating.user_id == rating.user_id,
        models.Rating.comic_id == rating.comic_id
    ).first()
    
    if existing:
        existing.rating = rating.rating
        db.commit()
        db.refresh(existing)
        return existing
    else:
        db_rating = models.Rating(**rating.dict())
        db.add(db_rating)
        db.commit()
        db.refresh(db_rating)
        return db_rating

def get_rating(db: Session, user_id: int, comic_id: int):
    return db.query(models.Rating).filter(
        models.Rating.user_id == user_id,
        models.Rating.comic_id == comic_id
    ).first()

def get_rating_stats(db: Session, comic_id: int):
    ratings = db.query(models.Rating).filter(models.Rating.comic_id == comic_id).all()
    
    if not ratings:
        return {
            "average_rating": 0.0,
            "total_ratings": 0,
            "rating_distribution": {str(i): 0 for i in range(1, 6)}
        }
    
    total_ratings = len(ratings)
    average_rating = sum(r.rating for r in ratings) / total_ratings
    
    distribution = {str(i): 0 for i in range(1, 6)}
    for rating in ratings:
        distribution[str(rating.rating)] += 1
    
    return {
        "average_rating": round(average_rating, 2),
        "total_ratings": total_ratings,
        "rating_distribution": distribution
    }

# ==================== FAVORITES ====================
def create_favorite(db: Session, favorite: schemas.FavoriteCreate):
    # Check if already favorited
    existing = db.query(models.Favorite).filter(
        models.Favorite.user_id == favorite.user_id,
        models.Favorite.comic_id == favorite.comic_id
    ).first()
    
    if existing:
        return None  # Already favorited
    
    db_favorite = models.Favorite(**favorite.dict())
    db.add(db_favorite)
    db.commit()
    db.refresh(db_favorite)
    return db_favorite

def get_user_favorites(db: Session, user_id: int, skip: int = 0, limit: int = 100):
    return db.query(models.Favorite).filter(models.Favorite.user_id == user_id).offset(skip).limit(limit).all()

def get_favorite(db: Session, user_id: int, comic_id: int):
    return db.query(models.Favorite).filter(
        models.Favorite.user_id == user_id,
        models.Favorite.comic_id == comic_id
    ).first()

def delete_favorite(db: Session, user_id: int, comic_id: int):
    db_favorite = db.query(models.Favorite).filter(
        models.Favorite.user_id == user_id,
        models.Favorite.comic_id == comic_id
    ).first()
    
    if db_favorite:
        db.delete(db_favorite)
        db.commit()
        return True
    return False
