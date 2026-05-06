# Session Expired - Quick Fix

## ❌ Error: 401 Unauthorized

This error means your login session has expired.

## ✅ Quick Fix (2 steps)

### Step 1: Clear Browser Data
1. Open browser DevTools (F12 or Right-click → Inspect)
2. Go to **Application** tab (Chrome) or **Storage** tab (Firefox)
3. Click **Cookies** → `http://localhost:3000`
4. Delete the `token` cookie
5. Or simply: **Close and reopen your browser**

### Step 2: Login Again
1. Go to: `http://localhost:3000/login`
2. Login with:
   - **Admin**: `admin@gms.com` / `admin123`
   - **Employee**: `employee@gms.com` / `employee123`

## 🔄 Alternative: Restart Dev Server

Sometimes the dev server needs a restart:

```bash
# Stop the server (Ctrl+C)
# Then restart:
npm run dev
```

## 🛡️ Why This Happens

- JWT tokens expire after 7 days
- Browser cookies can be cleared
- Dev server restarts can invalidate sessions
- This is **normal security behavior**

## ✅ Prevention

To avoid this in the future:
1. **Stay logged in** - tokens last 7 days
2. **Don't clear cookies** while using the app
3. **Bookmark the login page** for quick access

## 🎯 Quick Test

After logging in again, test that everything works:

1. ✅ Dashboard loads
2. ✅ Grievances list shows
3. ✅ Click on a grievance to view details
4. ✅ All pages accessible

## 💡 Pro Tip

Keep the login page open in a separate tab so you can quickly re-login if needed during development.

---

**This is not a bug** - it's the authentication system working correctly! 🔒
