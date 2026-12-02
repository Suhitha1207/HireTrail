"""The API routes. Each one answers with JSON, which the React app reads.

A "route" connects a URL + HTTP method to a Python function:

    GET    /api/jobs          list all jobs
    POST   /api/jobs          add a job
    PUT    /api/jobs/<id>     update a job
    DELETE /api/jobs/<id>     delete a job
    GET    /api/stats         counts per status
"""
from datetime import date

from flask import Blueprint, jsonify, request
from sqlalchemy import func

from .models import STATUSES, Job, db

jobs_bp = Blueprint("jobs", __name__, url_prefix="/api")


def validate_job_data(data):
    """Check the fields sent by the frontend. Returns (clean_data, error)."""
    company = (data.get("company") or "").strip()
    role = (data.get("role") or "").strip()
    status = data.get("status") or "Applied"
    applied_on_text = data.get("applied_on") or ""

    if not company or not role:
        return None, "Company and role are required."
    if status not in STATUSES:
        return None, "Please pick a valid status."

    if applied_on_text:
        try:
            applied_on = date.fromisoformat(applied_on_text)  # "2026-12-02"
        except ValueError:
            return None, "Date must look like YYYY-MM-DD."
    else:
        applied_on = date.today()

    clean = {
        "company": company,
        "role": role,
        "status": status,
        "applied_on": applied_on,
        "link": (data.get("link") or "").strip() or None,
        "notes": (data.get("notes") or "").strip() or None,
    }
    return clean, None


@jobs_bp.get("/jobs")
def list_jobs():
    jobs = Job.query.order_by(Job.applied_on.desc(), Job.id.desc()).all()
    return jsonify([job.to_dict() for job in jobs])


@jobs_bp.post("/jobs")
def add_job():
    data = request.get_json(silent=True) or {}  # the JSON body sent by React
    clean, error = validate_job_data(data)
    if error:
        return jsonify({"error": error}), 400  # 400 = "Bad Request"
    job = Job(**clean)  # ** fills in company=..., role=..., etc.
    db.session.add(job)
    db.session.commit()
    return jsonify(job.to_dict()), 201  # 201 = "Created"


@jobs_bp.put("/jobs/<int:job_id>")
def update_job(job_id):
    job = db.get_or_404(Job, job_id)  # 404 if there's no job with this id
    # Start from the job's current values, then apply whatever was sent.
    # This way the frontend can send just {"status": "Offer"}.
    data = job.to_dict()
    data.update(request.get_json(silent=True) or {})
    clean, error = validate_job_data(data)
    if error:
        return jsonify({"error": error}), 400
    for field, value in clean.items():
        setattr(job, field, value)  # same as job.company = ..., etc.
    db.session.commit()
    return jsonify(job.to_dict())


@jobs_bp.delete("/jobs/<int:job_id>")
def delete_job(job_id):
    job = db.get_or_404(Job, job_id)
    db.session.delete(job)
    db.session.commit()
    return "", 204  # 204 = "No Content": it worked, nothing to send back


@jobs_bp.get("/stats")
def stats():
    """Count jobs per status.

    The query below becomes this SQL:
        SELECT status, COUNT(id) FROM jobs GROUP BY status;
    """
    rows = db.session.query(Job.status, func.count(Job.id)).group_by(Job.status).all()

    by_status = {status: 0 for status in STATUSES}
    for status, count in rows:
        by_status[status] = count

    total = sum(by_status.values())
    # "Response rate" = jobs that moved past "Applied", as a percentage.
    responded = total - by_status["Applied"]
    response_rate = round(responded * 100 / total) if total else 0

    return jsonify({"total": total, "by_status": by_status,
                    "response_rate": response_rate})
