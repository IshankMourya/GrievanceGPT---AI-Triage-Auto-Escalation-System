# GrievanceGPT 🇮🇳
> **AI-Powered Voice-First Citizen Grievance Redressal & Auto-Escalation Platform**  
> *Modernizing India's CPGRAMS initiative for 500M+ citizens.*

---

## 🌟 Overview

**GrievanceGPT** is a production-ready, accessible, multi-lingual grievance filing and resolution tracking system. It enables citizens—especially in rural and semi-urban areas—to file complaints using voice or text in their native language, automatically maps complaints to government departments using AI, generates formal legal-grade CPGRAMS drafts, and proactively escalates delayed grievances with auto-drafted appellate petitions.

### Key Capabilities
- 🎙️ **Voice-First Input**: Speak in 22 Indian languages with automatic transcription & translation to English for department processing.
- 🤖 **AI Department Routing**: 50+ mapped Ministries & Departments with real-time confidence scores and manual override options.
- 📜 **Formal Draft Generation**: Converts informal voice complaints into formatted government petitions (`To, The Nodal Officer...`).
- ⏱️ **Auto-Escalation Engine**: Auto-triggers after 14 days without resolution; generates formal appellate letters for senior officials.
- 📱 **Low-Bandwidth PWA**: Works seamlessly on 2G/3G networks with offline draft caching via Service Worker & IndexedDB.
- 🔒 **Government Security Compliant**: Masked Aadhaar (`XXXX-XXXX-1234`), bcrypt hashing, rate limiting, and full audit trail.

---

## 🚀 Quick Start (Local Development)

### Prerequisites
- Python 3.11+
- Node.js 18+ / npm
- Docker & Docker Compose (Optional for full stack containerized setup)

### Environment Setup
1. Copy environment template:
   ```bash
   cp .env.example .env
   ```

2. **Backend Setup**:
   ```bash
   cd backend
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   pip install -r requirements.txt
   ```

3. **Database & Seeding**:
   ```bash
   python scripts/seed_db.py
   ```

4. **Start Backend Server**:
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```
   *Swagger Docs available at:* `http://localhost:8000/docs`

5. **Frontend Setup**:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   *Web App available at:* `http://localhost:3000`

---

## 🐋 Docker Compose Setup

Run the entire application (Frontend, FastAPI Backend, PostgreSQL, Redis, Celery) with a single command:

```bash
docker-compose -f infrastructure/docker-compose.yml up --build -d
```

Access services:
- **Frontend App**: `http://localhost:3000`
- **API Documentation**: `http://localhost:8000/docs`
- **Admin Portal Demo**: `http://localhost:3000/admin` (Credentials: `admin@grievancegpt.gov.in` / `Admin@123`)

---

## 🧪 Running Tests

### Backend Tests (pytest)
```bash
cd backend
pytest tests/ -v
```

### Frontend Tests (Vitest)
```bash
cd frontend
npm test
```

---

## 🏗️ Architecture Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS, Lucide Icons, Framer Motion, i18next, Workbox PWA.
- **Backend**: FastAPI, Async SQLAlchemy, AsyncPG, Pydantic v2, PyJWT, Celery, Redis.
- **AI/ML Layer**: OpenAI GPT-4o / GPT-3.5-turbo (with pluggable mock fallbacks), Bhashini & Whisper adapters.
- **Infrastructure**: Docker, Docker Compose, Kubernetes manifests (`infrastructure/k8s`), Nginx.

---

## 📜 License
MIT License - Developed for CPGRAMS Modernization Hackathon Initiative.
