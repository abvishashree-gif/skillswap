import logging
import os
from pathlib import Path

from flask import Flask, jsonify, request, send_file
from flask_cors import CORS
from werkzeug.exceptions import HTTPException

from .core import ApiError, close_db, init_db, now_iso

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(name)s: %(message)s")


def load_local_env():
    env_file = Path(__file__).resolve().parent.parent / ".env"
    if not env_file.is_file():
        return
    for line in env_file.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if line and not line.startswith("#") and "=" in line:
            key, value = line.split("=", 1)
            os.environ.setdefault(key.strip(), value.strip())


load_local_env()


def create_app(test_config=None):
    app = Flask(__name__)
    backend_dir = Path(__file__).resolve().parent.parent
    configured_database = Path(os.getenv("DATABASE_PATH", "skillswap.sqlite3"))
    if not configured_database.is_absolute():
        configured_database = backend_dir / configured_database
    app.config.from_mapping(
        DATABASE=str(configured_database),
        JWT_SECRET=os.getenv("JWT_SECRET", "skillswap-dev-secret-change-me-please-32b"),
        JWT_EXPIRATION_MS=int(os.getenv("JWT_EXPIRATION_MS", "86400000")),
        ADMIN_EMAIL=os.getenv("ADMIN_EMAIL", "admin@skillswap.local"),
        ADMIN_PASSWORD=os.getenv("ADMIN_PASSWORD", "Admin123!"),
    )
    if test_config:
        app.config.update(test_config)

    origins = os.getenv(
        "CORS_ALLOWED_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173,http://localhost:8080,http://127.0.0.1:8080",
    ).split(",")
    CORS(app, origins=[origin.strip() for origin in origins if origin.strip()])
    app.teardown_appcontext(close_db)
    init_db(app)

    from .api import api
    app.register_blueprint(api)

    @app.errorhandler(ApiError)
    def handle_api_error(error):
        reasons = {
            400: "Bad Request", 401: "Unauthorized", 403: "Forbidden",
            404: "Not Found", 409: "Conflict", 500: "Internal Server Error",
        }
        response = {
            "timestamp": now_iso(),
            "status": error.status,
            "error": reasons.get(error.status, "Error"),
            "message": error.message,
        }
        if error.field_errors:
            response["fieldErrors"] = error.field_errors
        return jsonify(response), error.status

    @app.errorhandler(404)
    def handle_not_found(_error):
        if request.path.startswith("/api/"):
            return jsonify({
                "timestamp": now_iso(),
                "status": 404,
                "error": "Not Found",
                "message": "Requested record was not found.",
            }), 404
        return "Not Found", 404

    @app.errorhandler(HTTPException)
    def handle_http_error(error):
        if request.path.startswith("/api/"):
            return jsonify({
                "timestamp": now_iso(),
                "status": error.code,
                "error": error.name,
                "message": error.description,
            }), error.code
        return error

    @app.errorhandler(Exception)
    def handle_unexpected_error(error):
        logging.getLogger("skillswap").exception("Unhandled server error", exc_info=error)
        return jsonify({
            "timestamp": now_iso(),
            "status": 500,
            "error": "Internal Server Error",
            "message": "An unexpected server error occurred.",
        }), 500

    @app.get("/api/health")
    def health():
        return jsonify({"status": "ok", "database": "sqlite"})

    @app.get("/", defaults={"path": ""})
    @app.get("/<path:path>")
    def serve_frontend(path):
        if path.startswith("api/"):
            return handle_not_found(None)
        dist = backend_dir.parent / "dist"
        requested_file = (dist / path).resolve()
        if path and dist in requested_file.parents and requested_file.is_file():
            return send_file(requested_file)
        index = dist / "index.html"
        if index.is_file():
            return app.response_class(index.read_bytes(), mimetype="text/html")
        return jsonify({"message": "Frontend build not found. Run npm run build."}), 404

    return app


app = create_app()
