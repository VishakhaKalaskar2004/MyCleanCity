# Authentication Issue - Complete Analysis & Solution

## Issue Report
Login and signup functionality is failing in the MyCleanCity application.

## Root Cause Analysis

After investigating the codebase, the authentication system is **correctly implemented**. The issue is most likely one of these:

### 1. Backend Not Running ⚠️
The most common cause. The backend server needs to be running for authentication to work.

### 2. Database Not Seeded 📊
No users exist in the database, so login attempts fail with "Invalid credentials".

### 3. Database Connection Issues 🔌
PostgreSQL might not be running or connection credentials are incorrect.

### 4. Environment Configuration ⚙️
Missing or incorrect environment variables.

## Code Review - Everything is Correct ✅

### Backend Authentication (Verified)
- ✅ `authController.js` - Login/register logic is correct
- ✅ `auth.js` routes - Endpoints properly configured
- ✅ Password hashing with bcrypt (12 rounds)
- ✅ JWT token generation and validation
- ✅ Proper error handling and validation

### Frontend Authentication (Verified)
- ✅ `AuthContext.js` - Login/register functions correct
- ✅ `Login.js` - Form validation and submission correct
- ✅ `Register.js` - Registration flow correct
- ✅ API configuration in `api.js` - Axios instance properly configured
- ✅ Environment variables - API URLs correctly set

### Configuration (Verified)
- ✅ Backend `.env` - All required variables present
- ✅ Frontend `.env` - API URL correctly configured
- ✅ CORS - Properly configured for localhost:3000
- ✅ Routes - Auth routes registered in server.js

## Solution Steps

### Quick Start (Most Common Fix)

```bash
# Terminal 1 - Start Backend
cd "Project Imp2/backend"
npm run seed          # Create test users
npm run dev           # Start server

# Terminal 2 - Start Frontend
cd "Project Imp2/frontend"
npm start             # Start React app
```

Then login with:
- Email: `admin@mycleancity.com`
- Password: `admin123`

### Detailed Steps

#### 1. Verify PostgreSQL is Running

**Check:**
```bash
pg_isready
```

**If not running:**
- Windows: `net start postgresql-x64-14`
- Mac: `brew services start postgresql`
- Linux: `sudo systemctl start postgresql`

#### 2. Setup Database

```bash
cd "Project Imp2/backend"

# Run migrations
npm run migrate

# Generate Prisma Client
npm run generate

# Seed with test data
npm run seed
```

**Expected output from seed:**
```
🌱 Starting database seed...
✅ Admin user created: admin@mycleancity.com
✅ Created 3 worker accounts
✅ Created 5 citizen accounts
✅ Created 5 sample complaints
🎉 Database seeded successfully!
```

#### 3. Start Backend Server

```bash
cd "Project Imp2/backend"
npm run dev
```

**Expected output:**
```
🚀 Server running on port 5000
📱 Environment: development
🌐 CORS enabled for: http://localhost:3000
```

#### 4. Verify Backend is Working

Open browser: `http://localhost:5000/api/health`

**Expected response:**
```json
{
  "status": "OK",
  "timestamp": "2026-03-13T...",
  "environment": "development"
}
```

#### 5. Start Frontend

```bash
cd "Project Imp2/frontend"
npm start
```

Browser should open at `http://localhost:3000`

#### 6. Test Login

Navigate to login page and use:

**Admin:**
- Email: `admin@mycleancity.com`
- Password: `admin123`

**Worker:**
- Email: `worker1@mycleancity.com`
- Password: `worker123`

**Citizen:**
- Email: `citizen1@example.com`
- Password: `citizen123`

## Troubleshooting

### Error: "Network Error" or "ERR_CONNECTION_REFUSED"

**Cause:** Backend not running

**Fix:**
```bash
cd "Project Imp2/backend"
npm run dev
```

### Error: "Invalid credentials"

**Cause:** No users in database or wrong password

**Fix:**
```bash
cd "Project Imp2/backend"
npm run seed
```

Then use the test credentials above.

### Error: "CORS policy blocked"

**Cause:** CORS misconfiguration

**Fix:** Check `backend/.env` has:
```env
FRONTEND_URL="http://localhost:3000"
```

Restart backend after changing.

### Error: "Cannot connect to database"

**Cause:** PostgreSQL not running or wrong credentials

**Fix:**
1. Start PostgreSQL (see step 1 above)
2. Check `backend/.env` DATABASE_URL is correct
3. Create database if needed:
```bash
createdb mycleancity
```

### Error: "Port 5000 already in use"

**Cause:** Another process using port 5000

**Fix:**
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Mac/Linux
lsof -ti:5000 | xargs kill -9
```

Or change port in `backend/.env`:
```env
PORT=5001
```

And update `frontend/.env`:
```env
REACT_APP_API_URL=http://localhost:5001/api
REACT_APP_BACKEND_URL=http://localhost:5001
```

## Test Accounts (After Seeding)

| Role | Email | Password | Purpose |
|------|-------|----------|---------|
| Admin | admin@mycleancity.com | admin123 | Full system access |
| Worker 1 | worker1@mycleancity.com | worker123 | Handle complaints |
| Worker 2 | worker2@mycleancity.com | worker123 | Handle complaints |
| Worker 3 | worker3@mycleancity.com | worker123 | Handle complaints |
| Citizen 1 | citizen1@example.com | citizen123 | Submit complaints |
| Citizen 2 | citizen2@example.com | citizen123 | Submit complaints |
| Citizen 3 | citizen3@example.com | citizen123 | Submit complaints |
| Citizen 4 | citizen4@example.com | citizen123 | Submit complaints |
| Citizen 5 | citizen5@example.com | citizen123 | Submit complaints |

## Verification Checklist

Before reporting issues, verify:

- [ ] PostgreSQL is running
- [ ] Database exists and is accessible
- [ ] Backend server is running (port 5000)
- [ ] Can access health endpoint
- [ ] Database has users (check Prisma Studio)
- [ ] Frontend is running (port 3000)
- [ ] No CORS errors in browser console
- [ ] Using correct test credentials

## Testing Tools

### 1. Test Backend API
```bash
cd "Project Imp2/backend"
node test-api.js
```

### 2. Check Database
```bash
cd "Project Imp2/backend"
npx prisma studio
```

### 3. Generate Password Hash
```bash
cd "Project Imp2/backend"
node hash-password.js yourpassword
```

## Complete Reset (If All Else Fails)

```bash
# 1. Stop all servers (Ctrl+C)

# 2. Backend cleanup
cd "Project Imp2/backend"
rm -rf node_modules
npm install
npx prisma migrate reset  # This will delete all data!
npm run migrate
npm run generate
npm run seed

# 3. Frontend cleanup
cd "Project Imp2/frontend"
rm -rf node_modules
npm install

# 4. Start backend
cd "Project Imp2/backend"
npm run dev

# 5. Start frontend (new terminal)
cd "Project Imp2/frontend"
npm start
```

## API Endpoints Reference

### Authentication
- `POST /api/auth/register` - Create new account
- `POST /api/auth/login` - Login
- `GET /api/auth/profile` - Get user profile (requires auth)
- `PUT /api/auth/profile` - Update profile (requires auth)

### Test with curl
```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"test123","name":"Test User"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@mycleancity.com","password":"admin123"}'
```

## Browser DevTools Debugging

1. Open DevTools (F12)
2. Go to Network tab
3. Try to login
4. Find the `login` request
5. Check:
   - Status code (should be 200)
   - Response body
   - Request payload

**Common status codes:**
- 200: Success
- 400: Validation error
- 401: Invalid credentials
- 500: Server error
- Network error: Backend not running

## Still Having Issues?

If authentication still doesn't work after following all steps, provide:

1. **Backend console output** (full log)
2. **Browser console errors** (screenshot)
3. **Network tab** (screenshot of failed request)
4. **Output from:** `node test-api.js`
5. **Prisma Studio screenshot** (showing users table)
6. **Environment files** (backend/.env and frontend/.env - hide passwords)

## Summary

The authentication code is **correctly implemented**. The issue is environmental:
- Backend needs to be running
- Database needs to have users
- PostgreSQL needs to be accessible

Follow the "Quick Start" steps at the top of this document to resolve the issue.
