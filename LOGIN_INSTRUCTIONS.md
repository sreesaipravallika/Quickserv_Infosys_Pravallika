# Login Instructions ✅

## Working Test Account
I've verified that the backend is working correctly! Use these credentials:

### Test Account Credentials
- **Email:** `test@example.com`
- **Password:** `Test123@`

## How to Login

### Step 1: Open the Application
Go to: http://localhost:5173

### Step 2: You Should See
- Login page with email and password fields
- "Welcome back!" heading
- "Sign in to your QuickServIndia account" subtitle

### Step 3: Enter Credentials
1. **Email field:** Type `test@example.com`
2. **Password field:** Type `Test123@`
3. Click the **"Login →"** button

### Step 4: After Successful Login
You will be redirected to the dashboard at:
```
http://localhost:5173/dashboard
```

## Other Existing Accounts

If you want to use your own account, here are the existing users in the database:

### Customer Accounts
1. **Email:** sreesaipravallika26@gmail.com
   - **Name:** Sree Sai Pravallika.B
   - **Location:** Hyd
   - **Note:** Password is hashed, you need to know the original password

2. **Email:** deepika123@gmail.com
   - **Name:** Deepika
   - **Location:** Hyd

3. **Email:** sreesaipravallika133@gmail.com
   - **Name:** Sree Sai Pravallika.B
   - **Location:** Hyderabad

### Provider Account
- **Email:** deepika12@gmail.com
- **Name:** Deepika.P
- **Business:** Deepika Salon
- **Services:** Spa, HairCut
- **Location:** Telangana, Andhra Pradesh, Kerala

## Troubleshooting

### Issue 1: "Invalid email or password" Error
**Possible Causes:**
- Incorrect email or password
- Extra spaces in email/password
- Caps Lock is ON

**Solution:**
1. Make sure you're typing exactly: `test@example.com`
2. Make sure password is exactly: `Test123@` (capital T, @ at end)
3. Check if Caps Lock is OFF
4. Try copying and pasting the credentials

### Issue 2: "Unable to connect to server" Error
**Possible Causes:**
- Backend server is not running
- Backend is running on wrong port

**Solution:**
1. Check if backend is running in terminal
2. You should see: "🚀 Server running on http://localhost:8080"
3. If not running, start it:
   ```bash
   cd backend
   npm run dev
   ```

### Issue 3: Page Stays on Login After Clicking
**Possible Causes:**
- JavaScript error in console
- Network request failed

**Solution:**
1. Open browser DevTools (F12)
2. Go to Console tab
3. Look for any red errors
4. Go to Network tab
5. Try logging in again
6. Check if `/api/auth/login` request appears
7. Click on it to see the response

### Issue 4: Blank Page After Login
**Possible Causes:**
- Dashboard component error
- Protected route issue

**Solution:**
1. We've already fixed this with DashboardTest
2. Hard refresh: Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac)
3. Clear browser cache
4. Try logging in again

## Create New Account

If you want to create a new account:

### Step 1: Go to Register Page
Click "Register here" link on login page, or go to:
```
http://localhost:5173/register
```

### Step 2: Choose Account Type
- **Customer** - For booking services
- **Provider** - For offering services
- **Admin** - For system administration (requires admin key)

### Step 3: Fill in Details
**For Customer:**
- Full Name
- Email
- Phone (10 digits)
- Password (min 6 characters)
- Location

**For Provider:**
- Full Name
- Business Name
- Service Category
- Location
- Email
- Phone (10 digits)
- Password (min 6 characters)

### Step 4: Submit
Click "Register" button and you'll be redirected to login page

## Backend API Status

I've tested the backend and confirmed:
- ✅ Backend is running on port 8080
- ✅ Login endpoint is working: `/api/auth/login`
- ✅ Test account exists and can login
- ✅ JWT token is generated successfully
- ✅ User data is returned correctly

## Quick Test Commands

### Test Backend Health
```bash
curl http://localhost:8080/api/health
```

### Test Login (PowerShell)
```powershell
Invoke-WebRequest -Uri "http://localhost:8080/api/auth/login" -Method POST -ContentType "application/json" -Body '{"email":"test@example.com","password":"Test123@"}'
```

### Test Login (Bash/Git Bash)
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Test123@"}'
```

## What Happens During Login

1. **Frontend sends request** to `/api/auth/login` with email and password
2. **Backend verifies** credentials against database
3. **Backend generates** JWT token if credentials are valid
4. **Backend returns** token + user data
5. **Frontend stores** token and user data in localStorage
6. **Frontend redirects** to appropriate dashboard based on role:
   - Customer → `/dashboard`
   - Provider → `/provider-dashboard`
   - Admin → `/admin-dashboard`

## Expected Response

When login is successful, you should see this in Network tab:

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "id": 9,
  "name": "Test User",
  "email": "test@example.com",
  "role": "customer"
}
```

## Next Steps After Login

Once logged in, you can:
1. **Browse Services** - View all available services
2. **Book Services** - Select and book services
3. **View Wallet** - Check balance and add money
4. **View Bookings** - See your booking history
5. **Write Reviews** - Rate and review completed services
6. **Update Profile** - Change your information

---

**Status:** ✅ Backend verified working, test account ready!

**Test Credentials:**
- Email: `test@example.com`
- Password: `Test123@`

Try logging in now! 🚀
