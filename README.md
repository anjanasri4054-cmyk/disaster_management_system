# DISASTER-X AI
> **Predict. Respond. Save Lives.**

DISASTER-X AI is a unified, real-world geospatial emergency management and predictive disaster intelligence platform designed for governments, emergency response services, NGOs, civil rescue divisions, and citizens. 

Inspired by interfaces from Palantir, SpaceX, and NASA, the platform features glassmorphic dark-HUD styling, real-time Socket.IO alerting, high-resolution Leaflet GIS overlays, Recharts analytics, and natural language command processing.

---

## 🛠️ Architecture & Tech Stack

```mermaid
graph TD
  Client[React / Next.js Frontend] -->|REST / WebSocket| API[Express.js Backend API]
  API -->|Prisma ORM| DB[(PostgreSQL Database)]
  API -->|JSON Telemetry| AI[FastAPI Python Microservice]
  API -->|Caching / PubSub| Cache[(Redis Cache)]
```

* **Frontend**: React (Next.js 16 App Router) • TypeScript • Tailwind CSS • Framer Motion • Leaflet GIS • Recharts Telemetries
* **Backend**: Node.js (Express.js) • Socket.IO (WebSockets) • Prisma ORM • JWT Authentication (Multi-Factor & Biometric Mocks)
* **AI Service**: Python FastAPI • Cellular Automata Fire Modeler • Physics-deflection Cyclone Track Forecaster
* **Orchestration**: Docker Compose • Nginx Reverse Proxy (production configurations ready)

---

## 🚀 Getting Started

To support both seamless client demos and true multi-tier operations out of the box, the frontend features a **Dual-Mode API Layer**. It will fall back to local mock storage automatically if the database backend is not running, allowing instant browser previews.

### Option A: Running the Client Offline (Instant Mock Preview)
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install client dependencies (already pre-installed in workspace):
   ```bash
   npm install
   ```
3. Boot Next.js in development mode:
   ```bash
   npm run dev
   ```
4. Access the console at [http://localhost:3000](http://localhost:3000).

### Option B: Running the Full Multi-Tier Stack (Dockerized)
This spins up the database, cache, Express API server, and FastAPI AI microservice:
1. Make sure Docker is running on your system.
2. In the root workspace directory, run:
   ```bash
   docker-compose up --build
   ```
3. The services map to the following ports:
   * **Next.js Client**: [http://localhost:3000](http://localhost:3000)
   * **Express Gateway**: [http://localhost:5000](http://localhost:5000)
   * **FastAPI AI Engine**: [http://localhost:8000](http://localhost:8000)

---

## 🔑 Pre-Configured Test Credentials

For quick evaluation, use the credentials below at the secure login console (or bypass credentials entirely using the **Quick Biometric Login** triggers):

| Command Role | Email Address | Default Password | Features Accessible |
| :--- | :--- | :--- | :--- |
| **Govt / Incident Commander** | `commander@disasterx.ai` | `disaster_x_pass` | AI Simulations, Resource dispatching, Hydro-telemetry meters |
| **Volunteer / First Responder** | `volunteer@disasterx.ai` | `disaster_x_pass` | Tactical Mission routing, Checklist ticks, Sector team chat |
| **Citizen / Resident** | `citizen@disasterx.ai` | `disaster_x_pass` | 3s SOS broadcast, Camera damage classification, Shelter maps |
| **Super Administrator** | `admin@disasterx.ai` | `disaster_x_pass` | Real-time system audit logs, API gateway traffic graphs |

---

## 📡 REST API & Services Guide

### 1. Gateway API (`http://localhost:5000/api`)
* `POST /auth/register` — Creates new responder credentials.
* `POST /auth/login` — Emits JWT and registers terminal sessions.
* `POST /auth/biometric` — Quick optical fingerprint/face verification.
* `GET /incidents` — Fetches active verified crisis events.
* `POST /incidents` — Reports new event; triggers real-time Socket.IO broadcasts.
* `GET /resources` — Monitors helicopters, water tankers, and meal stocks.
* `POST /resources/requests` — Creates new supply dispatches.
* `GET /shelters` — Shows location safety limits and occupant counts.
* `POST /shelters/check-in` — Verification triggers incrementing shelter occupancy.

### 2. AI Engine Services (`http://localhost:8000`)
* `POST /predict/fire-spread` — Calculates wildfire cell expansion based on wind coordinates.
* `POST /predict/cyclone-path` — Simulates Coriolis deflection and track routes.
* `POST /classify/damage` — Extracts structural integrity labels from drone images.
