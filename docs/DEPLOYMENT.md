# Deployment Guide

This guide covers deploying the **frontend** to GitHub Pages and the **backend** to Render or Railway.

---

## Prerequisites

- GitHub repository: `automation-doc-platform`
- MongoDB: use [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) for production (free tier is fine)
- Node.js 18+ (for local build verification)

---

## 1. Backend: Deploy to Render

### 1.1 Create Web Service

1. Go to [Render](https://render.com) and sign in (or use GitHub).
2. **New** → **Web Service**.
3. Connect your GitHub repo and select `automation-doc-platform`.

### 1.2 Configure service

- **Root Directory:** `backend`
- **Runtime:** Node
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Instance type:** Free (or paid for always-on)

### 1.3 Environment variables

Add in Render dashboard → **Environment**:

| Key          | Value |
|-------------|--------|
| `NODE_ENV`  | `production` |
| `PORT`      | `10000` (Render sets this; you can leave default) |
| `MONGO_URI` | Your MongoDB Atlas connection string |
| `JWT_SECRET`| Long random string (e.g. from `openssl rand -hex 32`) |
| `JWT_EXPIRE`| `7d` (optional) |
| `CORS_ORIGIN` | Your GitHub Pages URL, e.g. `https://parthprajapati29.github.io` |

Save and deploy. Note the service URL (e.g. `https://automation-doc-platform-xxxx.onrender.com`).

---

## 2. Backend: Deploy to Railway (alternative)

1. Go to [Railway](https://railway.app) and connect GitHub.
2. **New Project** → **Deploy from GitHub** → select repo.
3. Set **Root Directory** to `backend` (or add `railway.json` in backend with `"build": { "builder": "NIXPACKS" }`).
4. In **Variables**, add: `NODE_ENV`, `PORT`, `MONGO_URI`, `JWT_SECRET`, `CORS_ORIGIN` (same as above).
5. Deploy and copy the public URL.

---

## 3. Frontend: Deploy to GitHub Pages

### 3.1 Build for web

The frontend is Expo with React Native Web. To produce a static web build:

```bash
cd frontend
npm install
```

Set the API URL to your **deployed backend** before building:

- Create `frontend/.env` (or set in shell):
  - `EXPO_PUBLIC_API_URL=https://your-backend.onrender.com`  
  (or your Railway URL; no trailing slash)

Then build:

```bash
npx expo export --platform web
```

Output will be in `frontend/dist/` (or `web-build/` depending on Expo version).

### 3.2 Push build to GitHub Pages

**Option A: Push `dist` to `gh-pages` branch**

```bash
cd frontend
npx expo export --platform web
# If output is in dist/
cd dist
git init
git add -A
git commit -m "Deploy web build"
git branch -M main
git push -f https://github.com/parthprajapati29/automation-doc-platform.git main:gh-pages
```

Then in GitHub: **Settings** → **Pages** → Source: **Deploy from a branch** → Branch: `gh-pages` → folder `/ (root)` → Save.

**Option B: Use a GitHub Actions workflow**

Create `.github/workflows/deploy-pages.yml`:

```yaml
name: Deploy to GitHub Pages
on:
  push:
    branches: [main]
jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
          cache-dependency-path: frontend/package-lock.json
      - name: Install and build
        run: |
          cd frontend
          npm ci
          echo "EXPO_PUBLIC_API_URL=${{ secrets.EXPO_PUBLIC_API_URL }}" >> .env
          npx expo export --platform web
      - name: Deploy to GitHub Pages
        uses: peaceiris/actions-gh-pages@v3
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: frontend/dist
```

Add repository secret `EXPO_PUBLIC_API_URL` = your backend URL. After push to `main`, the workflow will build and deploy.

### 3.3 Set CORS on backend

Ensure your backend `CORS_ORIGIN` includes the exact GitHub Pages URL:

- `https://parthprajapati29.github.io`
- Or custom domain if you use one.

---

## 4. Post-deployment checklist

- [ ] Backend health: `GET https://your-backend-url/health` returns `{ "status": "ok" }`.
- [ ] Frontend loads and shows login.
- [ ] Register/Login works (MongoDB connected, JWT set).
- [ ] API Tester and Docs work when logged in.
- [ ] No secrets in frontend repo (only `EXPO_PUBLIC_*` is safe).

---

## 5. Git setup (first-time)

From project root:

```bash
git init
git remote add origin https://github.com/parthprajapati29/automation-doc-platform.git
git branch -M main
git add .
git commit -m "Initial project setup with frontend and backend structure"
git push -u origin main
```

Use your repo: https://github.com/parthprajapati29/automation-doc-platform
