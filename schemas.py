from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import date, datetime


# --- Users ---
class UserCreate(BaseModel):
    username: str
    email: EmailStr
    password: str


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserUpdate(BaseModel):
    username: Optional[str] = None
    email: Optional[EmailStr] = None
    password: Optional[str] = None
    role: Optional[str] = None  # admin can update role


class UserOut(BaseModel):
    user_id: int
    username: str
    email: str
    role: str
    created_at: datetime

    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str

# --- Publishers ---
class PublisherCreate(BaseModel):
    name: str
    country: Optional[str] = None
    founded_year: Optional[int] = None


class PublisherOut(PublisherCreate):
    publisher_id: int
    created_at: datetime

    class Config:
        from_attributes = True


# --- Genres ---
class GenreCreate(BaseModel):
    name: str


class GenreOut(BaseModel):
    genre_id: int
    name: str

    class Config:
        from_attributes = True


# --- Comics ---
class ComicCreate(BaseModel):
    title: str
    type: Optional[str] = "Manga"
    status: Optional[str] = "ongoing"
    description: Optional[str] = None
    release_date: Optional[date] = None
    publisher_id: Optional[int] = None
    genres: Optional[List[int]] = None  # list of genre_id


class ComicUpdate(BaseModel):
    title: Optional[str] = None
    type: Optional[str] = None
    status: Optional[str] = None
    description: Optional[str] = None
    release_date: Optional[date] = None
    publisher_id: Optional[int] = None
    genres: Optional[List[int]] = None


class ComicOut(BaseModel):
    comic_id: int
    title: str
    type: str
    status: str
    description: Optional[str] = None
    image_url: Optional[str] = None
    release_date: Optional[date] = None
    publisher_id: Optional[int] = None
    created_at: datetime
    updated_at: datetime
    genres: Optional[List[GenreOut]] = None
    publisher: Optional[PublisherOut] = None

    class Config:
        from_attributes = True


# --- Reviews ---
class ReviewCreate(BaseModel):
    user_id: int
    comic_id: int
    content: str


class ReviewUpdate(BaseModel):
    content: Optional[str] = None


class ReviewOut(BaseModel):
    review_id: int
    user_id: int
    comic_id: int
    content: str
    image_url: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# --- Ratings ---
class RatingCreate(BaseModel):
    user_id: int
    comic_id: int
    rating: int


class RatingOut(BaseModel):
    rating_id: int
    user_id: int
    comic_id: int
    rating: int
    created_at: datetime

    class Config:
        from_attributes = True


class RatingStats(BaseModel):
    average_rating: float
    total_ratings: int
    rating_distribution: dict


# --- Favorites ---
class FavoriteCreate(BaseModel):
    user_id: int
    comic_id: int


class FavoriteOut(BaseModel):
    favorite_id: int
    user_id: int
    comic_id: int
    created_at: datetime

    class Config:
        from_attributes = True
