from datetime import date, time
import sqlite3

import jwt
from flask import Blueprint, g, jsonify, request

from .core import (
    ApiError,
    admin_required,
    authenticated,
    check_password,
    create_token,
    get_db,
    hash_password,
    json_body,
    new_id,
    now_iso,
    public_student,
    text,
    validate_fields,
)

api = Blueprint("api", __name__, url_prefix="/api")
LEVELS = {"BEGINNER", "INTERMEDIATE", "ADVANCED"}
SKILL_TYPES = {"TEACH", "LEARN"}
REQUEST_STATES = {"PENDING", "ACCEPTED", "REJECTED", "CANCELLED"}


def db():
    return get_db()


def required_student(student_id, message="Student not found."):
    row = db().execute("SELECT * FROM students WHERE id = ?", (student_id,)).fetchone()
    if row is None:
        raise ApiError(404, message)
    return row


def encode_skill(row, owner=None):
    item = {
        "id": row["id"],
        "studentId": row["student_id"],
        "skillName": row["skill_name"],
        "skillCategory": row["skill_category"],
        "skillLevel": row["skill_level"],
        "description": row["description"],
        "skillType": row["skill_type"],
        "createdAt": row["created_at"],
    }
    if owner is not None:
        item["student"] = {
            "id": owner["id"],
            "studentId": owner["student_id"],
            "fullName": owner["full_name"],
            "department": owner["department"],
            "yearOfStudy": owner["year_of_study"],
            "bio": owner["bio"],
            "profilePictureUrl": owner["profile_picture_url"],
        }
    return item


def _level(value):
    normalized = (value or "").strip().upper()
    if normalized not in LEVELS:
        raise ApiError(400, "Invalid skill level. Must be BEGINNER, INTERMEDIATE, or ADVANCED.")
    return normalized


def _skill_type(value):
    normalized = (value or "").strip().upper()
    if normalized not in SKILL_TYPES:
        raise ApiError(400, "Invalid skill type. Must be TEACH or LEARN.")
    return normalized


def _skill_payload(body):
    validate_fields(
        body,
        required={
            "skillName": "Skill name is required.",
            "skillCategory": "Skill category is required.",
            "skillLevel": "Skill level is required.",
            "description": "Skill description is required.",
            "skillType": "Skill type is required.",
        },
        limits={
            "skillName": (1, 100, "Skill name cannot exceed 100 characters."),
            "skillCategory": (1, 80, "Skill category cannot exceed 80 characters."),
            "description": (5, 500, "Description must be between 5 and 500 characters."),
        },
    )
    return (
        text(body, "skillName"),
        text(body, "skillCategory"),
        _level(text(body, "skillLevel")),
        text(body, "description"),
        _skill_type(text(body, "skillType")),
    )


def _profile(student_id):
    student = required_student(student_id)
    skills = db().execute(
        "SELECT * FROM skills WHERE student_id = ? ORDER BY created_at DESC", (student_id,)
    ).fetchall()
    result = public_student(student)
    result["teachSkills"] = [encode_skill(row) for row in skills if row["skill_type"] == "TEACH"]
    result["learnSkills"] = [encode_skill(row) for row in skills if row["skill_type"] == "LEARN"]
    return result


def _enrich_requests(rows):
    items = []
    for row in rows:
        sender = required_student(row["sender_student_id"])
        receiver = required_student(row["receiver_student_id"])
        items.append({
            "id": row["id"],
            "senderStudentId": row["sender_student_id"],
            "receiverStudentId": row["receiver_student_id"],
            "skillOffered": row["skill_offered"],
            "skillRequested": row["skill_requested"],
            "message": row["message"],
            "requestDate": row["request_date"],
            "requestStatus": row["request_status"],
            "senderName": sender["full_name"],
            "senderDepartment": sender["department"],
            "receiverName": receiver["full_name"],
            "receiverDepartment": receiver["department"],
        })
    return items


def _session_rows(where, params):
    rows = db().execute(
        f"""SELECT s.*, a.full_name AS student_a_name, b.full_name AS student_b_name
            FROM learning_sessions s
            JOIN students a ON a.id = s.student_a_id
            JOIN students b ON b.id = s.student_b_id
            WHERE {where} ORDER BY s.session_date, s.session_time""",
        params,
    ).fetchall()
    return [{
        "id": row["id"],
        "studentAId": row["student_a_id"],
        "studentBId": row["student_b_id"],
        "skillName": row["skill_name"],
        "sessionDate": row["session_date"],
        "sessionTime": row["session_time"],
        "description": row["description"],
        "sessionStatus": row["session_status"],
        "createdAt": row["created_at"],
        "studentAName": row["student_a_name"],
        "studentBName": row["student_b_name"],
    } for row in rows]


def _session_dto(session_id):
    return _session_rows("s.id = ?", (session_id,))[0]


def _session(session_id):
    row = db().execute("SELECT * FROM learning_sessions WHERE id = ?", (session_id,)).fetchone()
    if row is None:
        raise ApiError(404, f"Learning session not found with id: {session_id}")
    return row


def _request_row(request_id):
    row = db().execute("SELECT * FROM exchange_requests WHERE id = ?", (request_id,)).fetchone()
    if row is None:
        raise ApiError(404, f"Exchange request not found with id: {request_id}")
    return row


def _session_fields(body):
    for alias in ("partnerStudentId", "studentId"):
        if not body.get("studentBId") and body.get(alias):
            body["studentBId"] = body[alias]
    validate_fields(
        body,
        required={
            "studentBId": "Partner student ID is required.",
            "skillName": "Skill name is required.",
            "sessionDate": "Session date is required.",
            "sessionTime": "Session time is required.",
            "description": "Session description is required.",
        },
        limits={"description": (5, 500, "Description must be between 5 and 500 characters.")},
    )
    try:
        session_date = date.fromisoformat(text(body, "sessionDate")[:10]).isoformat()
        session_time = time.fromisoformat(text(body, "sessionTime")).replace(microsecond=0).isoformat()
    except ValueError:
        raise ApiError(400, "Invalid session date or time format. Use YYYY-MM-DD and HH:MM.")
    return session_date, session_time


@api.post("/auth/register")
def register():
    body = json_body()
    validate_fields(
        body,
        required={
            "fullName": "Full name is required.",
            "studentId": "Student ID is required.",
            "email": "Email is required.",
            "department": "Department is required.",
            "yearOfStudy": "Year of study is required.",
            "password": "Password is required.",
        },
        limits={
            "fullName": (2, 100, "Full name must be between 2 and 100 characters."),
            "studentId": (3, 40, "Student ID must be between 3 and 40 characters."),
            "password": (6, 100, "Password must be between 6 and 100 characters."),
        },
        email_fields=("email",),
    )
    email = text(body, "email").lower()
    student_id = text(body, "studentId").upper()
    student_uuid = new_id()
    now = now_iso()
    try:
        db().execute(
            """INSERT INTO students
            (id, student_id, full_name, email, department, year_of_study, password_hash, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (
                student_uuid,
                student_id,
                text(body, "fullName"),
                email,
                text(body, "department"),
                text(body, "yearOfStudy"),
                hash_password(text(body, "password")),
                now,
                now,
            ),
        )
        db().commit()
    except sqlite3.IntegrityError as error:
        if "UNIQUE constraint failed" in str(error):
            raise ApiError(409, "An account with this email or Student ID already exists.")
        raise
    student = public_student(required_student(student_uuid))
    return jsonify({"token": create_token(student), "tokenType": "Bearer", "student": student}), 201


@api.post("/auth/login")
def login():
    body = json_body()
    validate_fields(body, required={"email": "Email is required.", "password": "Password is required."}, email_fields=("email",))
    row = db().execute("SELECT * FROM students WHERE email = ?", (text(body, "email").lower(),)).fetchone()
    if row is None or not check_password(text(body, "password"), row["password_hash"]):
        raise ApiError(401, "Invalid email or password.")
    if not row["is_active"]:
        raise ApiError(403, "This account has been deactivated. Contact an administrator.")
    student = public_student(row)
    return jsonify({"token": create_token(student), "tokenType": "Bearer", "student": student})


@api.post("/auth/reset-password")
def reset_password():
    body = json_body()
    validate_fields(
        body,
        required={"email": "Email is required.", "password": "New password is required."},
        limits={"password": (6, 100, "Password must be between 6 and 100 characters.")},
        email_fields=("email",),
    )
    password = text(body, "password")
    if password != text(body, "confirmPassword"):
        raise ApiError(400, "Passwords do not match.", {"confirmPassword": "Passwords do not match."})
    row = db().execute("SELECT id FROM students WHERE email = ?", (text(body, "email").lower(),)).fetchone()
    if row is None:
        raise ApiError(404, "No student account was found with this email.")
    db().execute(
        "UPDATE students SET password_hash = ?, updated_at = ? WHERE id = ?",
        (hash_password(password), now_iso(), row["id"]),
    )
    db().commit()
    return jsonify({"message": "Password reset successfully. You can now log in with your new password."})


@api.get("/auth/me")
@authenticated
def auth_me():
    return jsonify(public_student(g.current_student))


@api.get("/students/me")
@authenticated
def students_me():
    return jsonify(_profile(g.current_student["id"]))


@api.put("/students/me")
@authenticated
def update_student():
    body = json_body()
    validate_fields(
        body,
        limits={
            "fullName": (2, 100, "Full name must be between 2 and 100 characters."),
            "bio": (0, 500, "Bio cannot exceed 500 characters."),
        },
        email_fields=("email",),
    )
    fields = {
        "fullName": "full_name",
        "email": "email",
        "department": "department",
        "yearOfStudy": "year_of_study",
        "bio": "bio",
        "profilePictureUrl": "profile_picture_url",
    }
    updates = {}
    for source, target in fields.items():
        if source in body:
            updates[target] = text(body, source).lower() if source == "email" else text(body, source)
    if not updates:
        raise ApiError(400, "Provide at least one profile field to update.")
    updates["updated_at"] = now_iso()
    assignments = ", ".join(f"{key} = ?" for key in updates)
    try:
        db().execute(
            f"UPDATE students SET {assignments} WHERE id = ?",
            (*updates.values(), g.current_student["id"]),
        )
        db().commit()
    except sqlite3.IntegrityError as error:
        if "UNIQUE constraint failed" in str(error):
            raise ApiError(409, "This email is already in use by another student.")
        raise
    return jsonify(public_student(required_student(g.current_student["id"])))


@api.get("/students/<student_id>")
@authenticated
def get_student(student_id):
    return jsonify(_profile(student_id))


@api.post("/skills")
@authenticated
def add_skill():
    body = json_body()
    name, category, level, description, kind = _skill_payload(body)
    skill_id = new_id()
    now = now_iso()
    db().execute(
        """INSERT INTO skills
        (id, student_id, skill_name, skill_category, skill_level, description, skill_type, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        (skill_id, g.current_student["id"], name, category, level, description, kind, now, now),
    )
    db().commit()
    return jsonify(encode_skill(db().execute("SELECT * FROM skills WHERE id = ?", (skill_id,)).fetchone())), 201


@api.get("/skills")
@authenticated
def list_skills():
    student_id = request.args.get("studentId", "").strip()
    if student_id and student_id != g.current_student["id"] and g.current_student["role"] != "admin":
        raise ApiError(403, "You can only view your own skills.")
    rows = db().execute(
        "SELECT * FROM skills WHERE (? = '' OR student_id = ?) ORDER BY created_at DESC",
        (student_id, student_id),
    ).fetchall()
    return jsonify([encode_skill(row) for row in rows])


def _search_skills(kind=None):
    keyword = request.args.get("keyword", "").strip().lower()
    category = request.args.get("category", "").strip().lower()
    level = request.args.get("level", "").strip().upper()
    selected_type = request.args.get("type", "").strip().upper()
    if level and level not in LEVELS:
        raise ApiError(400, "Invalid skill level. Must be BEGINNER, INTERMEDIATE, or ADVANCED.")
    if selected_type and selected_type not in SKILL_TYPES:
        raise ApiError(400, "Invalid type filter. Use TEACH or LEARN.")
    if selected_type and kind and selected_type != kind:
        return []
    final_type = selected_type or kind
    clauses = ["s.student_id != ?"]
    params = [g.current_student["id"]]
    if final_type:
        clauses.append("s.skill_type = ?")
        params.append(final_type)
    if level:
        clauses.append("s.skill_level = ?")
        params.append(level)
    if category:
        clauses.append("lower(s.skill_category) = ?")
        params.append(category)
    if keyword:
        clauses.append("(lower(s.skill_name) LIKE ? OR lower(s.description) LIKE ?)")
        params.extend([f"%{keyword}%", f"%{keyword}%"])
    rows = db().execute(
        f"""SELECT s.*, st.id AS owner_id, st.student_id AS owner_student_id,
            st.full_name AS owner_name, st.department AS owner_department,
            st.year_of_study AS owner_year, st.bio AS owner_bio,
            st.profile_picture_url AS owner_picture
            FROM skills s JOIN students st ON st.id = s.student_id
            WHERE {" AND ".join(clauses)} AND st.is_active = 1
            ORDER BY s.created_at DESC""",
        params,
    ).fetchall()
    items = []
    for row in rows:
        owner = {
            "id": row["owner_id"],
            "student_id": row["owner_student_id"],
            "full_name": row["owner_name"],
            "department": row["owner_department"],
            "year_of_study": row["owner_year"],
            "bio": row["owner_bio"],
            "profile_picture_url": row["owner_picture"],
        }
        items.append(encode_skill(row, owner))
    return items


@api.get("/skills/search")
@authenticated
def search_skills():
    return jsonify(_search_skills())


@api.get("/skills/teach")
@authenticated
def search_teach_skills():
    return jsonify(_search_skills("TEACH"))


@api.get("/skills/learn")
@authenticated
def search_learn_skills():
    return jsonify(_search_skills("LEARN"))


@api.get("/skills/<skill_id>")
@authenticated
def get_skill(skill_id):
    row = db().execute("SELECT * FROM skills WHERE id = ?", (skill_id,)).fetchone()
    if row is None:
        raise ApiError(404, f"Skill not found with id: {skill_id}")
    return jsonify(encode_skill(row))


@api.put("/skills/<skill_id>")
@authenticated
def update_skill(skill_id):
    row = db().execute("SELECT * FROM skills WHERE id = ?", (skill_id,)).fetchone()
    if row is None:
        raise ApiError(404, f"Skill not found with id: {skill_id}")
    if row["student_id"] != g.current_student["id"]:
        raise ApiError(403, "You can only edit your own skills.")
    name, category, level, description, kind = _skill_payload(json_body())
    db().execute(
        """UPDATE skills SET skill_name = ?, skill_category = ?, skill_level = ?, description = ?,
        skill_type = ?, updated_at = ? WHERE id = ?""",
        (name, category, level, description, kind, now_iso(), skill_id),
    )
    db().commit()
    return jsonify(encode_skill(db().execute("SELECT * FROM skills WHERE id = ?", (skill_id,)).fetchone()))


@api.delete("/skills/<skill_id>")
@authenticated
def delete_skill(skill_id):
    row = db().execute("SELECT student_id FROM skills WHERE id = ?", (skill_id,)).fetchone()
    if row is None:
        raise ApiError(404, f"Skill not found with id: {skill_id}")
    if row["student_id"] != g.current_student["id"]:
        raise ApiError(403, "You can only delete your own skills.")
    db().execute("DELETE FROM skills WHERE id = ?", (skill_id,))
    db().commit()
    return jsonify({"message": "Skill deleted successfully."})


@api.post("/requests")
@authenticated
def send_request():
    body = json_body()
    validate_fields(
        body,
        required={
            "receiverStudentId": "Receiver student ID is required.",
            "skillOffered": "Skill offered is required.",
            "skillRequested": "Skill requested is required.",
        },
        limits={"message": (0, 500, "Message cannot exceed 500 characters.")},
    )
    sender_id = g.current_student["id"]
    receiver_id = text(body, "receiverStudentId")
    if sender_id == receiver_id:
        raise ApiError(400, "You cannot send a skill exchange request to yourself.")
    receiver = db().execute(
        "SELECT id FROM students WHERE id = ? AND is_active = 1", (receiver_id,)
    ).fetchone()
    if receiver is None:
        raise ApiError(404, f"Receiver student not found with id: {receiver_id}")
    wanted = text(body, "skillRequested")
    duplicate = db().execute(
        """SELECT 1 FROM exchange_requests WHERE sender_student_id = ? AND receiver_student_id = ?
        AND lower(skill_requested) = lower(?) AND request_status IN ('PENDING', 'ACCEPTED')""",
        (sender_id, receiver_id, wanted),
    ).fetchone()
    if duplicate:
        raise ApiError(409, "An active exchange request for this skill with this student already exists.")
    now = now_iso()
    request_id = new_id()
    db().execute(
        """INSERT INTO exchange_requests
        (id, sender_student_id, receiver_student_id, skill_offered, skill_requested,
         message, request_date, updated_at, request_status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'PENDING')""",
        (request_id, sender_id, receiver_id, text(body, "skillOffered"), wanted, text(body, "message"), now, now),
    )
    db().commit()
    return jsonify(_enrich_requests([_request_row(request_id)])[0]), 201


def _get_requests(clause, params):
    rows = db().execute(
        f"SELECT * FROM exchange_requests WHERE {clause} ORDER BY request_date DESC", params
    ).fetchall()
    return _enrich_requests(rows)


@api.get("/requests/sent")
@authenticated
def sent_requests():
    return jsonify(_get_requests("sender_student_id = ?", (g.current_student["id"],)))


@api.get("/requests/received")
@authenticated
def received_requests():
    return jsonify(_get_requests("receiver_student_id = ?", (g.current_student["id"],)))


@api.get("/requests/accepted")
@authenticated
def accepted_requests():
    return jsonify(_get_requests(
        "(sender_student_id = ? OR receiver_student_id = ?) AND request_status = 'ACCEPTED'",
        (g.current_student["id"], g.current_student["id"]),
    ))


def _transition_request(request_id, owner_field, status, verb, message):
    row = _request_row(request_id)
    if row[owner_field] != g.current_student["id"]:
        raise ApiError(403, message)
    if row["request_status"] != "PENDING":
        raise ApiError(409, f"Only pending requests can be {verb}.")
    db().execute(
        "UPDATE exchange_requests SET request_status = ?, updated_at = ? WHERE id = ?",
        (status, now_iso(), request_id),
    )
    db().commit()
    return jsonify(_enrich_requests([_request_row(request_id)])[0])


@api.put("/requests/<request_id>/accept")
@authenticated
def accept_request(request_id):
    return _transition_request(
        request_id, "receiver_student_id", "ACCEPTED", "accepted",
        "Only the receiving student can accept this request.",
    )


@api.put("/requests/<request_id>/reject")
@authenticated
def reject_request(request_id):
    return _transition_request(
        request_id, "receiver_student_id", "REJECTED", "rejected",
        "Only the receiving student can reject this request.",
    )


@api.delete("/requests/<request_id>")
@authenticated
def cancel_request(request_id):
    return _transition_request(
        request_id, "sender_student_id", "CANCELLED", "cancelled",
        "Only the sender can cancel this exchange request.",
    )


@api.post("/sessions")
@authenticated
def schedule_session():
    body = json_body()
    session_date, session_time = _session_fields(body)
    partner = text(body, "studentBId")
    me = g.current_student["id"]
    if partner == me:
        raise ApiError(400, "You cannot schedule a session with yourself.")
    required_student(partner, f"Partner student not found with id: {partner}")
    accepted = db().execute(
        """SELECT 1 FROM exchange_requests WHERE request_status = 'ACCEPTED' AND
        ((sender_student_id = ? AND receiver_student_id = ?) OR
         (sender_student_id = ? AND receiver_student_id = ?))""",
        (me, partner, partner, me),
    ).fetchone()
    if accepted is None:
        raise ApiError(403, "Sessions can only be scheduled after an exchange request between the two students is accepted.")
    now = now_iso()
    session_id = new_id()
    db().execute(
        """INSERT INTO learning_sessions
        (id, student_a_id, student_b_id, skill_name, session_date, session_time, description,
        session_status, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, 'SCHEDULED', ?, ?)""",
        (session_id, me, partner, text(body, "skillName"), session_date, session_time, text(body, "description"), now, now),
    )
    db().commit()
    return jsonify(_session_dto(session_id)), 201


@api.get("/sessions")
@authenticated
def all_sessions():
    me = g.current_student["id"]
    return jsonify(_session_rows("(s.student_a_id = ? OR s.student_b_id = ?)", (me, me)))


@api.get("/sessions/upcoming")
@authenticated
def upcoming_sessions():
    me = g.current_student["id"]
    return jsonify(_session_rows(
        "(s.student_a_id = ? OR s.student_b_id = ?) AND s.session_status = 'SCHEDULED'",
        (me, me),
    ))


@api.get("/sessions/completed")
@authenticated
def completed_sessions():
    me = g.current_student["id"]
    return jsonify(_session_rows(
        "(s.student_a_id = ? OR s.student_b_id = ?) AND s.session_status = 'COMPLETED'",
        (me, me),
    ))


@api.put("/sessions/<session_id>")
@authenticated
def update_session(session_id):
    body = json_body()
    session_date, session_time = _session_fields(body)
    session = _session(session_id)
    if g.current_student["id"] not in (session["student_a_id"], session["student_b_id"]):
        raise ApiError(403, "Only participants of this learning session can modify it.")
    if session["session_status"] != "SCHEDULED":
        raise ApiError(409, "Only scheduled sessions can be updated.")
    db().execute(
        """UPDATE learning_sessions SET skill_name = ?, session_date = ?, session_time = ?,
        description = ?, updated_at = ? WHERE id = ?""",
        (text(body, "skillName"), session_date, session_time, text(body, "description"), now_iso(), session_id),
    )
    db().commit()
    return jsonify(_session_dto(session_id))


def _change_session(session_id, status, verb):
    session = _session(session_id)
    if g.current_student["id"] not in (session["student_a_id"], session["student_b_id"]):
        raise ApiError(403, "Only participants of this learning session can modify it.")
    if session["session_status"] != "SCHEDULED":
        raise ApiError(409, f"Only scheduled sessions can be {verb}.")
    db().execute(
        "UPDATE learning_sessions SET session_status = ?, updated_at = ? WHERE id = ?",
        (status, now_iso(), session_id),
    )
    db().commit()
    return jsonify(_session_dto(session_id))


@api.put("/sessions/<session_id>/complete")
@authenticated
def complete_session(session_id):
    return _change_session(session_id, "COMPLETED", "marked completed")


@api.put("/sessions/<session_id>/cancel")
@authenticated
def cancel_session(session_id):
    return _change_session(session_id, "CANCELLED", "cancelled")


@api.post("/feedback")
@authenticated
def submit_feedback():
    body = json_body()
    validate_fields(
        body,
        required={"sessionId": "Session ID is required.", "comments": "Comments are required."},
        limits={"comments": (5, 1000, "Comments must be between 5 and 1000 characters.")},
    )
    rating = body.get("rating")
    if isinstance(rating, bool) or not isinstance(rating, int) or not 1 <= rating <= 5:
        raise ApiError(400, "Rating must be a whole number between 1 and 5.", {"rating": "Rating must be between 1 and 5."})
    session = _session(text(body, "sessionId"))
    me = g.current_student["id"]
    if me not in (session["student_a_id"], session["student_b_id"]):
        raise ApiError(403, "Only participants of the session can submit feedback.")
    if session["session_status"] != "COMPLETED":
        raise ApiError(400, "Feedback can only be submitted after the session is completed.")
    receiver = session["student_b_id"] if session["student_a_id"] == me else session["student_a_id"]
    feedback_id = new_id()
    try:
        db().execute(
            """INSERT INTO feedback
            (id, session_id, reviewer_student_id, receiver_student_id, rating, comments, feedback_date)
            VALUES (?, ?, ?, ?, ?, ?, ?)""",
            (feedback_id, session["id"], me, receiver, rating, text(body, "comments"), now_iso()),
        )
        db().commit()
    except sqlite3.IntegrityError as error:
        if "UNIQUE constraint failed" in str(error):
            raise ApiError(409, "You have already submitted feedback for this session.")
        raise
    return jsonify(_feedback_rows("f.id = ?", (feedback_id,))[0]), 201


def _feedback_rows(clause, params):
    rows = db().execute(
        f"""SELECT f.*, reviewer.full_name AS reviewer_name, receiver.full_name AS receiver_name,
        s.skill_name FROM feedback f
        JOIN students reviewer ON reviewer.id = f.reviewer_student_id
        JOIN students receiver ON receiver.id = f.receiver_student_id
        JOIN learning_sessions s ON s.id = f.session_id WHERE {clause}
        ORDER BY f.feedback_date DESC""",
        params,
    ).fetchall()
    return [{
        "id": row["id"],
        "sessionId": row["session_id"],
        "reviewerStudentId": row["reviewer_student_id"],
        "receiverStudentId": row["receiver_student_id"],
        "rating": row["rating"],
        "comments": row["comments"],
        "feedbackDate": row["feedback_date"],
        "reviewerName": row["reviewer_name"],
        "receiverName": row["receiver_name"],
        "skillName": row["skill_name"],
    } for row in rows]


@api.get("/feedback/me")
@authenticated
def my_feedback():
    me = g.current_student["id"]
    return jsonify(_feedback_rows(
        "(f.receiver_student_id = ? OR f.reviewer_student_id = ?)", (me, me)
    ))


@api.get("/feedback/student/<student_id>")
@authenticated
def student_feedback(student_id):
    required_student(student_id)
    return jsonify(_feedback_rows("f.receiver_student_id = ?", (student_id,)))


@api.get("/dashboard")
@authenticated
def dashboard():
    me = g.current_student["id"]
    connection = db()
    skills = connection.execute("SELECT * FROM skills WHERE student_id = ?", (me,)).fetchall()
    sent = connection.execute("SELECT * FROM exchange_requests WHERE sender_student_id = ?", (me,)).fetchall()
    received = connection.execute("SELECT * FROM exchange_requests WHERE receiver_student_id = ?", (me,)).fetchall()
    sessions = connection.execute(
        "SELECT * FROM learning_sessions WHERE student_a_id = ? OR student_b_id = ?", (me, me)
    ).fetchall()
    activities = []
    for skill in skills:
        activities.append({
            "type": "SKILL",
            "description": f"Added skill {skill['skill_name']} ({skill['skill_type']})",
            "timestamp": skill["created_at"],
        })
    for item in sent:
        activities.append({
            "type": "REQUEST",
            "description": f"Sent exchange request for {item['skill_requested']} [{item['request_status']}]",
            "timestamp": item["request_date"],
        })
    for item in received:
        activities.append({
            "type": "REQUEST",
            "description": f"Received exchange request for {item['skill_requested']} [{item['request_status']}]",
            "timestamp": item["request_date"],
        })
    for item in sessions:
        activities.append({
            "type": "SESSION",
            "description": f"Learning session for {item['skill_name']} [{item['session_status']}]",
            "timestamp": item["created_at"],
        })
    activities.sort(key=lambda item: item["timestamp"], reverse=True)
    return jsonify({
        "totalSkillsAdded": len(skills),
        "totalSentRequests": len(sent),
        "totalReceivedRequests": len(received),
        "acceptedRequests": connection.execute(
            """SELECT COUNT(*) FROM exchange_requests WHERE
            (sender_student_id = ? OR receiver_student_id = ?) AND request_status = 'ACCEPTED'""",
            (me, me),
        ).fetchone()[0],
        "pendingRequests": connection.execute(
            """SELECT COUNT(*) FROM exchange_requests WHERE
            (sender_student_id = ? OR receiver_student_id = ?) AND request_status = 'PENDING'""",
            (me, me),
        ).fetchone()[0],
        "upcomingSessions": sum(1 for item in sessions if item["session_status"] == "SCHEDULED"),
        "completedSessions": sum(1 for item in sessions if item["session_status"] == "COMPLETED"),
        "recentActivities": activities[:10],
    })


@api.get("/chat/people")
@authenticated
def chat_people():
    keyword = request.args.get("q", "").strip().lower()
    rows = db().execute(
        """SELECT * FROM students WHERE id != ? AND role = 'student' AND is_active = 1
        AND (? = '' OR lower(full_name) LIKE ? OR lower(department) LIKE ?)
        ORDER BY full_name LIMIT 60""",
        (g.current_student["id"], keyword, f"%{keyword}%", f"%{keyword}%"),
    ).fetchall()
    return jsonify([public_student(row) for row in rows])


@api.get("/chat/conversations")
@authenticated
def chat_conversations():
    me = g.current_student["id"]
    partners = db().execute(
        """SELECT DISTINCT CASE WHEN sender_student_id = ? THEN receiver_student_id
        ELSE sender_student_id END AS partner_id
        FROM chat_messages WHERE sender_student_id = ? OR receiver_student_id = ?""",
        (me, me, me),
    ).fetchall()
    conversations = []
    for item in partners:
        partner = db().execute("SELECT * FROM students WHERE id = ?", (item["partner_id"],)).fetchone()
        if partner is None:
            continue
        latest = db().execute(
            """SELECT message, sent_at FROM chat_messages WHERE
            (sender_student_id = ? AND receiver_student_id = ?) OR
            (sender_student_id = ? AND receiver_student_id = ?)
            ORDER BY sent_at DESC LIMIT 1""",
            (me, partner["id"], partner["id"], me),
        ).fetchone()
        unread = db().execute(
            """SELECT COUNT(*) FROM chat_messages WHERE sender_student_id = ?
            AND receiver_student_id = ? AND read_at IS NULL""",
            (partner["id"], me),
        ).fetchone()[0]
        conversations.append({
            **public_student(partner),
            "latestMessage": latest["message"] if latest else "",
            "latestMessageAt": latest["sent_at"] if latest else "",
            "unreadCount": unread,
        })
    conversations.sort(key=lambda item: item["latestMessageAt"], reverse=True)
    return jsonify(conversations)


def _chat_messages(other_id):
    me = g.current_student["id"]
    other = required_student(other_id, "Chat partner not found.")
    if other["role"] == "admin":
        raise ApiError(404, "Chat partner not found.")
    rows = db().execute(
        """SELECT m.*, sender.full_name AS sender_name, receiver.full_name AS receiver_name
        FROM chat_messages m JOIN students sender ON sender.id = m.sender_student_id
        JOIN students receiver ON receiver.id = m.receiver_student_id
        WHERE (m.sender_student_id = ? AND m.receiver_student_id = ?) OR
        (m.sender_student_id = ? AND m.receiver_student_id = ?)
        ORDER BY m.sent_at, m.id""",
        (me, other_id, other_id, me),
    ).fetchall()
    return [{
        "id": row["id"],
        "senderStudentId": row["sender_student_id"],
        "receiverStudentId": row["receiver_student_id"],
        "message": row["message"],
        "sentAt": row["sent_at"],
        "senderName": row["sender_name"],
        "receiverName": row["receiver_name"],
    } for row in rows]


@api.get("/chat/<other_id>")
@authenticated
def get_chat(other_id):
    if other_id == g.current_student["id"]:
        raise ApiError(400, "You cannot start a conversation with yourself.")
    required_student(other_id, "Chat partner not found.")
    db().execute(
        """UPDATE chat_messages SET read_at = ? WHERE sender_student_id = ?
        AND receiver_student_id = ? AND read_at IS NULL""",
        (now_iso(), other_id, g.current_student["id"]),
    )
    db().commit()
    return jsonify(_chat_messages(other_id))


@api.post("/chat/<other_id>")
@authenticated
def send_chat_message(other_id):
    body = json_body()
    validate_fields(
        body,
        required={"message": "Message cannot be empty."},
        limits={"message": (1, 2000, "Message cannot exceed 2000 characters.")},
    )
    if other_id == g.current_student["id"]:
        raise ApiError(400, "You cannot message yourself.")
    receiver = required_student(other_id, "Chat partner not found.")
    if receiver["role"] == "admin" or not receiver["is_active"]:
        raise ApiError(404, "Chat partner not found.")
    message_id = new_id()
    db().execute(
        """INSERT INTO chat_messages
        (id, sender_student_id, receiver_student_id, message, sent_at)
        VALUES (?, ?, ?, ?, ?)""",
        (message_id, g.current_student["id"], other_id, text(body, "message"), now_iso()),
    )
    db().commit()
    return jsonify(_chat_messages(other_id)[-1]), 201


@api.get("/admin/overview")
@admin_required
def admin_overview():
    connection = db()
    counts = {
        "totalStudents": connection.execute(
            "SELECT COUNT(*) FROM students WHERE role = 'student'"
        ).fetchone()[0],
        "totalSkills": connection.execute("SELECT COUNT(*) FROM skills").fetchone()[0],
        "totalRequests": connection.execute("SELECT COUNT(*) FROM exchange_requests").fetchone()[0],
        "totalMessages": connection.execute("SELECT COUNT(*) FROM chat_messages").fetchone()[0],
        "activeStudents": connection.execute(
            "SELECT COUNT(*) FROM students WHERE role = 'student' AND is_active = 1"
        ).fetchone()[0],
    }
    recent = connection.execute(
        """SELECT id, student_id, full_name, email, department, created_at, is_active
        FROM students WHERE role = 'student' ORDER BY created_at DESC LIMIT 8"""
    ).fetchall()
    counts["recentStudents"] = [{
        "id": row["id"],
        "studentId": row["student_id"],
        "fullName": row["full_name"],
        "email": row["email"],
        "department": row["department"],
        "createdAt": row["created_at"],
        "isActive": bool(row["is_active"]),
    } for row in recent]
    return jsonify(counts)


@api.get("/admin/students")
@admin_required
def admin_students():
    keyword = request.args.get("q", "").strip().lower()
    rows = db().execute(
        """SELECT id, student_id, full_name, email, department, year_of_study,
        role, is_active, created_at FROM students WHERE role = 'student' AND
        (? = '' OR lower(full_name) LIKE ? OR lower(email) LIKE ? OR lower(student_id) LIKE ?)
        ORDER BY created_at DESC""",
        (keyword, f"%{keyword}%", f"%{keyword}%", f"%{keyword}%"),
    ).fetchall()
    return jsonify([{
        "id": row["id"],
        "studentId": row["student_id"],
        "fullName": row["full_name"],
        "email": row["email"],
        "department": row["department"],
        "yearOfStudy": row["year_of_study"],
        "role": row["role"],
        "isActive": bool(row["is_active"]),
        "createdAt": row["created_at"],
    } for row in rows])


@api.patch("/admin/students/<student_id>/status")
@admin_required
def admin_student_status(student_id):
    body = json_body()
    active = body.get("isActive")
    if not isinstance(active, bool):
        raise ApiError(400, "isActive must be true or false.", {"isActive": "Choose an account status."})
    row = db().execute(
        "SELECT id FROM students WHERE id = ? AND role = 'student'", (student_id,)
    ).fetchone()
    if row is None:
        raise ApiError(404, "Student not found.")
    db().execute(
        "UPDATE students SET is_active = ?, updated_at = ? WHERE id = ?",
        (int(active), now_iso(), student_id),
    )
    db().commit()
    return jsonify({"id": student_id, "isActive": active})


@api.get("/admin/skills")
@admin_required
def admin_skills():
    rows = db().execute(
        """SELECT s.*, st.full_name AS owner_name, st.email AS owner_email FROM skills s
        JOIN students st ON st.id = s.student_id ORDER BY s.created_at DESC"""
    ).fetchall()
    return jsonify([{
        **encode_skill(row),
        "studentName": row["owner_name"],
        "studentEmail": row["owner_email"],
    } for row in rows])


@api.delete("/admin/skills/<skill_id>")
@admin_required
def admin_delete_skill(skill_id):
    cursor = db().execute("DELETE FROM skills WHERE id = ?", (skill_id,))
    if cursor.rowcount == 0:
        raise ApiError(404, "Skill not found.")
    db().commit()
    return jsonify({"message": "Skill removed by administrator."})


@api.get("/admin/requests")
@admin_required
def admin_requests():
    rows = db().execute("SELECT * FROM exchange_requests ORDER BY request_date DESC").fetchall()
    return jsonify(_enrich_requests(rows))
