# AreaFix BD

Smart Local Problem & Community Analytics Platform — a full-stack civic-tech project
(React + Vite + Tailwind frontend, Node/Express + MongoDB backend).

## Tech stack

**Frontend:** React, Vite, Tailwind CSS, React Router, Axios, Recharts, Leaflet,
React-Leaflet, Lucide React

**Backend:** Node.js, Express.js, MongoDB, Mongoose, JWT, bcryptjs, Multer

One deliberate substitution from the original spec: **bcryptjs** instead of
`bcrypt`. `bcrypt` is a native (C++) module that needs a compiler toolchain to
install; `bcryptjs` is a pure-JS, API-compatible drop-in that installs
anywhere with zero build step — same hashing algorithm, same security
properties, just easier for a student setup. Everything else matches the
requested stack exactly.

## Prerequisites

- Node.js 18+ and npm
- A MongoDB instance — either:
  - Local MongoDB running on `mongodb://127.0.0.1:27017`, or
  - A free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster (recommended if you don't want to install MongoDB locally)

## Setup

### 1. Backend

```bash
cd server
cp .env.example .env
# edit .env: set MONGO_URI to your MongoDB connection string,
# set JWT_SECRET to any long random string
npm install
npm run dev
```

The API starts on `http://localhost:5000`. Verify it's alive:

```bash
curl http://localhost:5000/api/health
```

### 2. Frontend

In a **second terminal**:

```bash
cd client
cp .env.example .env
npm install
npm run dev
```

The app opens on `http://localhost:5173`.

