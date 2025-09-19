# Comic Management System API Documentation

## Overview
A FastAPI-based comic management system with MySQL database, featuring user authentication, CRUD operations for comics, reviews, ratings, favorites, genres, and publishers.

## Authentication
- JWT-based authentication
- Admin and user roles
- Default admin: `admin@comicapp.com` / `admin123`

## Base URL
```
http://localhost:8000
```

## Endpoints

### Authentication

#### Login
```http
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "access_token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
  "token_type": "bearer"
}
```

### Users

#### Create User
```http
POST /users/
Content-Type: application/json

{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "password123"
}
```

#### Get All Users
```http
GET /users/?skip=0&limit=10
```

#### Get User by ID
```http
GET /users/{user_id}
```

#### Get User by Email
```http
GET /users/email/{email}
```

#### Update User
```http
PUT /users/{user_id}
Authorization: Bearer <token>
Content-Type: application/json

{
  "username": "newusername",
  "email": "newemail@example.com"
}
```

#### Delete User
```http
DELETE /users/{user_id}
Authorization: Bearer <token>
```

### Publishers (Admin Only)

#### Create Publisher
```http
POST /publishers/
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "name": "Shueisha",
  "country": "Japan",
  "founded_year": 1925
}
```

#### Get All Publishers
```http
GET /publishers/
```

#### Get Publisher by ID
```http
GET /publishers/{publisher_id}
```

#### Delete Publisher
```http
DELETE /publishers/{publisher_id}
Authorization: Bearer <admin_token>
```

### Genres (Admin Only)

#### Create Genre
```http
POST /genres/
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "name": "Action"
}
```

#### Get All Genres
```http
GET /genres/
```

#### Get Genre by ID
```http
GET /genres/{genre_id}
```

#### Delete Genre
```http
DELETE /genres/{genre_id}
Authorization: Bearer <admin_token>
```

### Comics

#### Create Comic
```http
POST /comics/
Content-Type: multipart/form-data

title: "One Piece"
type: "Manga"
status: "ongoing"
description: "A pirate adventure story"
release_date: "1997-07-22"
publisher_id: 1
genres: "1,2,3"
image: <file>
```

#### Get All Comics
```http
GET /comics/?skip=0&limit=100
```

#### Get Comic by ID
```http
GET /comics/{comic_id}
```

#### Update Comic
```http
PUT /comics/{comic_id}
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "New Title",
  "status": "completed",
  "genres": [1, 2, 3]
}
```

#### Delete Comic
```http
DELETE /comics/{comic_id}
Authorization: Bearer <token>
```

### Reviews

#### Create Review
```http
POST /reviews/
Content-Type: multipart/form-data

user_id: 1
comic_id: 1
content: "Great story!"
image: <file>
```

#### Get Reviews by Comic
```http
GET /comics/{comic_id}/reviews/?skip=0&limit=100
```

#### Get Reviews by User
```http
GET /users/{user_id}/reviews/?skip=0&limit=100
```

#### Get Review by ID
```http
GET /reviews/{review_id}
```

#### Update Review
```http
PUT /reviews/{review_id}
Authorization: Bearer <token>
Content-Type: application/json

{
  "content": "Updated review content"
}
```

#### Delete Review
```http
DELETE /reviews/{review_id}
Authorization: Bearer <token>
```

### Ratings

#### Add/Update Rating
```http
POST /ratings/
Authorization: Bearer <token>
Content-Type: application/json

{
  "user_id": 1,
  "comic_id": 1,
  "rating": 5
}
```

#### Get User Rating for Comic
```http
GET /ratings/user/{user_id}/comic/{comic_id}
Authorization: Bearer <token>
```

#### Get Rating Statistics for Comic
```http
GET /ratings/comic/{comic_id}/stats
```

**Response:**
```json
{
  "average_rating": 4.2,
  "total_ratings": 150,
  "rating_distribution": {
    "1": 5,
    "2": 10,
    "3": 25,
    "4": 60,
    "5": 50
  }
}
```

### Favorites

#### Add Favorite
```http
POST /favorites/
Authorization: Bearer <token>
Content-Type: application/json

{
  "user_id": 1,
  "comic_id": 1
}
```

#### Get User Favorites
```http
GET /favorites/user/{user_id}/?skip=0&limit=100
Authorization: Bearer <token>
```

#### Remove Favorite
```http
DELETE /favorites/user/{user_id}/comic/{comic_id}
Authorization: Bearer <token>
```

## Error Responses

### 400 Bad Request
```json
{
  "detail": "Error message"
}
```

### 401 Unauthorized
```json
{
  "detail": "Could not validate credentials",
  "headers": {
    "WWW-Authenticate": "Bearer"
  }
}
```

### 403 Forbidden
```json
{
  "detail": "Not enough permissions"
}
```

### 404 Not Found
```json
{
  "detail": "Resource not found"
}
```

## Setup Instructions

1. Install dependencies:
```bash
pip install -r requirements.txt
```

2. Set up environment variables in `.env`:
```
DATABASE_URL=mysql+mysqlconnector://username:password@localhost:3306/comic_db
SECRET_KEY=your-secret-key-here
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

3. Run the application:
```bash
uvicorn main:app --reload
```

4. Access the interactive API docs at:
```
http://localhost:8000/docs
```

## Database Schema

- **Users**: user_id, username, email, hashed_password, role, created_at
- **Publishers**: publisher_id, name, country, founded_year, created_at
- **Genres**: genre_id, name
- **Comics**: comic_id, title, type, status, description, image_url, release_date, publisher_id, created_at, updated_at
- **Reviews**: review_id, user_id, comic_id, content, image_url, created_at, updated_at
- **Ratings**: rating_id, user_id, comic_id, rating, created_at
- **Favorites**: favorite_id, user_id, comic_id, created_at

## Security Features

- Password hashing with bcrypt
- JWT token authentication
- Role-based access control (admin/user)
- User ownership validation for reviews and ratings
- Admin-only operations for publishers and genres
