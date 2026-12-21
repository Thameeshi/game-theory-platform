# Equilibrium LMS — IM 2204 Strategic Thinking & Game Theory

An experiential, role-based Learning Management System for **IM 2204: Strategic Thinking & Game Theory** (*B.Sc. (Hons) in Information Technology & Management, Level 2*).

Every weekly module implements a structured five-stage pedagogical loop (**Play → Reflect → Learn → Practice → Discuss**) anchored in **Social Constructivism**, **Kolb’s Experiential Learning Cycle**, the **Revised Bloom’s Taxonomy**, **SOLO Taxonomy** rubrics, and **ADDIE / ASSURE** instructional design.

---

## Role-Separated Portals

Each user role authenticates into a dedicated full-width workspace with isolated navigation and permissions:

| Role | Default Portal | Demo Username / Email | Demo Password | Key Capabilities |
| :--- | :--- | :--- | :--- | :--- |
| **Student** | `/student/dashboard` | `student` (`alex.silva@itm.ac.lk`) | `Student@2026` | 8 weekly modules, 10 live simulations, multimedia lectures (audio narration + transcripts + offline notes), labs, quizzes, SOLO journals, group wiki, peer capstone review, 100% gradebook & badges |
| **Lecturer** | `/lecturer/dashboard` | `instructor` (`a.fernando@itm.ac.lk`) | `Teach@2026` | Cohort engagement & ADDIE Pre→Post learning gains, module visibility & 48h window controls, live drop-in scheduling, SOLO Taxonomy grading studio, student transcripts, CSV gradebook export, forum facilitation, 74-question item bank & MoodleCloud XML/iframe export |
| **Admin** | `/admin/dashboard` | `admin` (`lms.admin@itm.ac.lk`) | `Admin@2026` | Platform & SQLite WAL telemetry, user provisioning, role assignment, password resets, account suspension, module weighting verification, system JSON snapshot export, immutable security audit logs |

---

## Local Development & Single-Command Production Run

**Prerequisite:** Node.js `>= 22.5.0` (uses Node’s native `node:sqlite` in WAL mode — zero external database server required).

```bash
# 1. Install dependencies
npm run install:all

# 2. Build the React frontend into frontend/dist
npm run build

# 3. Start the unified Express + SPA server (http://localhost:3001)
npm start
```

For hot-reloading development in two terminals:

```bash
npm run dev:backend   # API on http://localhost:3001
npm run dev:frontend  # Vite dev server on http://localhost:5173
```

---

## Hosting & Cloud Deployment (Free & Ready in 2 Minutes)

Because the backend serves both the REST API (`/api/*`) and the compiled React SPA (`frontend/dist`) from a single Node 22 process, you can deploy the entire platform as **one service** with zero CORS hassle.

### Option A: Deploy on Render (Free Web Service via GitHub)
1. Push this repository to GitHub.
2. Go to [Render Dashboard](https://dashboard.render.com/) → **New +** → **Blueprint** (or **Web Service**).
3. Connect your GitHub repository — Render automatically detects `render.yaml` and `Dockerfile`.
4. Click **Deploy**. Render builds the Docker image (`node:22-alpine`), verifies `/api/health`, and gives you a live `https://equilibrium-lms-xxxx.onrender.com` URL.

### Option B: Deploy on Railway (Recommended for Persistent SQLite Volume)
1. Push this repository to GitHub.
2. Go to [Railway](https://railway.app/) → **New Project** → **Deploy from GitHub repo**.
3. Railway automatically builds using the root `Dockerfile`.
4. *(Optional)* Add a Railway **Volume** mounted at `/app/backend/data` so student submissions and grades persist across redeploys, then click **Generate Domain** under Networking.
