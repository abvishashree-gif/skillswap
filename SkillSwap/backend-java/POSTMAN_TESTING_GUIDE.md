# SkillSwap Backend — Windows 11 Setup & Postman Testing Guide

## 1. Prerequisites (Windows 11)
1. **Java JDK 21+** (verified: JDK 25 installed with `--release 21` compatibility)
2. **Apache Maven 3.9+** (or use the Maven Wrapper / local Maven binary)
3. **MongoDB Community Server** running on `mongodb://localhost:27017`
4. **MongoDB Compass** connected to `mongodb://localhost:27017` (database `skillswap_db`)

---

## 2. Terminal Commands (PowerShell on Windows 11)

```powershell
cd "c:\Users\Ahamed Hafil\OneDrive\Desktop\SkillSwap\backend"

# Set JWT secret via environment variable (never hardcode in source code)
$env:JWT_SECRET = "SkillSwapSuperSecureJwtSecretKeyForLocalTesting2026!"
$env:MONGODB_URI = "mongodb://localhost:27017/skillswap_db"

# Build & run automated tests
mvn clean test

# Start Spring Boot backend on http://localhost:8080
mvn spring-boot:run
```

---

## 3. Complete Postman End-to-End Test Workflow

Base URL: `http://localhost:8080`
Headers for all protected calls:
- `Content-Type: application/json`
- `Authorization: Bearer <TOKEN>`

### Step 1: Register Student A
- `POST /api/auth/register`
```json
{
  "fullName": "Aarav Mehta",
  "studentId": "SS-2026-101",
  "email": "aarav@skillswap.edu",
  "department": "Computer Science",
  "yearOfStudy": "3rd Year",
  "password": "Password123!"
}
```
Expected: `201 Created` (save `student.id` as `studentAId`).

### Step 2: Register Student B
- `POST /api/auth/register`
```json
{
  "fullName": "Priya Sharma",
  "studentId": "SS-2026-102",
  "email": "priya@skillswap.edu",
  "department": "Visual Communication",
  "yearOfStudy": "2nd Year",
  "password": "Password123!"
}
```
Expected: `201 Created` (save `student.id` as `studentBId`).

### Step 3: Login Both Accounts
- `POST /api/auth/login` with Student A credentials -> copy `token` as `tokenA`.
- `POST /api/auth/login` with Student B credentials -> copy `token` as `tokenB`.

### Step 4: Add Python Skill for Student A (Bearer `tokenA`)
- `POST /api/skills`
```json
{
  "skillName": "Python",
  "skillCategory": "Programming",
  "skillLevel": "ADVANCED",
  "description": "Python automation, Pandas, and problem solving.",
  "skillType": "TEACH"
}
```

### Step 5: Add Photoshop Skill for Student B (Bearer `tokenB`)
- `POST /api/skills`
```json
{
  "skillName": "Photoshop",
  "skillCategory": "Graphic & Media",
  "skillLevel": "INTERMEDIATE",
  "description": "Layer masking, retouching, and poster design.",
  "skillType": "TEACH"
}
```

### Step 6: Search for Photoshop (Bearer `tokenA`)
- `GET /api/skills/search?keyword=photoshop`
Expected: `200 OK`, returns Priya's Photoshop skill with her student summary (and excludes Aarav's own skills).

### Step 7: Send Exchange Request from Student A to Student B (Bearer `tokenA`)
- `POST /api/requests`
```json
{
  "receiverStudentId": "<studentBId>",
  "skillOffered": "Python",
  "skillRequested": "Photoshop",
  "message": "Hi Priya! Would love to swap Python for Photoshop."
}
```
Expected: `201 Created` with `requestStatus: "PENDING"` (save `id` as `requestId`).

### Step 8: Accept Request as Student B (Bearer `tokenB`)
- `PUT /api/requests/<requestId>/accept`
Expected: `200 OK` with `requestStatus: "ACCEPTED"`.

### Step 9: Schedule Learning Session (Bearer `tokenA`)
- `POST /api/sessions`
```json
{
  "studentBId": "<studentBId>",
  "skillName": "Photoshop",
  "sessionDate": "2026-12-20",
  "sessionTime": "16:30:00",
  "description": "Hands-on Photoshop layers and smart objects session."
}
```
Expected: `201 Created` (save `id` as `sessionId`).

### Step 10: Mark Session Completed (Bearer `tokenB` or `tokenA`)
- `PUT /api/sessions/<sessionId>/complete`
Expected: `200 OK` with `sessionStatus: "COMPLETED"`.

### Step 11: Submit Feedback from Both Participants
- Bearer `tokenA` -> `POST /api/feedback`
```json
{
  "sessionId": "<sessionId>",
  "rating": 5,
  "comments": "Clear walkthrough of Photoshop layers!"
}
```
- Bearer `tokenB` -> `POST /api/feedback`
```json
{
  "sessionId": "<sessionId>",
  "rating": 5,
  "comments": "Great collaborative session!"
}
```

### Step 12: Verify MongoDB Compass & Dashboard
- Open MongoDB Compass -> connect to `mongodb://localhost:27017` -> inspect `skillswap_db` collections: `students`, `skills`, `exchange_requests`, `learning_sessions`, `feedback`.
- `GET /api/dashboard` (Bearer `tokenA`) -> returns live counts calculated from MongoDB.
