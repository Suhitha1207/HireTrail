from datetime import date

from flask import Blueprint, jsonify, request
from sqlalchemy import func

from .models import STATUSES, Job, db

jobs_bp = Blueprint("jobs", __name__, url_prefix="/api")


def validate_job_data(data):
    """Returns (clean_data, None) if the data is valid, else (None, error message)."""
    company = (data.get("company") or "").strip()
    role = (data.get("role") or "").strip()
    status = data.get("status") or "Applied"
    applied_on_text = data.get("applied_on") or ""
    link = (data.get("link") or "").strip()
    notes = (data.get("notes") or "").strip()

    if not company or not role:
        return None, "Company and role are required."
    # same limits as the columns in models.py
    if len(company) > 120 or len(role) > 120:
        return None, "Company and role must be 120 characters or less."
    if status not in STATUSES:
        return None, "Please pick a valid status."
    if link and not link.startswith(("http://", "https://")):
        return None, "Link must start with http:// or https://"
    if len(link) > 500:
        return None, "Link is too long."

    if applied_on_text:
        try:
            applied_on = date.fromisoformat(applied_on_text)
        except ValueError:
            return None, "Date must look like YYYY-MM-DD."
    else:
        applied_on = date.today()

    clean = {
        "company": company,
        "role": role,
        "status": status,
        "applied_on": applied_on,
        "link": link or None,
        "notes": notes or None,
    }
    return clean, None


@jobs_bp.get("/jobs")
def list_jobs():
    jobs = Job.query.order_by(Job.applied_on.desc(), Job.id.desc()).all()
    return jsonify([job.to_dict() for job in jobs])


@jobs_bp.post("/jobs")
def add_job():
    data = request.get_json(silent=True) or {}
    clean, error = validate_job_data(data)
    if error:
        return jsonify({"error": error}), 400
    job = Job(**clean)
    db.session.add(job)
    db.session.commit()
    return jsonify(job.to_dict()), 201


@jobs_bp.put("/jobs/<int:job_id>")
def update_job(job_id):
    job = db.get_or_404(Job, job_id)
    # start from the current values so the frontend can send only what changed
    data = job.to_dict()
    data.update(request.get_json(silent=True) or {})
    clean, error = validate_job_data(data)
    if error:
        return jsonify({"error": error}), 400
    for field, value in clean.items():
        setattr(job, field, value)
    db.session.commit()
    return jsonify(job.to_dict())


@jobs_bp.delete("/jobs/<int:job_id>")
def delete_job(job_id):
    job = db.get_or_404(Job, job_id)
    db.session.delete(job)
    db.session.commit()
    return "", 204


@jobs_bp.get("/stats")
def stats():
    # SELECT status, COUNT(id) FROM jobs GROUP BY status
    rows = db.session.query(Job.status, func.count(Job.id)).group_by(Job.status).all()

    by_status = {status: 0 for status in STATUSES}
    for status, count in rows:
        by_status[status] = count

    total = sum(by_status.values())
    # response rate = share of jobs that got past "Applied"
    responded = total - by_status["Applied"]
    response_rate = round(responded * 100 / total) if total else 0

    return jsonify({"total": total, "by_status": by_status,
                    "response_rate": response_rate})
