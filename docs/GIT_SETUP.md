# Git setup instructions

Run these commands from the **project root** (`automation-doc-platform/`).

## 1. Initialize and first commit

```bash
git init
git add .
git commit -m "Initial project setup with frontend and backend structure"
```

## 2. Connect to GitHub and push

Replace `YOUR_USERNAME` with your GitHub username.

```bash
git remote add origin https://github.com/YOUR_USERNAME/automation-doc-platform.git
git branch -M main
git push -u origin main
```

If the repository already exists on GitHub with content (e.g. README), you may need:

```bash
git pull origin main --allow-unrelated-histories
# resolve any conflicts, then:
git push -u origin main
```

## 3. Verify

- Open `https://github.com/YOUR_USERNAME/automation-doc-platform` and confirm all folders and files are present.
- Do not commit `.env` or `node_modules` (they are in `.gitignore`).
