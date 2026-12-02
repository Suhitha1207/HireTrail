# HireTrail

Track job applications from Applied to Offer.

**Live:** https://hiretrail-6ei1.onrender.com
(free hosting, so the first load can take up to a minute while the server wakes up)

A small web app to keep track of the jobs I've applied to and where each one stands.
It's a Flask REST API with a PostgreSQL database and a React frontend.

> There's no login yet, so the live demo is shared by everyone who opens it. Please don't add real personal data.

## Features

- Add, edit and delete applications
- List view and a board view with one column per status
- Change a job's status right from the list or the board
- Search by company or role, filter by status
- Stats: count per status, response rate and a bar showing the status mix

## Tech stack

- **Backend:** Python, Flask, Flask-SQLAlchemy, gunicorn
- **Database:** PostgreSQL (Neon) in production, SQLite locally
- **Frontend:** React, Vite, plain CSS
- **Hosting:** Render

## Running locally

Needs Python 3.10+ and Node 18+.

```bash
# backend, runs on http://127.0.0.1:5000
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python run.py
```

```bash
# frontend, in a second terminal, runs on http://localhost:5173
cd frontend
npm install
npm run dev
```

Locally the app uses a SQLite file (`backend/instance/jobs.db`). Set `DATABASE_URL` to use PostgreSQL instead.

## API

| Method | URL | Description |
|--------|-----|-------------|
| GET | `/api/jobs` | List all jobs, newest first |
| POST | `/api/jobs` | Add a job |
| PUT | `/api/jobs/<id>` | Update a job (only the fields sent are changed) |
| DELETE | `/api/jobs/<id>` | Delete a job |
| GET | `/api/stats` | Count per status and response rate |

Example body for `POST /api/jobs`:

```json
{
  "company": "Zoho",
  "role": "Member Technical Staff",
  "status": "Applied",
  "applied_on": "2026-12-02",
  "link": "https://...",
  "notes": "Applied through careers page"
}
```

Company and role are required. Status must be one of Applied, Interviewing, Offer or Rejected. Invalid data gets a `400` with an `{"error": "..."}` message.

## Project structure

```
HireTrail/
├── backend/
│   ├── app/
│   │   ├── __init__.py      # app setup, database URL, serves the React build
│   │   ├── models.py        # Job table
│   │   └── jobs.py          # API routes and validation
│   ├── requirements.txt
│   └── run.py
└── frontend/
    ├── src/
    │   ├── App.jsx          # state, filtering, list/board switch
    │   ├── api.js           # fetch calls to the API
    │   ├── StatsBar.jsx
    │   ├── JobForm.jsx
    │   ├── JobTable.jsx     # list view
    │   ├── JobBoard.jsx     # board view
    │   ├── StatusSelect.jsx
    │   └── style.css
    └── vite.config.js       # proxies /api to Flask in development
```

## Deployment

The app runs as a single web service on Render. During the build, React is compiled into static files in `frontend/dist`, and Flask serves them along with the API, so there's one URL and no CORS setup.

| Setting | Value |
|---------|-------|
| Build command | `pip install -r backend/requirements.txt && npm ci --prefix frontend && npm run build --prefix frontend` |
| Start command | `gunicorn --chdir backend run:app` |
| Environment | `DATABASE_URL` (Neon connection string) |

Every push to `main` deploys automatically.

## What's next

- [ ] Sign up and login, so each user only sees their own applications
- [ ] API tests with pytest
- [ ] **Insights:** record where each application came from (referral, LinkedIn, Naukri, campus drive, ...) and which resume version was sent, then show the response rate and average days to a reply for each, and flag applications with no reply after 21 days
- [ ] **Interview rounds and question bank:** log each round (online assessment, technical, HR) with the questions asked, tagged by topic (DSA, DBMS, OS, ...), and search them across all companies
- [ ] Dockerfile
- [ ] GitHub Actions to run the tests on every push
