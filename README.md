# Automation Doc Platform

A production-ready full-stack documentation and API testing platform with authentication, markdown notes, and curl-style request execution.

---

## Project Overview

**Automation Doc Platform** provides:

- **Documentation**: Markdown-based notes organized by categories, with search and dark/light mode.
- **Authentication**: JWT-based login/register with bcrypt and protected routes.
- **API Testing**: Build and execute HTTP requests (curl-style) from the UI, with history per user.
- **Cross-platform**: React Native (Expo) with React Native Web — runs on Android, iOS, and desktop Chrome.

---

## Architecture Diagram (ASCII)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           CLIENT (React Native + Expo)                       │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐ │
│  │   Auth      │  │  Docs       │  │  API Tester │  │  Theme (Dark/Light) │ │
│  │ Login/Reg   │  │  Markdown   │  │  Curl Exec  │  │  Responsive UI      │ │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘  └─────────────────────┘ │
│         │                │                │                                   │
│         └────────────────┼────────────────┘                                   │
│                          │                                                    │
│                    ┌─────▼─────┐  Context API / AsyncStorage                   │
│                    │  Axios    │  (token, user state)                          │
│                    └─────┬─────┘                                               │
└─────────────────────────┼───────────────────────────────────────────────────┘
                          │ HTTPS / REST
┌─────────────────────────▼───────────────────────────────────────────────────┐
│                     BACKEND (Node.js + Express)                               │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │   Helmet    │  │   CORS      │  │   Morgan    │  │   JWT Middleware    │  │
│  │   (secure   │  │   (origin   │  │   (logging) │  │   (protected routes)│  │
│  │   headers)  │  │   control)  │  │             │  │                     │  │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘  └──────────┬──────────┘  │
│         └────────────────┼────────────────┼────────────────────┘             │
│                          ▼                                                    │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │  Routes: /api/auth  |  /api/notes  |  /api/requests  |  /api/execute  │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                          │                                                    │
│                    ┌─────▼─────┐                                              │
│                    │ Mongoose  │  User, Notes, RequestHistory                 │
│                    │ MongoDB   │                                              │
│                    └───────────┘                                              │
└──────────────────────────────────────────────────────────────────────────────┘
```

---

## Tech Stack

| Layer      | Technologies |
|-----------|--------------|
| **Frontend** | React Native, Expo, React Navigation, Axios, AsyncStorage, Context API, NativeWind (Tailwind) |
| **Backend**  | Node.js, Express, MongoDB, Mongoose, JWT, bcrypt, dotenv, CORS, Helmet, Morgan |
| **Hosting**  | GitHub Pages (frontend), Render or Railway (backend) |

---

## Setup Instructions

### Prerequisites

- Node.js 18+
- npm or yarn
- MongoDB (local or Atlas)
- Git

### 1. Clone and install

```bash
git clone <your-repo-url>
cd automation-doc-platform
```

### 2. Backend

```bash
cd backend
cp .env.example .env
# Edit .env with your MONGO_URI, JWT_SECRET, PORT
npm install
npm run dev
```

### 3. Frontend

```bash
cd frontend
npm install
# For web (Chrome): npm run web
# For iOS: npm run ios
# For Android: npm run android
```

### 4. Environment variables

- **Backend** (`backend/.env`): See `backend/.env.example`.
- **Frontend**: Set `EXPO_PUBLIC_API_URL` (or equivalent) to your backend base URL.

---

## Deployment

### Frontend → GitHub Pages

1. Build for web: `cd frontend && npx expo export --platform web` (or use `web-build` output).
2. In repo **Settings → Pages**, set source to the branch/folder that contains the built files (e.g. `gh-pages` or `/docs` with copied build).
3. Ensure `EXPO_PUBLIC_API_URL` points to your deployed backend.

See `docs/DEPLOYMENT.md` for step-by-step GitHub Pages and Render/Railway instructions.

### Backend → Render or Railway

1. Create a new Web Service (Render) or project (Railway).
2. Connect the repo and set root to `backend` (or point start command to `backend`).
3. Add environment variables: `MONGO_URI`, `JWT_SECRET`, `PORT`, `NODE_ENV=production`.
4. Deploy; use the provided URL as `EXPO_PUBLIC_API_URL` in the frontend.

---

## Git Setup (first-time)

```bash
git init
git remote add origin https://github.com/parthprajapati29/automation-doc-platform.git
git branch -M main
git add .
git commit -m "Initial project setup with frontend and backend structure"
git push -u origin main
```

---

## Project Structure

```
automation-doc-platform/
├── frontend/          # React Native (Expo) + React Native Web
│   ├── app/
│   ├── components/
│   ├── context/
│   ├── services/
│   ├── screens/
│   ├── navigation/
│   └── App.js
├── backend/           # Node.js + Express + MongoDB
│   ├── controllers/
│   ├── routes/
│   ├── models/
│   ├── middleware/
│   ├── config/
│   ├── utils/
│   └── server.js
├── docs/              # Deployment and runbooks
└── README.md
```

---

## License

MIT
