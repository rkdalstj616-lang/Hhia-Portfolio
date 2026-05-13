# Minseo Project

This repository is split into frontend and backend components.

## Directory Structure
- `frontend`: Next.js frontend application.
- `backend`: Node.js Express backend application.

## Running Locally

### Root Build
```bash
npm install
npm run build
```

This builds the Next.js frontend, then copies the static export into both `frontend/dist` and `backend/dist`.

### Frontend
```bash
cd frontend
npm install
npm run dev
```

### Backend
```bash
cd backend
npm install
node server.js
```

## Deployment
For Render, deploy the repository root as a Node.js web service.

Use `npm install` as the build command and `npm start` as the start command. The root `postinstall` hook installs the nested frontend and backend dependencies, builds the Next.js export, and copies the same static output into both `frontend/dist` and `backend/dist`, so the Express server can serve the frontend directly.

The backend is the only runtime server in production. The removed Next.js route handler for `/api/chat` is now handled by the Express API in `backend/server.js`, which keeps the deployment model consistent with Render.
