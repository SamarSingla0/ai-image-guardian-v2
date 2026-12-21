# 🛡️ AI Image Guardian

**AI Image Guardian** is a full-stack, AI-powered image moderation platform that scans user-uploaded images for unsafe content such as nudity, violence, and weapons. Risky images are automatically flagged and visually shielded using a blur + warning interface to protect viewers.

The system is privacy-first, user-centric, and designed to demonstrate real-world AI moderation workflows.

---

## ✨ Key Features

### 🔍 AI Moderation Pipeline

* Images are uploaded and analyzed using the **Sightengine Image Moderation API**
* Each image is stored with:

  * Safety verdict (`is_safe`)
  * Confidence score (highest unsafe probability)
  * AI tags (e.g., *Nudity – explicit 84%*, *Weapon*)

### 🖼️ Privacy-Aware Gallery

* Unsafe images are **blurred by default**
* Content warning overlay with a **“View Anyway”** toggle
* Ensures user consent before displaying sensitive content

### 📊 User Dashboard & Profile

* Simple upload flow with **instant moderation feedback**
* Personal gallery of all scanned images
* Profile statistics:

  * Total images scanned
  * Safe vs flagged counts

### 🔐 Secure Authentication

* JWT-based authentication using **SimpleJWT**
* Register, login, refresh tokens
* All image and profile endpoints are protected

---

## 🧠 Tech Stack

**Frontend**

* React (Vite)
* React Router
* Axios

**Backend**

* Django
* Django REST Framework
* SimpleJWT

**AI Moderation**

* Sightengine Image Moderation API

**Database**

* SQLite (development/demo)
* Easily swappable with PostgreSQL for production

**Styling**

* Custom CSS
* Glassmorphism-inspired white/blue futuristic theme

---

## 🏗️ Architecture Overview

1. User authenticates using JWT.
2. Authenticated user uploads an image.
3. Django backend stores the image and sends it to Sightengine’s `/check.json` endpoint.
4. Sightengine response is parsed into:

   * `is_safe` (boolean)
   * `confidence_score`
   * `ai_tags`
5. Gallery and profile pages fetch data via API and render a **privacy-first UI**.

---

## 📁 Project Structure

```
AI-image-Guardian/
│
├── backend/
│   ├── .env.example          # Environment variable template
│   ├── requirements.txt      # Backend Python dependencies
│   └── core/
│       ├── core/             # Django project (settings, URLs)
│       ├── api/              # Models, serializers, views, AI integration
│       └── manage.py
├── render.yaml              # Render backend service setup
├── netlify.toml             # Netlify build and SPA routing setup
├── .python-version          # Python version used by Render
│
├── frontend/
│   ├── src/
│   │   ├── pages/            # Login, Register, Dashboard, Gallery, Profile
│   │   ├── components/       # Navbar, ImageCard, ProtectedRoute
│   │   ├── context/          # AuthContext (JWT handling)
│   │   └── api.js            # Axios client
│   └── vite.config.js        # Dev proxy for /api and /media
│
└── README.md
```

---

## 🚀 Getting Started (Local Setup)

### 1️⃣ Backend (Django)

```bash
cd backend
python -m venv .venv
```

**Activate virtual environment**

* Windows (PowerShell):

```bash
.venv\Scripts\Activate.ps1
```

* macOS / Linux:

```bash
source .venv/bin/activate
```

**Install dependencies**

```bash
pip install -r requirements.txt
```

**Configure environment and Sightengine**

In a terminal opened at the project root, copy `backend/.env.example` to `backend/.env`:

* Windows PowerShell: `Copy-Item backend/.env.example backend/.env`
* macOS / Linux: `cp backend/.env.example backend/.env`

Open `backend/.env` and set `DJANGO_SECRET_KEY` to a private random value. Then add the credentials from your Sightengine account to these two variables:

```env
SIGHTENGINE_API_USER=your_sightengine_api_user
SIGHTENGINE_API_SECRET=your_sightengine_api_secret
```

The Sightengine credentials belong in `backend/.env` (not in the frontend). The backend loads this file when Django starts. Keep your real `.env` private and never commit it.

**Run database migrations and start the backend**

```bash
cd core
python manage.py migrate
python manage.py runserver 8001
```

The API is available at:

```text
http://127.0.0.1:8001/api/
```

---

### 2️⃣ Frontend (React)

Open a second terminal from the project root and run:

```bash
cd frontend
npm install
npm run dev
```

**Vite Dev Server**

```
http://localhost:5173
```

During development:

* `/api` and `/media` are proxied to `http://127.0.0.1:8001`

Register an account in the app, then upload an image from the dashboard. Upload moderation requires valid Sightengine credentials in `backend/.env`.

---

## 🔑 API Endpoints

### Authentication

```http
POST /api/register/   → { username, email, password }
POST /api/login/      → JWT access + refresh tokens
POST /api/token/refresh/ → new JWT access token
GET  /api/health/        → { status: "ok" }
```

All protected routes require:

```
Authorization: Bearer <access_token>
```

### Image Operations

```http
POST /api/upload/     → Upload image (multipart/form-data)
GET  /api/gallery/    → User’s image list
GET  /api/stats/      → { total_uploads, safe_images, flagged_images }
```

---

## 🌍 Deploy to Render and Netlify

The repository includes `render.yaml` for the Django backend and `netlify.toml` for the React frontend. Render stores the SQLite database and uploaded images on a 1 GB persistent disk. Render requires a paid web service for persistent disks, so review the selected service and disk before creating the Blueprint. The disk keeps data across restarts and deploys, but this single-instance SQLite setup is intended for a small project. See [Render persistent disks](https://render.com/docs/disks) and [Render free service limits](https://render.com/docs/free).

### Before deploying

1. Push this project to a GitHub repository. Render and Netlify both deploy from that repository.
2. Get a working Sightengine API user and API secret. The credentials currently in local `backend/.env` returned HTTP 401, so replace them with a valid pair before enabling image moderation live.
3. Do not commit `backend/.env`. The backend `.gitignore` excludes it.

### 1. Deploy the backend on Render

1. In Render, create a **Blueprint** and connect the GitHub repository containing this project. Render reads the root `render.yaml`.
2. Enter `SIGHTENGINE_API_USER` and `SIGHTENGINE_API_SECRET` when Render asks for the secret values. Do not put them in `render.yaml` or the frontend.
3. Review the paid web service and persistent disk in the Blueprint summary, then create the Blueprint.
4. Wait for the deploy to finish. Check the backend health URL at `https://<render-service>.onrender.com/api/health/`.

The Blueprint runs migrations when the service starts and collects static files during the build. The SQLite database and uploaded images stay on the persistent disk.

### 2. Deploy the frontend on Netlify

1. In Netlify, import the same GitHub repository. The root `netlify.toml` sets the frontend directory, `npm run build`, the `dist` publish folder, and React Router fallback.
2. Add the environment variable `VITE_API_BASE_URL` in Netlify with the backend API URL, including `/api/`, for example `https://<render-service>.onrender.com/api/`.
3. Deploy the site and copy its public Netlify URL.

Netlify’s Vite setup uses `npm run build` and publishes `dist`; the SPA rewrite keeps direct visits to routes such as `/gallery` working. See [Netlify Vite setup](https://docs.netlify.com/build/frameworks/framework-setup-guides/vite/) and [Netlify SPA rewrites](https://docs.netlify.com/manage/routing/redirects/rewrites-proxies/).

### 3. Allow the Netlify site in the backend

In the Render backend service’s environment settings, replace `CORS_ALLOWED_ORIGINS` with the exact Netlify site origin, such as `https://<your-site>.netlify.app` (no path and no trailing slash). Save the change and redeploy the backend.

After both deploys finish, register a new account and upload an image to confirm moderation and the gallery. The local SQLite database was cleared earlier, so the old local accounts are not available on Render.

---

## 🔮 Future Improvements

* Role-based access (moderators vs regular users)
* Multiple AI providers with fallback support
* Email alerts for flagged content
* Admin dashboard for global moderation analytics
* Cloud storage (S3 / Cloudinary)

---

## 📜 License

MIT License
(You are free to modify or replace this with your preferred license.)
