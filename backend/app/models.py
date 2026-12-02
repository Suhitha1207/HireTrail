from datetime import date

from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()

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
        return {
            "id": self.id,
            "company": self.company,
            "role": self.role,
            "status": self.status,
            "applied_on": self.applied_on.isoformat(),
            "link": self.link,
            "notes": self.notes,
        }
