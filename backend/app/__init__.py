"""Creates and configures the Flask app.

This is the "application factory" pattern: instead of making one global app,
we build it inside a function. Later, tests can call create_app() to get a
fresh app with its own temporary database.
"""
import os

from flask import Flask, jsonify

from .models import db

# The built React app ("npm run build" puts it in frontend/dist).
FRONTEND_DIST = os.path.join(os.path.dirname(__file__), "..", "..", "frontend", "dist")


def get_database_url():
    """Use DATABASE_URL if it is set (PostgreSQL in production), else SQLite."""
    url = os.environ.get("DATABASE_URL", "sqlite:///jobs.db")
    # Some hosts give "postgres://...", but SQLAlchemy only accepts "postgresql://".
    if url.startswith("postgres://"):
        url = url.replace("postgres://", "postgresql://", 1)
    return url


def create_app():
    # static_folder: Flask also serves the React files (index.html, JS, CSS).
    # static_url_path="" serves them from the root, e.g. /assets/index.js.
    app = Flask(__name__, static_folder=FRONTEND_DIST, static_url_path="")

    # Locally the database is jobs.db inside the "instance" folder.
    app.config["SQLALCHEMY_DATABASE_URI"] = get_database_url()
    # Check a connection still works before using it. Hosted databases
    # close idle connections, and this avoids an error on the next request.
    app.config["SQLALCHEMY_ENGINE_OPTIONS"] = {"pool_pre_ping": True}

    db.init_app(app)

    # Register the API routes (the URLs the app answers).
    from .jobs import jobs_bp
    app.register_blueprint(jobs_bp)

    # The home page is the React app.
    @app.get("/")
    def index():
        return app.send_static_file("index.html")

    # If a job id doesn't exist, answer with JSON instead of an HTML page.
    @app.errorhandler(404)
    def not_found(error):
        return jsonify({"error": "Not found"}), 404

    # Create the tables if they don't exist yet.
    with app.app_context():
        db.create_all()

    return app
