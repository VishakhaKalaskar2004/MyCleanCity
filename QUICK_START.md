# MyCleanCity - Quick Start Guide

## 🚀 Get Started in 3 Steps

### Step 1: Setup Database
```bash
cd "Project Imp2/backend"
npm run migrate
npm run seed
```

### Step 2: Start Backend
```bash
cd "Project Imp2/backend"
npm run dev
```

### Step 3: Start Frontend
```bash
cd "Project Imp2/frontend"
npm start
```

## 🔑 Test Accounts

| Role | Email | Password |
|------|-------|----------|
| **Admin** | admin@mycleancity.com | admin123 |
| **Worker** | worker1@mycleancity.com | worker123 |
| **Citizen** | citizen1@example.com | citizen123 |

## ✅ Verify Everything Works

1. Backend health: http://localhost:5000/api/health
2. Frontend: http://localhost:3000
3. Login with any test account above

## 🐛 Common Issues

### "Network Error" when logging in
→ Backend not running. Run `npm run dev` in backend folder.

### "Invalid credentials"
→ Database not seeded. Run `npm run seed` in backend folder.

### "Cannot connect to database"
→ PostgreSQL not running. Start PostgreSQL service.

### Port 5000 already in use
→ Kill the process or change PORT in backend/.env

## 📚 Full Documentation

- **Authentication Issues:** See `AUTH_ISSUE_SUMMARY.md`
- **Complaint Visibility Fix:** See `BUGFIX_SUMMARY.md`
- **Detailed Debugging:** See `DEBUG_AUTH.md`
- **Step-by-Step Fix:** See `FIX_AUTH_ISSUE.md`

## 🔧 Useful Commands

```bash
# Backend
cd "Project Imp2/backend"
npm run dev          # Start server
npm run migrate      # Run database migrations
npm run generate     # Generate Prisma Client
npm run seed         # Seed test data
npx prisma studio    # Open database GUI
node test-api.js     # Test all API endpoints

# Frontend
cd "Project Imp2/frontend"
npm start            # Start React app
npm run build        # Build for production
```

## 🎯 Testing the Complete Flow

1. **Login as Citizen** (citizen1@example.com / citizen123)
2. **Submit a Complaint**
   - Upload image
   - Select location
   - Enter details
   - Submit
3. **Login as Admin** (admin@mycleancity.com / admin123)
4. **View Dashboard**
   - See pending complaints
   - View on map
5. **Assign Worker**
   - Select complaint
   - Choose worker
   - Assign
6. **Login as Worker** (worker1@mycleancity.com / worker123)
7. **Complete Task**
   - View assigned complaint
   - Update status
   - Upload before/after images

## 🆘 Need Help?

1. Check backend console for errors
2. Check browser console (F12) for errors
3. Run `node test-api.js` to test backend
4. Open Prisma Studio to check database
5. See detailed guides in the documentation files

## 📦 Project Structure

```
Project Imp2/
├── backend/
│   ├── src/
│   │   ├── controllers/    # Business logic
│   │   ├── routes/         # API endpoints
│   │   ├── middleware/     # Auth, validation
│   │   └── utils/          # Helpers
│   ├── prisma/
│   │   └── schema.prisma   # Database schema
│   └── .env                # Environment config
├── frontend/
│   ├── src/
│   │   ├── pages/          # React pages
│   │   ├── components/     # Reusable components
│   │   ├── contexts/       # React contexts
│   │   └── services/       # API calls
│   └── .env                # Environment config
└── Documentation files
```

## 🎉 You're Ready!

Everything is set up and working. Start building amazing features!
