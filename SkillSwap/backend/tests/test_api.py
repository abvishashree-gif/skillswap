import os
import sys

import pytest

sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))
from app.main import create_app


@pytest.fixture()
def client(tmp_path):
    app = create_app({
        "TESTING": True,
        "DATABASE": str(tmp_path / "test-skillswap.sqlite3"),
        "JWT_SECRET": "test-secret-for-skillswap-key-32-bytes",
        "ADMIN_EMAIL": "admin@test.local",
        "ADMIN_PASSWORD": "AdminTest123!",
    })
    with app.test_client() as test_client:
        yield test_client


def register(client, name, email):
    response = client.post("/api/auth/register", json={
        "fullName": name,
        "studentId": f"ST-{name.upper()}",
        "email": email,
        "department": "Computer Science",
        "yearOfStudy": "2nd Year",
        "password": "secret123",
    })
    assert response.status_code == 201, response.get_json()
    result = response.get_json()
    return result["student"]["id"], {"Authorization": f"Bearer {result['token']}"}


def test_student_skill_exchange_and_session_flow(client):
    alice_id, alice = register(client, "Alice", "alice@example.test")
    bob_id, bob = register(client, "Bobby", "bobby@example.test")

    assert "password_hash" not in client.get("/api/auth/me", headers=alice).get_json()
    assert client.get("/api/skills").status_code == 401

    skill = {
        "skillName": "Python",
        "skillCategory": "Programming",
        "skillLevel": "advanced",
        "description": "Teach Python basics through small projects.",
        "skillType": "teach",
    }
    created_skill = client.post("/api/skills", json=skill, headers=bob)
    assert created_skill.status_code == 201
    results = client.get("/api/skills/teach?keyword=pyth", headers=alice).get_json()
    assert results[0]["student"]["fullName"] == "Bobby"

    exchange = client.post("/api/requests", headers=alice, json={
        "receiverStudentId": bob_id,
        "skillOffered": "Java",
        "skillRequested": "Python",
    })
    assert exchange.status_code == 201
    request_id = exchange.get_json()["id"]
    assert client.put(f"/api/requests/{request_id}/accept", headers=alice).status_code == 403
    assert client.put(f"/api/requests/{request_id}/accept", headers=bob).get_json()["requestStatus"] == "ACCEPTED"

    scheduled = client.post("/api/sessions", headers=alice, json={
        "partnerStudentId": bob_id,
        "skillName": "Python",
        "sessionDate": "2030-01-01",
        "sessionTime": "10:30",
        "description": "An introduction to Python project structure.",
    })
    assert scheduled.status_code == 201, scheduled.get_json()
    session_id = scheduled.get_json()["id"]
    assert len(client.get("/api/sessions/upcoming", headers=bob).get_json()) == 1
    assert client.put(f"/api/sessions/{session_id}/complete", headers=bob).get_json()["sessionStatus"] == "COMPLETED"
    feedback = client.post("/api/feedback", headers=alice, json={
        "sessionId": session_id,
        "rating": 5,
        "comments": "A clear and helpful session.",
    })
    assert feedback.status_code == 201
    assert client.post("/api/feedback", headers=alice, json={
        "sessionId": session_id,
        "rating": 5,
        "comments": "A second review is not allowed.",
    }).status_code == 409

    dashboard = client.get("/api/dashboard", headers=bob).get_json()
    assert dashboard["totalSkillsAdded"] == 1
    assert dashboard["completedSessions"] == 1
    assert dashboard["acceptedRequests"] == 1
    assert client.get(f"/api/students/{bob_id}", headers=alice).get_json()["teachSkills"][0]["skillName"] == "Python"
    assert client.put("/api/students/me", headers=alice, json={"bio": "Learning together."}).get_json()["bio"] == "Learning together."


def test_chat_is_persistent_and_admin_endpoints_are_protected(client):
    alice_id, alice = register(client, "Alice", "alice@example.test")
    bob_id, bob = register(client, "Bobby", "bobby@example.test")

    sent = client.post(f"/api/chat/{bob_id}", headers=alice, json={"message": "Ready to swap skills?"})
    assert sent.status_code == 201
    assert sent.get_json()["senderStudentId"] == alice_id
    assert client.get(f"/api/chat/{alice_id}", headers=bob).get_json()[0]["message"] == "Ready to swap skills?"
    conversations = client.get("/api/chat/conversations", headers=alice).get_json()
    assert conversations[0]["id"] == bob_id
    assert client.get("/api/admin/overview", headers=alice).status_code == 403

    admin_login = client.post("/api/auth/login", json={
        "email": "admin@test.local",
        "password": "AdminTest123!",
    })
    assert admin_login.status_code == 200
    admin_headers = {"Authorization": f"Bearer {admin_login.get_json()['token']}"}
    overview = client.get("/api/admin/overview", headers=admin_headers).get_json()
    assert overview["totalStudents"] == 8
    assert client.patch(f"/api/admin/students/{bob_id}/status", headers=admin_headers, json={"isActive": False}).status_code == 200
    assert client.post("/api/auth/login", json={
        "email": "bobby@example.test",
        "password": "secret123",
    }).status_code == 403


def test_demo_accounts_and_validation(client):
    demo = client.post("/api/auth/login", json={
        "email": "demo.aarav@skillswap.local",
        "password": "secret1",
    })
    assert demo.status_code == 200
    assert demo.get_json()["student"]["role"] == "student"
    assert client.post("/api/auth/register", json={"fullName": "A"}).status_code == 400
    assert client.get("/api/health").get_json() == {"status": "ok", "database": "sqlite"}
