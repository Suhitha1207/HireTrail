# Job Tracker

A small web app to keep track of the jobs I've applied to. I can add an application, update its status as it moves along (Applied, Interviewing, Offer, Rejected) and see simple stats like how many applications got a response.

I built it to practise building a full stack app end to end: a Python/Flask API, a SQL database and a React frontend.

**Live demo:** _coming soon_

![Screenshot of the dashboard](docs/screenshot.png)
<!-- Add a screenshot: save it as docs/screenshot.png -->

## Features

- Add, edit and delete job applications
- Change a job's status straight from the table
- Filter the list by status
- Stats: total applications, count per status and response rate

## Tech stack

| Part      | Tools                                  |
|-----------|----------------------------------------|
| Backend   | Python, Flask, Flask-SQLAlchemy        |
| Database  | SQLite                                 |
| Frontend  | React (JavaScript), Vite, plain CSS    |

## Project structure

```
job-tracker/
├── backend/
│   ├── app/
│   │   ├── __init__.py   # creates the Flask app and the database
│   │   ├── models.py     # the "jobs" table
│   │   └── jobs.py       # the API routes (/api/jobs, /api/stats)
│   ├── requirements.txt
│   └── run.py            # starts the API
└── frontend/
    ├── src/
    │   ├── main.jsx      # starts React
    │   ├── App.jsx       # main component: holds the data
    │   ├── api.js        # all fetch() calls to the API
    │   ├── StatsBar.jsx  # the numbers at the top
    │   ├── JobForm.jsx   # add / edit form
    │   ├── JobTable.jsx  # the list of jobs
    │   ├── statuses.js   # the list of allowed statuses
    │   └── style.css
    ├── index.html
    ├── package.json
    └── vite.config.js
```

## Running it on your computer

You need **Python 3.10+** and **Node.js 18+** installed.

**1. Start the backend (Flask API)**

```bash
cd backend
python -m venv .venv
# Windows:
.venv\Scripts\activate
# Mac/Linux:
source .venv/bin/activate

pip install -r requirements.txt
python run.py
```

The API now runs at http://127.0.0.1:5000. Leave this terminal open.

**2. Start the frontend (React)** in a second terminal

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

## How it works

1. The browser loads the React app from the Vite dev server (port 5173).
2. When the page opens, React calls `GET /api/jobs` and `GET /api/stats`.
3. Vite forwards anything starting with `/api` to Flask (port 5000). This is set in `vite.config.js`.
4. Flask reads from the SQLite database using SQLAlchemy and answers with JSON.
5. React stores the JSON in state (`useState`) and draws the stats and the table.
6. When I add, edit or delete a job, React sends a request to the API, then loads the jobs and stats again, so the screen always matches the database.

### API

| Method | URL               | What it does                         |
|--------|-------------------|--------------------------------------|
| GET    | `/api/jobs`       | List all jobs, newest first          |
| POST   | `/api/jobs`       | Add a job                            |
| PUT    | `/api/jobs/<id>`  | Update a job (send only the fields you want to change) |
| DELETE | `/api/jobs/<id>`  | Delete a job                         |
| GET    | `/api/stats`      | Count of jobs per status, response rate |

Example request body for adding a job:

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

The stats come from one SQL `GROUP BY` query:

```sql
SELECT status, COUNT(id) FROM jobs GROUP BY status;
```

## What's next

- [ ] Sign up and log in, with hashed passwords, so each user only sees their own jobs
- [ ] Tests for the API with pytest
- [ ] PostgreSQL for the deployed version (SQLite stays for local use)
- [ ] Dockerfile
- [ ] GitHub Actions to run the tests on every push
- [ ] Deploy (for example on Render) and add the live link above
