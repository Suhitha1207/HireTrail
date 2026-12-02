"""Creates and configures the Flask app.

This is the "application factory" pattern: instead of making one global app,
we build it inside a function. Later, tests can call create_app() to get a
fresh app with its own temporary database.
"""
from flask import Flask, jsonify

from .models import db


def create_app():
    app = Flask(__name__)

    # The database is a single file, jobs.db, inside the "instance" folder.
    app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///jobs.db"

    db.init_app(app)

    # Register the API routes (the URLs the app answers).
    from .jobs import jobs_bp
    app.register_blueprint(jobs_bp)

    # If a job id doesn't exist, answer with JSON instead of an HTML page.
    @app.errorhandler(404)
    def not_found(error):
        return jsonify({"error": "Not found"}), 404

    # Create the tables if they don't exist yet.
    with app.app_context():
        db.create_all()

    return app
