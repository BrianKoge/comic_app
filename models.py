# models.py
from sqlalchemy import (
    Column, Integer, String, Text, Enum, Date, ForeignKey, Table,
    TIMESTAMP, SmallInteger, UniqueConstraint
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base

# Association table for many-to-many (comics <-> genres)
comic_genres = Table(
    "comic_genres",
    Base.metadata,
    Column("comic_id", Integer, ForeignKey("comics.comic_id", ondelete="CASCADE"), primary_key=True),
    Column("genre_id", Integer, ForeignKey("genres.genre_id", ondelete="CASCADE"), primary_key=True),
)

class User(Base):
    __tablename__ = "users"

    user_id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, nullable=False)
    email = Column(String(100), unique=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    role = Column(Enum("admin", "user", name="user_roles"), nullable=False, server_default="user")
    created_at = Column(TIMESTAMP, server_default=func.now())

    # Relationships
    reviews = relationship("Review", back_populates="user", cascade="all, delete-orphan")
    ratings = relationship("Rating", back_populates="user", cascade="all, delete-orphan")
    favorites = relationship("Favorite", back_populates="user", cascade="all, delete-orphan")

class Publisher(Base):
    __tablename__ = "publishers"

    publisher_id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), unique=True, nullable=False)
    country = Column(String(100))
    founded_year = Column(Integer)
    created_at = Column(TIMESTAMP, server_default=func.now())

    comics = relationship("Comic", back_populates="publisher")

class Genre(Base):
    __tablename__ = "genres"

    genre_id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, nullable=False)

    comics = relationship("Comic", secondary=comic_genres, back_populates="genres")

class Comic(Base):
    __tablename__ = "comics"

    comic_id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    type = Column(Enum("Manhwa", "Manhua", "Manga", "Webtoon", name="comic_types"), server_default="Manga")
    status = Column(Enum("ongoing", "completed", "hiatus", name="comic_status"), server_default="ongoing")
    description = Column(Text)
    image_url = Column(String(255))
    release_date = Column(Date)
    publisher_id = Column(Integer, ForeignKey("publishers.publisher_id", ondelete="SET NULL"), nullable=True)
    created_at = Column(TIMESTAMP, server_default=func.now())
    updated_at = Column(TIMESTAMP, server_default=func.now(), server_onupdate=func.now())

    publisher = relationship("Publisher", back_populates="comics")
    genres = relationship("Genre", secondary=comic_genres, back_populates="comics")
    reviews = relationship("Review", back_populates="comic", cascade="all, delete-orphan")
    ratings = relationship("Rating", back_populates="comic", cascade="all, delete-orphan")
    favorites = relationship("Favorite", back_populates="comic", cascade="all, delete-orphan")

class Review(Base):
    __tablename__ = "reviews"

    review_id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.user_id", ondelete="CASCADE"), nullable=False)
    comic_id = Column(Integer, ForeignKey("comics.comic_id", ondelete="CASCADE"), nullable=False)
    content = Column(Text, nullable=False)
    image_url = Column(String(255))
    created_at = Column(TIMESTAMP, server_default=func.now())
    updated_at = Column(TIMESTAMP, server_default=func.now(), server_onupdate=func.now())

    user = relationship("User", back_populates="reviews")
    comic = relationship("Comic", back_populates="reviews")

class Rating(Base):
    __tablename__ = "ratings"

    rating_id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.user_id", ondelete="CASCADE"), nullable=False)
    comic_id = Column(Integer, ForeignKey("comics.comic_id", ondelete="CASCADE"), nullable=False)
    rating = Column(SmallInteger, nullable=False)  # 1-5
    created_at = Column(TIMESTAMP, server_default=func.now())

    user = relationship("User", back_populates="ratings")
    comic = relationship("Comic", back_populates="ratings")

    __table_args__ = (UniqueConstraint("user_id", "comic_id", name="uix_user_comic_rating"),)

class Favorite(Base):
    __tablename__ = "favorites"

    favorite_id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.user_id", ondelete="CASCADE"), nullable=False)
    comic_id = Column(Integer, ForeignKey("comics.comic_id", ondelete="CASCADE"), nullable=False)
    created_at = Column(TIMESTAMP, server_default=func.now())

    user = relationship("User", back_populates="favorites")
    comic = relationship("Comic", back_populates="favorites")

    __table_args__ = (UniqueConstraint("user_id", "comic_id", name="uix_user_comic_favorite"),)
