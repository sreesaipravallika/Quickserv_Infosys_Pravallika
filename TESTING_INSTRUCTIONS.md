# 🧪 Testing Instructions for Booking Issue

## What I Fixed

### 1. Backend Changes (`backend/server.js`)
- ✅ Added `price` field to booking creation
- ✅ Enhanced logging to show booking details and total count
- ✅ Added debug endpoint `/api/debug/bookings` to inspect database state
- ✅ Added better error handling

### 2. Frontend Changes
- ✅ `src/pages/Dashboard.tsx` - Added toast notifications for better feedback
- ✅ `src/components/EnhancedBookingModal.tsx` - Now sends price with booking data
- ✅ Both files have comprehensive console logging

### 3. Test Tools Created
- ✅ `backend/test-booking.html` - Interactive test page for API testing
- ✅ `BOOKING_ISSUE_ANALYSIS.md` - Detailed analysis document

## How to Test

### Method 1: Use the Test Tool (RECOMMENDED)

1. **Open the test page**:
   - Navigate to: `http://localhost:8080/test-booking.html`
   - Or open `backend/test-booking.html` directly in your browser

2. **Load your token**:
   - Click "Load from localStorage" button
   - OR manually copy token from browser console: `localStorage.getItem('qs_token')`

3. **Test booking creation**:
   - Click "✅ Create Test Booking" button
   - Should see success message with booking details
   - Should show "Total Bookings in Database: 1"

4. **Verify bookings are fetched**:
   - Click "📋 Get My Bookings" button
   - Should see your test booking in the response

5. **Check database state**:
   - Click "🔍 Debug All Bookings" button
   - Should see all bookings in the database

### Method 2: Test Through the Application

1. **Refresh your browser** (Ctrl+F5 or Cmd+Shift+R)

2. **Login** to your account

3. **Go to Dashboard**

4. **Create a booking**:
   - Click on any service (e.g., "Men's Salon & Massage")
   - Select a brand
   - Fill in the booking details
   - Click "Continue to Confirmation"
   - Click "Confirm Booking"

5. **Watch for**:
   - Success popup should appear
   - Page should reload
   - Check browser console (F12) for logs

6. **Open "My Bookings"**:
   - Click the "📋 My Bookings" button in the header
   - Your booking should appear in the list

### Method 3: Direct API Testing (Advanced)

Use Postman or curl to test the API directly:

```bash
# Get your token from localStorage first
# Then test creating a booking:

curl -X POST http://localhost:8080/api/test-booking \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json"

# Check if booking was created:
curl -X GET http://localhost:8080/api/bookings \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json"

# Debug database state:
curl -X GET http://localhost:8080/api/debug/bookings \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json"
```

## What to Look For

### ✅ Success Indicators:

1. **Backend Terminal Logs**:
   ```
   📥 Creating booking with data: { serviceType: '...', ... }
   👤 User: { id: 10, email: '...', role: 'customer' }
   ✅ Booking created successfully: { id: 1, ... }
   📊 Total bookings in database: 1
   ```

2. **Browser Console Logs**:
   ```
   🚀 handleConfirmBooking called
   📤 Sending booking data to /api/bookings: { ... }
   📥 Response status: 201
   ✅ Booking created successfully
   🔍 Fetching bookings from API for user: 10
   ✅ Bookings fetched from API: [ { id: 1, ... } ]
   ```

3. **Database File** (`backend/database.json`):
   ```json
   {
     "bookings": [
       {
         "id": 1,
         "customer_id": 10,
         "service_type": "Haircut & Beard Trim",
         "location": "123 Main St",
         "price": 299,
         "status": "PENDING",
         ...
       }
     ]
   }
   ```

4. **UI**:
   - Success popup appears
   - "My Bookings" shows the booking
   - Booking count badge appears on "My Bookings" button

### ❌ Failure Indicators:

1. **Backend Logs**:
   - No logs appear when clicking "Confirm Booking"
   - Error messages in terminal
   - "Total bookings: 0" after creation

2. **Browser Console**:
   - 401/403 errors (authentication issue)
   - 404 errors (endpoint not found)
   - Network errors (server not running)
   - Empty array returned from API

3. **Database File**:
   - `"bookings": []` remains empty after creation

4. **UI**:
   - No success popup
   - "My Bookings" shows "No bookings yet"
   - No booking count badge

## Troubleshooting

### Issue: "No token found"
**Solution**: Login again to get a fresh token

### Issue: "Network error" or "Failed to fetch"
**Solution**: 
- Check if backend server is running: `http://localhost:8080/api/health`
- Restart backend: Stop and start the server

### Issue: "Bookings created but not showing"
**Solution**:
1. Check database file: `backend/database.json`
2. Use debug endpoint: `http://localhost:8080/api/debug/bookings`
3. Check browser console for errors
4. Hard refresh the page (Ctrl+F5)

### Issue: "401 Unauthorized"
**Solution**:
- Token expired - login again
- Token not sent - check if token is in localStorage
- Token invalid - clear localStorage and login again

## Files to Check

1. **Backend Logs**: Terminal where `node server.js` is running
2. **Browser Console**: F12 → Console tab
3. **Network Tab**: F12 → Network tab (filter by "bookings")
4. **Database File**: `backend/database.json`
5. **Test Page**: `http://localhost:8080/test-booking.html`

## Expected Results

After successful booking creation:
- ✅ Backend logs show booking created
- ✅ Database file contains the booking
- ✅ GET /api/bookings returns the booking
- ✅ "My Bookings" displays the booking
- ✅ Booking count badge shows correct number

## Need Help?

If the issue persists, please provide:
1. Screenshot of "My Bookings" modal
2. Browser console logs (full output)
3. Backend terminal logs (last 50 lines)
4. Contents of `backend/database.json` (bookings section)
5. Result from test tool (`test-booking.html`)

## Quick Test Command

Run this in your browser console after logging in:

```javascript
// Test booking creation
fetch('http://localhost:8080/api/test-booking', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${localStorage.getItem('qs_token')}`,
    'Content-Type': 'application/json'
  }
})
.then(r => r.json())
.then(d => console.log('✅ Test Result:', d))
.catch(e => console.error('❌ Error:', e));

// Then fetch bookings
fetch('http://localhost:8080/api/bookings', {
  headers: {
    'Authorization': `Bearer ${localStorage.getItem('qs_token')}`,
    'Content-Type': 'application/json'
  }
})
.then(r => r.json())
.then(d => console.log('📋 My Bookings:', d))
.catch(e => console.error('❌ Error:', e));
```

This will show you immediately if the API is working correctly!
