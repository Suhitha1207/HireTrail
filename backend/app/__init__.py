import os

from flask import Flask, jsonify

from .models import db

FRONTEND_DIST = os.path.join(os.path.dirname(__file__), "..", "..", "frontend", "dist")


def get_database_url():
    url = os.environ.get("DATABASE_URL", "sqlite:///jobs.db")
    # SQLAlchemy needs "postgresql://", some hosts still give "postgres://"
    if url.startswith("postgres://"):
        url = url.replace("postgres://", "postgresql://", 1)
    return url


def create_app():
    # Flask also serves the built React app from frontend/dist
    app = Flask(__name__, static_folder=FRONTEND_DIST, static_url_path="")

    app.config["SQLALCHEMY_DATABASE_URI"] = get_database_url()
    # hosted databases drop idle connections, so check before reusing one
    app.config["SQLALCHEMY_ENGINE_OPTIONS"] = {"pool_pre_ping": True}

    db.init_app(app)

    from .jobs import jobs_bp
    app.register_blueprint(jobs_bp)

    @app.get("/")
    def index():
        return app.send_static_file("index.html")

    @app.errorhandler(404)
    def not_found(error):
        return jsonify({"error": "Not found"}), 404

    with app.app_context():
        db.create_all()

    return app
