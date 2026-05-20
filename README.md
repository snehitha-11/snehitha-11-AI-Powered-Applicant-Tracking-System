# AI-Powered Resume Intelligence & Job Matching Platform

A full-stack platform for AI-powered resume analysis, skill extraction, and intelligent job matching.

## Architecture

- **Frontend**: React (Vite) - Port 5173
- **Backend**: Node.js/Express - Port 5000
- **Python Service**: Flask + spaCy NLP - Port 8000
- **Database**: PostgreSQL - Port 5432

## Prerequisites

- Node.js 18+
- Python 3.8+
- PostgreSQL

## Setup Instructions

### 1. Database Setup

```bash
# Create the PostgreSQL database
psql -U postgres -c "CREATE DATABASE resume_platform;"
```

### 2. Backend Setup

```bash
cd backend
npm install
# Edit .env file if needed (database credentials)
npm run dev
```

The backend will:
- Connect to PostgreSQL and create all tables automatically
- Seed a default admin user: `admin@resumeai.com` / `admin123`
- Seed 50+ common skills
- Start on http://localhost:5000
- Swagger API docs: http://localhost:5000/api-docs

### 3. Python Service Setup

```bash
cd python-service
pip install -r requirements.txt
python -m spacy download en_core_web_sm   # Optional, for better NLP
python main.py
```

The Python service starts on http://localhost:8000

### 4. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The frontend starts on http://localhost:5173

## Default Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@resumeai.com | admin123 |

Register new accounts as **Candidate** or **Recruiter** via the sign-up page.

## Features

- **JWT Authentication** with role-based access (Admin, Recruiter, Candidate)
- **Resume Upload & AI Parsing** - Upload PDF, extract skills/experience/education
- **Job Management** - Full CRUD for recruiters with skill tagging
- **AI Job Matching** - Match score (0-100), missing skills, recommendations
- **Candidate Dashboard** - Applied jobs, match scores, improvement suggestions
- **Recruiter Dashboard** - Ranked applicants, skill gap analysis
- **Admin Dashboard** - User management, platform statistics
