# Quick Fix Guide: Complaint Visibility Issue

## 🔧 What Was Fixed

The issue was in the backend controllers where incorrect Prisma relation names were being used:
- **Wrong:** `beforeImages` and `afterImages`
- **Correct:** `beforeAfterImages`

This caused the API to fail when fetching complaints, preventing them from appearing on the admin dashboard.

## ✅ Files Modified

1. `backend/src/controllers/complaintController.js` - Fixed 2 occurrences
2. `backend/src/controllers/adminController.js` - Fixed 1 occurrence
3. Regenerated Prisma Client

## 🚀 Steps to Apply the Fix

### Step 1: Ensure Backend is Updated
The fixes have already been applied to your code. Just restart the backend:

```bash
cd "Project Imp2/backend"
npm run dev
```

### Step 2: Verify the Fix (Optional)
Run the test script to verify all endpoints are working:

```bash
cd "Project Imp2/backend"
node test-api.js
```

**Note:** Update the test credentials in `test-api.js` if needed:
```javascript
const TEST_CREDENTIALS = {
  admin: {
    email: 'your-admin@email.com',
    password: 'your-admin-password'
  },
  citizen: {
    email: 'your-citizen@email.com',
    password: 'your-citizen-password'
  }
};
```

### Step 3: Test the Complete Flow

#### A. Submit a Complaint (as Citizen)
1. Login as a citizen
2. Go to "Submit Complaint"
3. Upload an image showing garbage
4. Select location on the map
5. Enter title and description
6. Click Submit
7. ✅ You should see: "Complaint submitted successfully" + points earned

#### B. View on Admin Dashboard
1. Logout and login as admin
2. Go to Admin Dashboard
3. ✅ You should now see:
   - Updated "Pending Complaints" count
   - The new complaint in "Recent Complaints" list
   - Complaint marker on the map

#### C. Assign Worker
1. Click "Assign Worker" on the pending complaint
2. Select a worker from the dropdown
3. Click "Assign"
4. ✅ You should see: "Worker assigned successfully"
5. ✅ Complaint status changes to "ASSIGNED"

## 🐛 Troubleshooting

### Issue: Backend won't start
```bash
cd "Project Imp2/backend"
npm install
npm run generate
npm run dev
```

### Issue: "Prisma Client not found" error
```bash
cd "Project Imp2/backend"
npm run generate
```

### Issue: Database connection error
1. Check if PostgreSQL is running
2. Verify `.env` file has correct `DATABASE_URL`
3. Run migrations if needed:
```bash
npm run migrate
```

### Issue: Complaints still not showing
1. Open browser DevTools (F12)
2. Go to Network tab
3. Try loading admin dashboard
4. Check if API calls are returning 200 status
5. Look for any error messages in:
   - Browser console
   - Backend terminal logs

### Issue: "Invalid token" or "Unauthorized" errors
1. Logout and login again
2. Clear browser localStorage:
```javascript
// In browser console:
localStorage.clear();
```
3. Login again with correct credentials

## 📊 Expected API Responses

### GET /api/admin/analytics
```json
{
  "overview": {
    "totalComplaints": 10,
    "pendingComplaints": 3,
    "inProgressComplaints": 2,
    "resolvedComplaints": 5,
    "rejectedComplaints": 0,
    "totalUsers": 15,
    "totalWorkers": 5,
    "resolutionRate": 50.0,
    "avgResolutionTime": 2.5
  },
  "recentComplaints": [...],
  "topCitizens": [...],
  "workerPerformance": [...]
}
```

### GET /api/complaints (Admin view)
```json
{
  "complaints": [
    {
      "id": "...",
      "title": "Garbage pile on Main Street",
      "description": "...",
      "status": "PENDING",
      "citizen": {
        "id": "...",
        "name": "John Doe",
        "email": "john@example.com"
      },
      "workerAssignment": null,
      "beforeAfterImages": [],
      "createdAt": "2026-03-13T10:30:00Z"
    }
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 1,
    "totalCount": 1,
    "hasNext": false,
    "hasPrev": false
  }
}
```

## 🎯 Key Points

1. **The fix is already applied** - Just restart your backend
2. **No database changes needed** - Schema was already correct
3. **No frontend changes needed** - Frontend code was correct
4. **Test with real data** - Submit a new complaint to verify

## 📝 What Changed Technically

### Before (Broken):
```javascript
// In complaintController.js
include: {
  beforeImages: true,  // ❌ This relation doesn't exist
  afterImages: true    // ❌ This relation doesn't exist
}
```

### After (Fixed):
```javascript
// In complaintController.js
include: {
  beforeAfterImages: true  // ✅ Correct relation name
}
```

This matches the Prisma schema:
```prisma
model Complaint {
  // ...
  beforeAfterImages BeforeAfterImage[]  // ← This is the actual relation name
}
```

## ✨ Verification Checklist

- [ ] Backend starts without errors
- [ ] Can login as citizen
- [ ] Can submit a complaint
- [ ] Can login as admin
- [ ] Admin dashboard loads
- [ ] Pending complaints count is correct
- [ ] Recent complaints list shows new complaint
- [ ] Can assign worker to complaint
- [ ] Complaint status updates correctly

## 🆘 Still Having Issues?

If you're still experiencing problems:

1. **Check Backend Logs**: Look for any error messages in the terminal where backend is running
2. **Check Browser Console**: Press F12 and look for JavaScript errors
3. **Verify Database**: Use Prisma Studio to check if complaints exist:
   ```bash
   cd "Project Imp2/backend"
   npx prisma studio
   ```
4. **Check Network Requests**: In DevTools Network tab, verify API calls are successful (200 status)

## 📞 Need More Help?

Provide these details:
- Error messages from backend logs
- Error messages from browser console
- Network request/response from DevTools
- Which step in the flow is failing
