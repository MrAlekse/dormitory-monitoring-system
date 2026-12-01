"""Dormitory Monitoring System v2 — Flask + SQLite API Backend.
Serves the built Vite frontend (frontend/dist) in production and provides JSON API routes.
Run: python backend/app.py
"""
import os
from datetime import date
from pathlib import Path
from flask import Flask, jsonify, request, send_from_directory
from db import Database

BASE = Path(__file__).resolve().parent
DIST_DIR = BASE.parent / "frontend" / "dist"

app = Flask(__name__, static_folder=str(DIST_DIR), static_url_path="")
app.secret_key = os.getenv("SECRET_KEY", "change-this-secret-key")
db = Database(str(BASE / "dormitory.db"))
db.setup()


@app.route("/api/health")
def api_health():
    return jsonify({"status": "ok"})


@app.route("/api/state")
def api_state():
    month = request.args.get("month") or date.today().strftime("%Y-%m")
    return jsonify({
        "summary": db.get_summary(month),
        "rooms": db.get_rooms(),
        "residents": db.get_residents(),
        "assignments": db.get_assignments(),
        "payments": db.get_payments(month),
        "visitors": db.get_visitors(),
        "maintenance": db.get_maintenance(),
        "reservations": db.get_reservations()
    })


@app.route("/", defaults={"path": ""})
@app.route("/<path:path>")
def serve_vite(path):
    if DIST_DIR.exists():
        target = DIST_DIR / path
        if path and target.exists() and target.is_file():
            return send_from_directory(DIST_DIR, path)
        return send_from_directory(DIST_DIR, "index.html")
    return jsonify({"message": "Run `npm run dev` inside frontend/ or `npm run build` to serve via Flask."})


if __name__ == "__main__":
    app.run(debug=True, port=5000)
