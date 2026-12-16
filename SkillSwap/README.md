# SkillSwap

SkillSwap is a peer-to-peer student learning platform built with React, JavaScript, CSS, Flask, and SQLite. Students can share skills, request exchanges, schedule sessions, review peers, and chat; administrators can manage student accounts and listings.

## Run locally

On Windows, double-click `start.bat`, or run:

```powershell
cd backend
python -m pip install -r requirements.txt
python run.py
```

Open [http://localhost:8080](http://localhost:8080). The Flask server serves the prebuilt React app from `dist/`.

For frontend development with hot reload:

```powershell
npm install
npm run dev
```

Vite runs at `http://localhost:5173` and calls the Flask API at `http://localhost:8080/api`.

## Demo accounts

- Student: `demo.aarav@skillswap.local` / `secret1`
- Administrator: `admin@skillswap.local` / `Admin123!`

These are local presentation accounts only. Change the admin password before using the app on a shared network.

## Data and configuration

SQLite data is stored in `backend/skillswap.sqlite3` and is created automatically on startup. The database includes sample student accounts and skill listings for presentation. `backend/.env.example` documents optional settings for the port, database file, JWT secret, CORS origins, and administrator account. Copy it to `backend/.env` to customize the local configuration.

## Test and build

```powershell
cd backend
python -m pytest -q
cd ..
npm run build
```

The Java backend in `backend-java/` is an optional legacy implementation; the active application uses Flask and SQLite.
