# DentalAI - Autonomous Dental Clinic AI Suite

An AI-powered dental clinic assistant and multi-agent clinical workflow platform. DentalAI automates pre-visit patient symptom screening, real-time appointment scheduling with validated tool calling, emergency triage and escalation, and dentist clinical summaries.

---

## 🚀 Quick Start

### Prerequisites

- **Node.js**: v18.0.0 or higher
- **Python**: v3.10 or higher
- **Package Managers**: `npm` and `pip`

### 1. Installation

```bash
# 1. Install root dependencies
npm install

# 2. Install frontend dependencies
cd frontend
npm install
cd ..

# 3. Install backend dependencies
cd backend
pip install -r requirements.txt
cd ..
```

---

## 💻 Running the Application

### Option A: One-Click Windows Launcher (Recommended)
Double-click `start.bat` or run:
```powershell
.\start_all.ps1
```
This automatically starts both the FastAPI backend (Port 8000) and the Vite React frontend (Port 5173) in clean, dedicated terminals.

### Option B: npm Dev Script
```bash
npm run dev
```

### Option C: Individual Services

**Backend (FastAPI on Port 8000):**
```bash
cd backend
python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```
- API Base: [http://127.0.0.1:8000](http://127.0.0.1:8000)
- Interactive Swagger Docs: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)

**Frontend (React + Vite on Port 5173):**
```bash
cd frontend
npm run dev
```
- Web Application: [http://localhost:5173](http://localhost:5173)

---

## 🔑 Demo Login Credentials

The database automatically seeds with realistic demo data on startup:

| Portal | Email | Password | Role | Description |
| :--- | :--- | :--- | :--- | :--- |
| **Patient Portal** | `patient@demo.com` | `demo123` | Patient | Sarah Johnson (Chat with AI, book visits, profile) |
| **Dentist Portal** | `dentist@demo.com` | `demo123` | Dentist | Dr. Sarah Chen (Schedule, patients, AI alerts) |
| **Admin Panel** | `admin@demo.com` | `demo123` | Admin | System administrator |

> **Tip**: The login page also features one-click quick demo buttons for instant access!

---

## 🧪 Testing

### Backend Test Suite (52/52 Tests Passing)
```bash
# Run pytest with root pythonpath
python -m pytest backend\tests tests\backend
```

### Frontend Typecheck & Build
```bash
cd frontend
npm run build
```

---

## 📁 Project Architecture

```
DentalAI/
├── backend/                  # FastAPI + SQLAlchemy Python Backend
│   ├── agents/               # Multi-agent AI implementations
│   │   ├── orchestrator.py   # Intent classifier and router
│   │   ├── reception_agent.py# General clinic inquiries (hours, fees, insurance)
│   │   ├── screening_agent.py# Pre-visit intake & symptom collection
│   │   ├── appointment_agent.py# Validated tool-calling appointment booking
│   │   ├── urgency_agent.py  # Deterministic red-flag emergency safety evaluator
│   │   ├── summary_agent.py  # AI clinical summary generation
│   │   └── followup_agent.py # Post-procedure self-care guidance
│   ├── api/                  # REST API routes
│   │   ├── endpoints/
│   │   │   ├── auth.py       # JWT authentication & registration
│   │   │   ├── appointments.py # Appointment booking, listing, cancellations
│   │   │   ├── dentists.py   # Dentist directory & profiles
│   │   │   ├── patients.py   # Patient records & charts
│   │   │   ├── alerts.py     # Real-time dentist urgency alerts
│   │   │   ├── intakes.py    # Structured intake submissions & review
│   │   │   └── ai/chat.py    # AI conversation pipeline
│   ├── database/             # SQLite async database engine
│   ├── models/               # SQLAlchemy ORM models
│   ├── schemas/              # Pydantic v2 schemas
│   ├── services/             # Business logic & tools
│   ├── seed.py               # Auto-seeding script with demo clinic data
│   └── main.py               # FastAPI application entry point
│
├── frontend/                 # React 18 + Vite + TypeScript + Tailwind
│   ├── src/
│   │   ├── components/       # Reusable UI & layout components
│   │   ├── pages/
│   │   │   ├── HomePage.tsx  # Public landing page
│   │   │   ├── LoginPage.tsx # Sign-in page with quick demo toggles
│   │   │   ├── SettingsPage.tsx # User preferences & notifications
│   │   │   ├── patient/      # Patient portal (Dashboard, Chat, Appointments, Profile)
│   │   │   └── dentist/      # Dentist portal (Dashboard, Schedule, Patients, Charts, Alerts)
│   │   ├── services/         # Centralized API client & endpoint services
│   │   ├── hooks/            # React custom hooks (useAuth, useAppointments, useChat)
│   │   └── utils/            # Formatting & classname helpers
│   └── vite.config.ts        # Vite config with backend /api proxy
│
├── docs/                     # Architectural, agent, security, and API documentation
├── scripts/                  # Development scripts
└── start.bat                 # One-click Windows runner
```

---

## 🎯 Core Features

### For Patients
- **AI Assistant**: 24/7 conversational assistant for pre-visit screening and clinic questions.
- **Appointment Scheduling**: Real-time slot selection, calendar viewing, and cancellation.
- **Symptom Tracker**: Structured gathering of chief complaint, pain scale, and duration.
- **Medical Profile**: Personal health history, known allergies, and insurance management.

### For Dentists & Clinicians
- **Clinical Dashboard**: Real-time overview of today's schedule, patient load, and active alerts.
- **Urgency Alerts**: Instant notification of patients reporting red-flag symptoms (severe pain, facial swelling, difficulty breathing).
- **Patient Charting**: Detailed demographic and intake records, dental history, and contact information.
- **AI Clinical Summaries**: One-click intelligent summarization of patient pre-visit intakes and symptoms.

---

## ⚠️ Medical Disclaimer

DentalAI is designed to assist dental practices with administrative automation, preliminary triage guidance, and appointment scheduling. It is **NOT** a certified medical diagnostic device and does **NOT** substitute for professional clinical judgment, diagnosis, or treatment.

---

## 📄 License

MIT License - see [LICENSE](LICENSE) for details.

## Deploying the frontend to Vercel

The documented React/Vite frontend is in `frontend/`. When importing this
repository into Vercel, set the **Root Directory** to `frontend`, the build
command to `npm run build`, and the output directory to `dist`.

Set `VITE_API_URL` in the Vercel project to the deployed FastAPI base URL,
including `/api` (for example, `https://your-api.example.com/api`). Import `backend/` as a second Vercel project to deploy the FastAPI API. Give it
a managed PostgreSQL database (for example, Neon) and set `DATABASE_URL` to
the provider's pooled connection string, `SECRET_KEY` to a unique random
value, `DEBUG=false`, and `CORS_ORIGINS` to the deployed frontend origin. Then
set the frontend's `VITE_API_URL` to the API deployment URL ending in `/api`
and redeploy the frontend. The default SQLite database is suitable only for
local development; serverless local storage is not persistent. Add
`OPENAI_API_KEY` only if live AI responses are required.
