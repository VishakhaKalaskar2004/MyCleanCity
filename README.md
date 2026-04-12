# MyCleanCity — Project Summary

A civic complaint management platform where citizens report garbage/cleanliness issues, an AI model validates the image, and admins assign workers to resolve them.

---

## What We Built & Fixed

### 1. Authentication (Login / Signup)
- Fixed `AuthContext.js` — removed hardcoded mock demo user that was blocking the login page
- Restored session from `localStorage` token on page load
- Removed fake "Demo Role Switcher" from the Navbar
- Fixed error messages to correctly read backend responses

### 2. Complaint Visibility on Admin Dashboard
- Fixed incorrect Prisma relation names (`beforeImages` / `afterImages` → `beforeAfterImages`) in both `complaintController.js` and `adminController.js`
- Complaints submitted by citizens now appear on the admin dashboard
- Admin can assign workers to pending complaints
- Worker assignment updates complaint status: `PENDING → ASSIGNED → IN_PROGRESS → RESOLVED`

### 3. AI Garbage Detection (garbage_detector.keras)
- Integrated a MobileNetV2-based Keras model as a standalone Python Flask service
- Model input: `224x224 RGB` image — output: sigmoid score (`>0.5` = garbage)
- If image is clean: popup appears — **"Invalid Complaint — Image doesn't contain garbage"**
- If image contains garbage: complaint is saved to the database normally
- Fallback: if ML service is down, image is rejected (not silently accepted)

### 4. Duplicate Complaint Detection
- When a citizen submits a complaint, the system checks for duplicates before saving anything
- Two layers of detection run in sequence:
  1. **Image hash check** — SHA-256 hash of the uploaded image is compared against existing `imageHash` values (exact duplicate image)
  2. **Location proximity check** — Uses the Haversine formula to calculate the real-world distance between the new complaint's coordinates and all active (non-resolved, non-rejected) complaints within a bounding box
- If any active complaint exists within **50 metres**, the new complaint is **not stored**
- The API returns HTTP `409 Conflict` with the existing complaint's ID, title, status, and distance in metres
- No new npm/pip dependencies required — Haversine is implemented in pure JavaScript

#### How the location check works
```
1. Compute a lat/lon bounding box around the submitted point (~50m each side)
2. Query only complaints within that box (uses the (latitude, longitude) composite index)
3. For each candidate, compute exact Haversine distance
4. If any candidate is ≤ 50m away → reject as duplicate
```

#### Database change
A composite index `(latitude, longitude)` was added to the `complaints` table so the bounding-box query is fast even with large datasets:
```sql
CREATE INDEX "complaints_latitude_longitude_idx" ON "complaints"("latitude", "longitude");
```

---

## Project Structure

```
Project Imp2/
├── ml_service/              # Python AI service
│   ├── app.py               # Flask server wrapping the Keras model
│   ├── requirements.txt
│   └── start.bat            # Windows shortcut to start ML service
│
├── backend/                 # Node.js + Express + Prisma
│   ├── src/
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── complaintController.js
│   │   │   └── adminController.js
│   │   ├── middleware/
│   │   │   ├── auth.js
│   │   │   └── upload.js
│   │   ├── routes/
│   │   │   ├── auth.js
│   │   │   ├── complaints.js
│   │   │   ├── admin.js
│   │   │   └── users.js
│   │   ├── utils/
│   │   │   ├── aiDetection.js   # Calls ML service
│   │   │   └── seed.js
│   │   └── server.js
│   ├── prisma/
│   │   └── schema.prisma
│   └── .env
│
├── frontend/                # React app
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Login.js
│   │   │   ├── Register.js
│   │   │   ├── SubmitComplaint.js   # Has invalid image popup
│   │   │   ├── AdminDashboard.js
│   │   │   └── WorkerDashboard.js
│   │   ├── contexts/
│   │   │   └── AuthContext.js       # Fixed auth flow
│   │   ├── components/
│   │   │   └── Navbar.js
│   │   └── services/
│   │       └── api.js
│   └── .env
│
└── garbage_detector.keras   # Trained MobileNetV2 model
```

---

## How to Run

You need **3 terminals** running simultaneously.

### Prerequisites
- Node.js installed
- Python 3.11 installed
- PostgreSQL running
- Python packages: `flask`, `tensorflow`, `pillow`, `numpy`

Install Python packages (first time only):
```bash
pip install flask tensorflow pillow numpy
```

---

### Terminal 1 — ML Service (AI Model)

```bash
cd "Project Imp2/ml_service"
python app.py
```

Expected output:
```
Loading garbage detection model...
Model loaded successfully.
* Running on http://127.0.0.1:5001
```

---

### Terminal 2 — Backend (Node.js)

First time setup:
```bash
cd "Project Imp2/backend"
npm install
npm run migrate
npm run generate
npm run seed
```

Then start:
```bash
npm run dev
```

Expected output:
```
🚀 Server running on port 5000
📱 Environment: development
🌐 CORS enabled for: http://localhost:3000
```

---

### Terminal 3 — Frontend (React)

```bash
cd "Project Imp2/frontend"
npm install
npm start
```

Opens automatically at: **http://localhost:3000**

---

## Test Accounts (after seeding)

| Role    | Email                        | Password    |
|---------|------------------------------|-------------|
| Admin   | admin@mycleancity.com        | admin123    |
| Worker  | worker1@mycleancity.com      | worker123   |
| Citizen | citizen1@example.com         | citizen123  |

---

## Complete User Flow

```
Citizen logs in
  → Submits complaint with image
      → ML model checks image
          ├── Clean image  → Popup: "Invalid complaint - image doesn't contain garbage"
          └── Garbage image → Complaint saved with status: PENDING

Admin logs in → Admin Dashboard
  → Sees pending complaints
  → Assigns a worker → Status: ASSIGNED

Worker logs in → Worker Dashboard
  → Starts work → Status: IN_PROGRESS
  → Completes work → Status: RESOLVED

Citizen receives 10 pts on submission + 20 pts on resolution
```

---

## API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/profile` | Get profile |

### Complaints
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/complaints` | Submit complaint (citizen) |
| GET | `/api/complaints` | List complaints (role-filtered) |
| GET | `/api/complaints/:id` | Get complaint details |
| PUT | `/api/complaints/:id/status` | Update status (worker/admin) |

### Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/analytics` | Dashboard stats |
| GET | `/api/admin/workers` | List workers |
| PUT | `/api/admin/complaints/:id/assign` | Assign worker |

### ML Service
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `http://localhost:5001/predict` | Run garbage detection |
| GET | `http://localhost:5001/health` | Health check |

---

## Environment Variables

### backend/.env
```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/mycleancity?schema=public"
JWT_SECRET="your-secret-key"
JWT_EXPIRES_IN="24h"
PORT=5000
NODE_ENV="development"
FRONTEND_URL="http://localhost:3000"
ML_SERVICE_URL="http://localhost:5001"
```

### frontend/.env
```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_BACKEND_URL=http://localhost:5000
```


//Steps - To run this project
3 terminals to run the project:

# Terminal 1 — AI Model
cd "Project Imp2/ml_service"
python app.py

# Terminal 2 — Backend
cd "Project Imp2/backend"
npm run seed    # first time only
npm run dev

# Terminal 3 — Frontend
cd "Project Imp2/frontend"
npm start
What we fixed/built:

Login/Signup — removed hardcoded mock user that was blocking the auth flow
Admin Dashboard — fixed wrong Prisma relation names so complaints now appear after submission
AI Integration — wired garbage_detector.keras into a Flask service on port 5001; clean images show a popup, garbage images get saved to DB