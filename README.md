# CivicBridge Bengaluru

Civic accountability platform for Bengaluru — IBM Bobathon prototype.

---

## Quick Start

### 1. Start the database (Docker required)

```bash
docker compose up -d
```

This starts a PostgreSQL 16 + PostGIS 3.4 container on `localhost:5432`.
Data is persisted in a named Docker volume (`civicbridge_db_data`).

### 2. Start the backend

```bash
cd backend

# First time only: create a virtual environment and install dependencies
python -m venv venv
venv\Scripts\activate          # Windows
# source venv/bin/activate     # macOS / Linux

pip install -r requirements.txt

# Copy the example environment file and edit if needed
copy .env.example .env         # Windows
# cp .env.example .env         # macOS / Linux

# Start the development server
uvicorn app.main:app --reload --port 8000
```

The API will be available at:
- `http://localhost:8000/health` — health check
- `http://localhost:8000/docs` — interactive API explorer (Swagger UI)
- `http://localhost:8000/redoc` — ReDoc API documentation

### 3. Start the frontend

```bash
cd frontend

# First time only: install Node dependencies
npm install

# Start the development server
npm run dev
```

The frontend will be available at `http://localhost:5173`.

---

## Project Structure

```
civicbridge/
├── backend/
│   ├── app/
│   │   ├── main.py        # FastAPI entry point
│   │   ├── config.py      # Environment-based configuration
│   │   ├── database.py    # SQLAlchemy engine and session
│   │   ├── models.py      # ORM table definitions
│   │   ├── schemas.py     # Pydantic request/response models
│   │   ├── routers/       # API route handlers (added per phase)
│   │   └── services/      # Business logic (clustering, priority)
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── App.jsx        # Root component with routing
│   │   ├── main.jsx       # React entry point
│   │   ├── api/client.js  # Centralised Axios API client
│   │   ├── pages/         # One component per route (added per phase)
│   │   └── components/    # Reusable UI components (added per phase)
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── docker-compose.yml
└── README.md
```

---

## Technology Stack

| Layer     | Technology                         |
|-----------|------------------------------------|
| Frontend  | React 18, Vite, React Router, Axios, Leaflet |
| Backend   | Python, FastAPI, SQLAlchemy, Pydantic |
| Database  | PostgreSQL 16 + PostGIS 3.4        |
| Dev tools | Docker Compose, Uvicorn            |

---

## Prototype Limitations

- **Session identity:** The browser localStorage UUID is used only for upvote deduplication. It is not a secure authentication system.
- **File storage:** Photos are stored on the local filesystem under `backend/uploads/`. This is not suitable for production.
- **Simulated assignments:** Engineer bounty points and assignment workflows are demonstration-only and do not represent real government contracts or payments.
- **AI independence:** Priority scoring uses a deterministic formula. No LLM is called during normal operation.
