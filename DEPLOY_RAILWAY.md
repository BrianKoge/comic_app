# Deploy to Railway (FastAPI + React)

## Prerequisites
- GitHub repo connected: https://github.com/BrianKoge/comic_app
- Railway account with GitHub integration

---

## 1) Backend (FastAPI)
1. In Railway: New → Database → PostgreSQL.
   - Copy the connection string (DATABASE_URL)
2. New → Deploy from Repo → select `comic_app`.
3. Service → Settings:
   - Start Command:
     ```
     uvicorn main:app --host 0.0.0.0 --port $PORT
     ```
4. Service → Variables:
   - SECRET_KEY: generate a long random string
   - DATABASE_URL: paste from PostgreSQL
   - ALGORITHM: HS256
   - ACCESS_TOKEN_EXPIRE_MINUTES: 30
5. Deploy → Open the URL → verify `/health` returns `{ "status": "healthy" }`.
6. Optional: Persistent uploads
   - Create Volume, mount at `/app/static/images` (matches code)

---

## 2) Frontend (React)
Option A: Railway Static Service
1. New → Deploy from Repo → select `comic_app`.
2. Service root: `frontend`
3. Variables:
   - REACT_APP_API_BASE_URL: `https://<your-backend>.up.railway.app`
   - REACT_APP_API_TIMEOUT: `10000`
4. Build Command:
   ```
   npm ci && npm run build && npm i -D serve
   ```
5. Start Command:
   ```
   npx serve -s build -l $PORT
   ```

Option B: Netlify/Vercel (recommended for static)
- Root/Project: `frontend`
- Build: `npm run build`
- Output: `build`
- Environment:
  - `REACT_APP_API_BASE_URL=https://<your-backend>.up.railway.app`

---

## 3) CORS (production)
In `main.py`, restrict origins when ready:
```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://<your-frontend-domain>"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

---

## 4) Smoke Tests
- Backend: `GET /health` → 200
- Frontend: Open site; API requests go to your backend domain
- Auth: register/login → redirect works (/profile or /admin/dashboard)
- Images: create comic with image, then update image → displays correctly
- Filters: genre/publisher/type/status/sort work; no 422s

---

## 5) Notes
- If using volumes, uploads persist across restarts; if not, use S3/Cloudinary.
- Frontend uses `REACT_APP_API_BASE_URL` at build time.
