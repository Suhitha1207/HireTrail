"""Database tables, written as Python classes (SQLAlchemy models).

Each class is one table, and each db.Column is one column.
SQLAlchemy turns these into real SQL for us. That also means switching
from SQLite to PostgreSQL later only needs a different database URL.
"""
from datetime import date

from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()

# The only statuses a job can have. Used by the checks and the stats.
STATUSES = ["Applied", "Interviewing", "Offer", "Rejected"]


class Job(db.Model):
    __tablename__ = "jobs"

    id = db.Column(db.Integer, primary_key=True)
    company = db.Column(db.String(120), nullable=False)
    role = db.Column(db.String(120), nullable=False)
    status = db.Column(db.String(20), nullable=False, default="Applied")
    applied_on = db.Column(db.Date, nullable=False, default=date.today)
    link = db.Column(db.String(500))
    notes = db.Column(db.Text)

    def to_dict(self):
        """Turn a job into a plain dict, so Flask can send it as JSON."""
        return {
            "id": self.id,
            "company": self.company,
            "role": self.role,
            "status": self.status,
            "applied_on": self.applied_on.isoformat(),  # "2026-12-02"
            "link": self.link,
            "notes": self.notes,
        }
