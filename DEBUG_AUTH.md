# Authentication Debug Guide

## Issue: Login and Signup Failing

### Potential Causes

1. **Backend Not Running**
2. **Database Connection Issues**
3. **CORS Configuration**
4. **Mock User in AuthContext**
5. **Missing Environment Variables**

## Step-by-Step Debugging

### 1. Check if Backend is Running

```bash
cd "Project Imp2/backend"
npm run dev
```

**Expected Output:**
```
🚀 Server running on port 5000
📱 Environment: development
🌐 CORS enabled for: http://localhost:3000
```

**If you see errors:**
- Database connection error → Check PostgreSQL is running
- Port already in use → Kill the process or use a different port
- Module not found → Run `npm install`

### 2. Test Backend Health Check

Open browser or use curl:
```bash
curl http://localhost:5000/api/health
```

**Expected Response:**
```json
{
  "status": "OK",
  "timestamp": "2026-03-13T...",
  "environment": "development"
}
```

### 3. Check Database Connection

```bash
cd "Project Imp2/backend"
npx prisma studio
```

This will open Prisma Studio. Check if:
- Database is accessible
- `users` table exists
- There are any existing users

### 4. Test Login Endpoint Directly

Using curl or Postman:

```bash
# Test with a demo account (if seeded)
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@mycleancity.com","password":"admin123"}'
```

**Expected Response (Success):**
```json
{
  "message": "Login successful",
  "user": {
    "id": "...",
    "email": "admin@mycleancity.com",
    "name": "Admin User",
    "role": "ADMIN",
    "points": 0
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Expected Response (Failure):**
```json
{
  "error": "Invalid credentials",
  "message": "Email or password is incorrect"
}
```

### 5. Check Frontend Console

1. Open browser DevTools (F12)
2. Go to Console tab
3. Try to login
4. Look for errors like:
   - `Network Error` → Backend not running
   - `CORS Error` → CORS misconfiguration
   - `401 Unauthorized` → Wrong credentials
   - `500 Internal Server Error` → Backend error

### 6. Check Network Tab

1. Open DevTools → Network tab
2. Try to login
3. Find the `login` request
4. Check:
   - Request URL: Should be `http://localhost:5000/api/auth/login`
   - Request Method: POST
   - Status Code: 200 (success) or error code
   - Response: Check the response body

## Common Issues and Fixes

### Issue 1: "Network Error" or "ERR_CONNECTION_REFUSED"

**Cause:** Backend is not running

**Fix:**
```bash
cd "Project Imp2/backend"
npm run dev
```

### Issue 2: "CORS Error"

**Cause:** Frontend URL not allowed in backend CORS config

**Fix:** Check `backend/.env`:
```env
FRONTEND_URL="http://localhost:3000"
```

And verify `backend/src/server.js` has:
```javascript
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
```

### Issue 3: "Invalid credentials" but credentials are correct

**Cause:** No users in database

**Fix:** Seed the database:
```bash
cd "Project Imp2/backend"
npm run seed
```

### Issue 4: Database connection error

**Cause:** PostgreSQL not running or wrong credentials

**Fix:**
1. Start PostgreSQL service
2. Check `backend/.env` DATABASE_URL:
```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/mycleancity?schema=public"
```
3. Run migrations:
```bash
npm run migrate
```

### Issue 5: "JWT_SECRET is not defined"

**Cause:** Missing environment variable

**Fix:** Check `backend/.env` has:
```env
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production-mycleancity-2024"
JWT_EXPIRES_IN="24h"
```

### Issue 6: Mock User in AuthContext

**Cause:** AuthContext has a hardcoded demo user

**Fix:** The AuthContext currently has this code:
```javascript
const [user, setUser] = useState({
  id: 'demo-user-123',
  email: 'demo@mycleancity.com',
  name: 'Demo User',
  role: 'CITIZEN',
  points: 150,
  createdAt: new Date().toISOString()
});
```

This is for UI exploration. The actual login should override this.

## Testing Checklist

- [ ] Backend server is running on port 5000
- [ ] Health check endpoint returns OK
- [ ] Database is accessible via Prisma Studio
- [ ] Can test login endpoint with curl/Postman
- [ ] Frontend can reach backend (no CORS errors)
- [ ] Users exist in database (or seed data)
- [ ] JWT_SECRET is configured
- [ ] Browser console shows no errors
- [ ] Network tab shows successful API calls

## Quick Test Script

Run this to test the backend:

```bash
cd "Project Imp2/backend"
node test-api.js
```

Update the credentials in `test-api.js` first:
```javascript
const TEST_CREDENTIALS = {
  admin: {
    email: 'admin@mycleancity.com',  // Update with your admin email
    password: 'admin123'              // Update with your admin password
  },
  citizen: {
    email: 'citizen@example.com',     // Update with your citizen email
    password: 'citizen123'            // Update with your citizen password
  }
};
```

## Create Test Users Manually

If you don't have any users, create them via Prisma Studio or SQL:

### Via Prisma Studio:
```bash
cd "Project Imp2/backend"
npx prisma studio
```

1. Go to `users` table
2. Click "Add record"
3. Fill in:
   - email: `admin@test.com`
   - password: (hash of `admin123` - see below)
   - name: `Admin User`
   - role: `ADMIN`
   - isActive: `true`

### Generate Password Hash:

Create a file `backend/hash-password.js`:
```javascript
const bcrypt = require('bcryptjs');

const password = process.argv[2] || 'admin123';
const hash = bcrypt.hashSync(password, 12);

console.log('Password:', password);
console.log('Hash:', hash);
```

Run:
```bash
node hash-password.js admin123
```

Copy the hash and use it in Prisma Studio.

## Still Not Working?

Provide these details:
1. Backend console output (any errors?)
2. Browser console errors
3. Network tab screenshot showing the failed request
4. Response from `curl http://localhost:5000/api/health`
5. Output from `node test-api.js`
