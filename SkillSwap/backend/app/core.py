import logging
import os
import sqlite3
import uuid
from datetime import datetime, timedelta, timezone
from functools import wraps
from pathlib import Path

import bcrypt
import jwt
from flask import current_app, g, jsonify, request

log = logging.getLogger("skillswap")


class ApiError(Exception):
    def __init__(self, status, message, field_errors=None):
        self.status = status
        self.message = message
        self.field_errors = field_errors or {}


def new_id():
    return uuid.uuid4().hex


def now_iso():
    return datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z")


def get_db():
    if "db" not in g:
        g.db = sqlite3.connect(current_app.config["DATABASE"])
        g.db.row_factory = sqlite3.Row
        g.db.execute("PRAGMA foreign_keys = ON")
        g.db.execute("PRAGMA busy_timeout = 5000")
    return g.db


def close_db(_error=None):
    connection = g.pop("db", None)
    if connection is not None:
        connection.close()


def json_body():
    body = request.get_json(silent=True)
    if not isinstance(body, dict):
        raise ApiError(400, "Malformed or missing JSON request body.")
    return body


def text(body, key, default=""):
    value = body.get(key, default)
    return value.strip() if isinstance(value, str) else default


def validate_fields(body, required=None, limits=None, email_fields=()):
    import re

    required = required or {}
    limits = limits or {}
    errors = {}
    for key, message in required.items():
        if not text(body, key):
            errors[key] = message
    for key, (minimum, maximum, message) in limits.items():
        value = body.get(key)
        if value is not None and isinstance(value, str):
            length = len(value.strip())
            if length < minimum or length > maximum:
                errors[key] = message
    for key in email_fields:
        value = text(body, key)
        if value and not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", value):
            errors[key] = "Please provide a valid email address."
    if errors:
        raise ApiError(400, "Validation failed", errors)


def hash_password(raw):
    return bcrypt.hashpw(raw.encode("utf-8")[:72], bcrypt.gensalt()).decode("utf-8")


def check_password(raw, hashed):
    try:
        return bcrypt.checkpw(raw.encode("utf-8")[:72], hashed.encode("utf-8"))
    except (ValueError, TypeError):
        return False


def create_token(student):
    now = datetime.now(timezone.utc)
    return jwt.encode(
        {
            "sub": student["id"],
            "iat": now,
            "exp": now + timedelta(milliseconds=current_app.config["JWT_EXPIRATION_MS"]),
        },
        current_app.config["JWT_SECRET"],
        algorithm="HS256",
    )


def public_student(row):
    result = dict(row)
    result.pop("password_hash", None)
    result["isActive"] = bool(result.pop("is_active", 1))
    result["studentId"] = result.pop("student_id")
    result["fullName"] = result.pop("full_name")
    result["yearOfStudy"] = result.pop("year_of_study")
    result["profilePictureUrl"] = result.pop("profile_picture_url")
    result["createdAt"] = result.pop("created_at")
    result["updatedAt"] = result.pop("updated_at")
    return result


def authenticated(view):
    @wraps(view)
    def wrapped(*args, **kwargs):
        authorization = request.headers.get("Authorization", "")
        scheme, _, token = authorization.partition(" ")
        if scheme.lower() != "bearer" or not token:
            raise ApiError(401, "Authentication required. Please provide a valid JWT token.")
        try:
            payload = jwt.decode(token, current_app.config["JWT_SECRET"], algorithms=["HS256"])
        except jwt.PyJWTError:
            raise ApiError(401, "Authentication required. Please provide a valid JWT token.")

        row = get_db().execute(
            "SELECT * FROM students WHERE id = ?", (payload.get("sub"),)
        ).fetchone()
        if row is None or not row["is_active"]:
            raise ApiError(401, "Your account is unavailable. Please sign in again.")
        g.current_student = dict(row)
        return view(*args, **kwargs)

    return wrapped


def admin_required(view):
    @wraps(view)
    @authenticated
    def wrapped(*args, **kwargs):
        if g.current_student["role"] != "admin":
            raise ApiError(403, "Administrator access is required.")
        return view(*args, **kwargs)

    return wrapped


SCHEMA = """
CREATE TABLE IF NOT EXISTS students (
    id TEXT PRIMARY KEY,
    student_id TEXT NOT NULL UNIQUE,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE COLLATE NOCASE,
    department TEXT NOT NULL,
    year_of_study TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    bio TEXT NOT NULL DEFAULT '',
    profile_picture_url TEXT NOT NULL DEFAULT '',
    role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'admin')),
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS skills (
    id TEXT PRIMARY KEY,
    student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    skill_name TEXT NOT NULL,
    skill_category TEXT NOT NULL,
    skill_level TEXT NOT NULL CHECK (skill_level IN ('BEGINNER', 'INTERMEDIATE', 'ADVANCED')),
    description TEXT NOT NULL,
    skill_type TEXT NOT NULL CHECK (skill_type IN ('TEACH', 'LEARN')),
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS exchange_requests (
    id TEXT PRIMARY KEY,
    sender_student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    receiver_student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    skill_offered TEXT NOT NULL,
    skill_requested TEXT NOT NULL,
    message TEXT NOT NULL DEFAULT '',
    request_date TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    request_status TEXT NOT NULL CHECK (request_status IN ('PENDING', 'ACCEPTED', 'REJECTED', 'CANCELLED'))
);
CREATE TABLE IF NOT EXISTS learning_sessions (
    id TEXT PRIMARY KEY,
    student_a_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    student_b_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    skill_name TEXT NOT NULL,
    session_date TEXT NOT NULL,
    session_time TEXT NOT NULL,
    description TEXT NOT NULL,
    session_status TEXT NOT NULL CHECK (session_status IN ('SCHEDULED', 'COMPLETED', 'CANCELLED')),
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS feedback (
    id TEXT PRIMARY KEY,
    session_id TEXT NOT NULL REFERENCES learning_sessions(id) ON DELETE CASCADE,
    reviewer_student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    receiver_student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comments TEXT NOT NULL,
    feedback_date TEXT NOT NULL,
    UNIQUE (session_id, reviewer_student_id)
);
CREATE TABLE IF NOT EXISTS chat_messages (
    id TEXT PRIMARY KEY,
    sender_student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    receiver_student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    message TEXT NOT NULL,
    sent_at TEXT NOT NULL,
    read_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_skills_student ON skills(student_id, created_at);
CREATE INDEX IF NOT EXISTS idx_requests_sender ON exchange_requests(sender_student_id, request_date);
CREATE INDEX IF NOT EXISTS idx_requests_receiver ON exchange_requests(receiver_student_id, request_date);
CREATE INDEX IF NOT EXISTS idx_sessions_students ON learning_sessions(student_a_id, student_b_id, session_date);
CREATE INDEX IF NOT EXISTS idx_chat_pair ON chat_messages(sender_student_id, receiver_student_id, sent_at);
"""


def init_db(app):
    database = Path(app.config["DATABASE"])
    database.parent.mkdir(parents=True, exist_ok=True)
    connection = sqlite3.connect(database)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")
    connection.executescript(SCHEMA)
    seed_demo_data(connection, app.config)
    connection.commit()
    connection.close()


def seed_demo_data(connection, config):
    now = now_iso()
    admin_email = config["ADMIN_EMAIL"].strip().lower()
    admin_password = config["ADMIN_PASSWORD"]
    admin = connection.execute(
        "SELECT id FROM students WHERE email = ?", (admin_email,)
    ).fetchone()
    if admin is None:
        connection.execute(
            """INSERT INTO students
            (id, student_id, full_name, email, department, year_of_study, password_hash,
             role, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, 'admin', ?, ?)""",
            (
                "admin-" + uuid.uuid4().hex,
                "ADMIN001",
                "SkillSwap Administrator",
                admin_email,
                "Administration",
                "Staff",
                hash_password(admin_password),
                now,
                now,
            ),
        )
    else:
        connection.execute("UPDATE students SET role = 'admin' WHERE email = ?", (admin_email,))

    if connection.execute(
        "SELECT 1 FROM students WHERE email = 'demo.aarav@skillswap.local'"
    ).fetchone():
        return

    demo_password = hash_password("secret1")
    definitions = [
        ("STU1001", "Aarav Sharma", "demo.aarav@skillswap.local", "Computer Science", "3rd Year",
         "Full-stack developer who enjoys teaching React and Python."),
        ("STU1002", "Maya Patel", "demo.maya@skillswap.local", "Computer Science", "2nd Year",
         "Interested in UI design, photography, and public speaking."),
        ("STU1003", "Rohan Mehta", "demo.rohan@skillswap.local", "Information Technology", "4th Year",
         "Cybersecurity student and amateur guitar player."),
        ("STU1004", "Isha Verma", "demo.isha@skillswap.local", "Electronics & Communication", "2nd Year",
         "Learning to code while sharing graphic design skills."),
        ("STU1005", "Kabir Singh", "demo.kabir@skillswap.local", "Mechanical Engineering", "3rd Year",
         "CAD enthusiast interested in Python, 3D printing, and robotics."),
        ("STU1006", "Nina Das", "demo.nina@skillswap.local", "Business Administration", "1st Year",
         "Marketing student who loves French, writing, and data basics."),
    ]
    ids = {}
    for index, (student_number, name, email, department, year, bio) in enumerate(definitions, 1):
        student_id = f"demo-student-{index:02d}"
        ids[student_number] = student_id
        connection.execute(
            """INSERT INTO students
            (id, student_id, full_name, email, department, year_of_study, password_hash,
             bio, role, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'student', ?, ?)""",
            (student_id, student_number, name, email, department, year, demo_password, bio, now, now),
        )

    skills = [
        ("STU1001", "Python", "Programming", "ADVANCED", "TEACH", "Practical Python lessons covering functions, APIs, and small projects."),
        ("STU1001", "React", "Web Development", "INTERMEDIATE", "TEACH", "Build responsive interfaces with React components and hooks."),
        ("STU1002", "UI/UX Design", "UI/UX & Design", "ADVANCED", "TEACH", "Learn wireframing, prototyping, and user-friendly interface design."),
        ("STU1002", "Photography", "Graphic & Media", "INTERMEDIATE", "TEACH", "Portrait composition, lighting, and basic photo editing."),
        ("STU1003", "Cybersecurity", "Technology", "ADVANCED", "TEACH", "Explore security fundamentals, threat models, and safe practices."),
        ("STU1003", "Guitar", "Music", "BEGINNER", "LEARN", "Looking for help learning basic chords and popular songs."),
        ("STU1004", "Graphic Design", "Graphic & Media", "ADVANCED", "TEACH", "Logo basics, typography, and social media graphics."),
        ("STU1004", "JavaScript", "Programming", "BEGINNER", "LEARN", "Want to understand JavaScript syntax and DOM basics."),
        ("STU1005", "CAD", "Engineering", "ADVANCED", "TEACH", "3D modeling, assemblies, and technical drawings."),
        ("STU1005", "Data Analysis", "Data & Analytics", "BEGINNER", "LEARN", "Interested in learning spreadsheets and Python data analysis."),
        ("STU1006", "Public Speaking", "Communication", "INTERMEDIATE", "TEACH", "Improve presentations, confidence, and audience engagement."),
        ("STU1006", "French", "Languages", "ADVANCED", "TEACH", "Conversational French for beginners and intermediate learners."),
    ]
    for index, (owner, name, category, level, kind, description) in enumerate(skills, 1):
        connection.execute(
            """INSERT INTO skills
            (id, student_id, skill_name, skill_category, skill_level, description, skill_type, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (f"demo-skill-{index:02d}", ids[owner], name, category, level, description, kind, now, now),
        )

    requests = [
        ("STU1001", "STU1002", "React", "UI/UX Design", "ACCEPTED", "I would like to exchange React lessons for design help."),
        ("STU1003", "STU1001", "Cybersecurity", "Python", "PENDING", "Could you help me build a secure Python mini-project?"),
        ("STU1004", "STU1005", "Graphic Design", "CAD", "ACCEPTED", "Happy to trade design guidance for CAD basics."),
        ("STU1006", "STU1002", "Public Speaking", "Photography", "PENDING", "Looking for feedback on presentation and portrait skills."),
        ("STU1005", "STU1006", "Data Analysis", "French", "REJECTED", "Would enjoy practicing French while learning data analysis."),
    ]
    for index, (sender, receiver, offered, wanted, status, message) in enumerate(requests, 1):
        connection.execute(
            """INSERT INTO exchange_requests
            (id, sender_student_id, receiver_student_id, skill_offered, skill_requested,
             message, request_date, updated_at, request_status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (f"demo-request-{index:02d}", ids[sender], ids[receiver], offered, wanted, message, now, now, status),
        )

    session_date = (datetime.now(timezone.utc).date() + timedelta(days=2)).isoformat()
    connection.execute(
        """INSERT INTO learning_sessions
        (id, student_a_id, student_b_id, skill_name, session_date, session_time,
         description, session_status, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, 'SCHEDULED', ?, ?)""",
        ("demo-session-01", ids["STU1001"], ids["STU1002"], "React", session_date, "16:00",
         "Build a reusable React component and review project structure.", now, now),
    )
