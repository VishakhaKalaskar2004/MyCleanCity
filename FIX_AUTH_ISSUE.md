# Fix Authentication Issues - Quick Guide

## Problem: Login and Signup Not Working

## Most Likely Causes

1. **Backend server not running**
2. **Database not seeded with users**
3. **Database connection issues**
4. **CORS errors**

## Quick Fix Steps

### Step 1: Start Backend Server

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

**If you see errors:**
- "Port 5000 already in use" → Kill the existing process or change port
- "Cannot connect to database" → Go to Step 2
- "Module not found" → Run `npm install`

### Step 2: Check Database Connection

```bash
cd "Project Imp2/backend"
npx prisma studio
```

This will open Prisma Studio in your browser. If it opens successfully, your database connection is working.

**If it fails:**
1. Make sure PostgreSQL is running
2. Check your `.env` file has correct DATABASE_URL
3. Try running migrations:
```bash
npm run migrate
```

### Step 3: Seed Database with Test Users

```bash
cd "Project Imp2/backend"
npm run seed
```

**Expected output:**
```
🌱 Starting database seed...
✅ Admin user created: admin@mycleancity.com
✅ Created 3 worker accounts
✅ Created 5 citizen accounts
✅ Created 5 sample complaints
🎉 Database seeded successfully!

📋 Test Accounts:
Admin: admin@mycleancity.com / admin123
Worker: worker1@mycleancity.com / worker123
Citizen: citizen1@example.com / citizen123
```

### Step 4: Test Login

Now try logging in with these credentials:

**Admin Account:**
- Email: `admin@mycleancity.com`
- Password: `admin123`

**Worker Account:**
- Email: `worker1@mycleancity.com`
- Password: `worker123`

**Citizen Account:**
- Email: `citizen1@example.com`
- Password: `citizen123`

### Step 5: Start Frontend

```bash
cd "Project Imp2/frontend"
npm start
```

Navigate to `http://localhost:3000/login` and try logging in.

## Still Not Working?

### Check Backend Health

Open browser and go to: `http://localhost:5000/api/health`

**Expected response:**
```json
{
  "status": "OK",
  "timestamp": "2026-03-13T...",
  "environment": "development"
}
```

If you don't see this, backend is not running properly.

### Check Browser Console

1. Open DevTools (F12)
2. Go to Console tab
3. Try to login
4. Look for errors:

**Common Errors:**

1. **"Network Error"** or **"ERR_CONNECTION_REFUSED"**
   - Backend is not running
   - Fix: Start backend with `npm run dev`

2. **"CORS policy"** error
   - CORS misconfiguration
   - Fix: Check `backend/.env` has `FRONTEND_URL="http://localhost:3000"`

3. **"401 Unauthorized"** or **"Invalid credentials"**
   - Wrong email/password OR no users in database
   - Fix: Run `npm run seed` to create test users

4. **"500 Internal Server Error"**
   - Backend error (check backend console for details)
   - Could be database connection issue

### Test Backend Directly

Use the test script:

```bash
cd "Project Imp2/backend"
node test-api.js
```

**Before running, update credentials in `test-api.js`:**
```javascript
const TEST_CREDENTIALS = {
  admin: {
    email: 'admin@mycleancity.com',
    password: 'admin123'
  },
  citizen: {
    email: 'citizen1@example.com',
    password: 'citizen123'
  }
};
```

This will test all API endpoints and show you exactly what's failing.

## Manual Database Check

If seeding fails, check if users exist:

```bash
cd "Project Imp2/backend"
npx prisma studio
```

1. Open the `users` table
2. Check if there are any users
3. If empty, try seeding again or create users manually

## Create User Manually (If Seeding Fails)

### Option 1: Using Prisma Studio

1. Open Prisma Studio: `npx prisma studio`
2. Go to `users` table
3. Click "Add record"
4. Fill in:
   - email: `test@test.com`
   - password: Use hash generator (see below)
   - name: `Test User`
   - role: `CITIZEN`
   - isActive: `true`
   - points: `0`

### Option 2: Generate Password Hash

```bash
cd "Project Imp2/backend"
node hash-password.js admin123
```

This will output a hash you can use in Prisma Studio.

## Environment Variables Check

Make sure `backend/.env` has all required variables:

```env
# Database
DATABASE_URL="postgresql://postgres:your_password@localhost:5432/mycleancity?schema=public"

# JWT
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production-mycleancity-2024"
JWT_EXPIRES_IN="24h"

# Server
PORT=5000
NODE_ENV="development"

# CORS
FRONTEND_URL="http://localhost:3000"
```

## Complete Reset (Nuclear Option)

If nothing works, try a complete reset:

```bash
# 1. Stop all servers (Ctrl+C in terminals)

# 2. Reset database
cd "Project Imp2/backend"
npx prisma migrate reset

# 3. Run migrations
npm run migrate

# 4. Generate Prisma Client
npm run generate

# 5. Seed database
npm run seed

# 6. Start backend
npm run dev

# 7. In new terminal, start frontend
cd "Project Imp2/frontend"
npm start
```

## Verification Checklist

After following the steps above, verify:

- [ ] Backend running on port 5000
- [ ] Can access `http://localhost:5000/api/health`
- [ ] Database has users (check Prisma Studio)
- [ ] Frontend running on port 3000
- [ ] Can see login page at `http://localhost:3000/login`
- [ ] No CORS errors in browser console
- [ ] Can login with test credentials

## Test Credentials Summary

After seeding, use these accounts:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@mycleancity.com | admin123 |
| Worker | worker1@mycleancity.com | worker123 |
| Citizen | citizen1@example.com | citizen123 |

## Need More Help?

If you're still having issues, provide:

1. **Backend console output** (copy the entire output)
2. **Browser console errors** (screenshot or copy)
3. **Network tab** (screenshot of failed request)
4. **Output from:** `node test-api.js`
5. **Database check:** Does Prisma Studio show any users?

## Common PostgreSQL Issues

### PostgreSQL Not Running

**Windows:**
```bash
# Check if running
pg_isready

# Start service
net start postgresql-x64-14
```

**Mac:**
```bash
# Check if running
pg_isready

# Start service
brew services start postgresql
```

**Linux:**
```bash
# Check if running
sudo systemctl status postgresql

# Start service
sudo systemctl start postgresql
```

### Wrong Database Credentials

If you get "authentication failed" errors:

1. Check your PostgreSQL username and password
2. Update `backend/.env` DATABASE_URL with correct credentials
3. Format: `postgresql://USERNAME:PASSWORD@localhost:5432/mycleancity`

### Database Doesn't Exist

```bash
# Create database
createdb mycleancity

# Or using psql
psql -U postgres
CREATE DATABASE mycleancity;
\q
```

Then run migrations:
```bash
cd "Project Imp2/backend"
npm run migrate
```
