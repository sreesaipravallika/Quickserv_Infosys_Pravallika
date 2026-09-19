# Module 3: Service Provider Module - Testing Guide

## 🚀 Quick Start

Both servers are now running:
- **Backend:** http://localhost:8080
- **Frontend:** http://localhost:5173

---

## ✅ Test Scenarios

### 1. Test Provider Registration with New Fields

#### Steps:
1. Open http://localhost:5173/register
2. Select "Provider" role
3. Fill in all fields including:
   - Name: "Test Provider"
   - Email: "provider@test.com"
   - Business Name: "Test Plumbing Services"
   - Service Categories: Add "Plumbing"
   - Service Locations: Add "Bangalore"
   - Phone: "9876543210"
   - **Years of Experience: "5"** ⭐ NEW
   - **Service Charge (₹): "500"** ⭐ NEW
   - Password: "Test123@"
   - Confirm Password: "Test123@"
4. Click "Create Account"

#### Expected Result:
- ✅ Registration successful
- ✅ Redirected to Provider Dashboard
- ✅ Experience and Service Charge saved in database

---

### 2. Test Provider Dashboard Display

#### Steps:
1. After registration, you should be on the Provider Dashboard
2. Look at the "Business Info" section

#### Expected Result:
You should see info cards displaying:
- 🏢 Business Name
- 🛠️ Service Category
- 📍 Service Area
- 📞 Phone
- ⭐ **Experience: "5 years"** ⭐ NEW
- 💰 **Service Charge: "₹500"** ⭐ NEW

---

### 3. Test Provider API Endpoints

#### A. Get Providers by Category
```bash
# Using curl
curl http://localhost:8080/api/provider/byCategory/plumbing

# Using browser
http://localhost:8080/api/provider/byCategory/plumbing
```

**Expected Response:**
```json
{
  "category": "plumbing",
  "count": 1,
  "providers": [
    {
      "id": 1,
      "name": "Test Provider",
      "email": "provider@test.com",
      "phone": "9876543210",
      "business_name": "Test Plumbing Services",
      "service_category": "Plumbing",
      "location": "Bangalore",
      "experience": 5,
      "service_charge": 500,
      "is_available": true,
      "average_rating": 0,
      "total_reviews": 0,
      "created_at": "2024-..."
    }
  ]
}
```

#### B. Get Providers by Location
```bash
curl http://localhost:8080/api/provider/byLocation/bangalore
```

**Expected Response:**
```json
{
  "location": "bangalore",
  "count": 1,
  "providers": [...]
}
```

#### C. Get All Providers with Filters
```bash
# All providers
curl http://localhost:8080/api/providers

# Filter by category
curl http://localhost:8080/api/providers?category=plumbing

# Filter by location
curl http://localhost:8080/api/providers?location=bangalore

# Filter by availability
curl http://localhost:8080/api/providers?available=true

# Combine filters
curl "http://localhost:8080/api/providers?category=plumbing&location=bangalore&available=true"
```

#### D. Get Single Provider Details
```bash
curl http://localhost:8080/api/provider/1
```

**Expected Response:**
```json
{
  "id": 1,
  "name": "Test Provider",
  "email": "provider@test.com",
  "phone": "9876543210",
  "business_name": "Test Plumbing Services",
  "service_category": "Plumbing",
  "location": "Bangalore",
  "experience": 5,
  "service_charge": 500,
  "is_available": true,
  "is_blocked": false,
  "average_rating": 0,
  "total_reviews": 0,
  "created_at": "2024-...",
  "reviews": 0
}
```

#### E. Update Provider Profile
```bash
# First login to get token
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"provider@test.com","password":"Test123@"}'

# Use the token from response
curl -X PUT http://localhost:8080/api/provider/1 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "experience": 6,
    "serviceCharge": 600,
    "isAvailable": true
  }'
```

**Expected Response:**
```json
{
  "message": "Provider profile updated successfully",
  "provider": {
    "id": 1,
    "name": "Test Provider",
    "business_name": "Test Plumbing Services",
    "service_category": "Plumbing",
    "location": "Bangalore",
    "experience": 6,
    "service_charge": 600,
    "is_available": true
  }
}
```

---

### 4. Test Database Persistence

#### Steps:
1. Register a provider with experience and service charge
2. Logout
3. Login again
4. Check if experience and service charge are still displayed

#### Expected Result:
- ✅ Data persists across sessions
- ✅ Experience and service charge visible after re-login

---

### 5. Test Optional Fields

#### Steps:
1. Register a new provider WITHOUT entering experience and service charge
2. Complete registration
3. Check Provider Dashboard

#### Expected Result:
- ✅ Registration successful without optional fields
- ✅ Experience and Service Charge cards NOT displayed (conditional rendering)
- ✅ Other info cards display normally

---

### 6. Test Field Validation

#### Test Invalid Experience:
1. Go to registration
2. Select Provider role
3. Enter "abc" in Experience field
4. Try to submit

**Expected:** Error message "Experience must be a number."

#### Test Invalid Service Charge:
1. Enter "xyz" in Service Charge field
2. Try to submit

**Expected:** Error message "Service charge must be a number."

---

## 🔍 Database Verification

### Check Database Console
1. Open http://localhost:8080/db-console
2. Run query:
```sql
SELECT * FROM users WHERE role = 'provider'
```

### Expected Columns:
- id
- name
- email
- password
- role
- phone
- location
- business_name
- service_category
- **experience** ⭐ NEW
- **service_charge** ⭐ NEW
- is_available
- is_blocked
- average_rating
- total_reviews
- created_at

---

## 📊 API Testing with Postman/Thunder Client

### Collection Setup

#### 1. Register Provider
```
POST http://localhost:8080/api/auth/register/provider
Content-Type: application/json

{
  "name": "John Plumber",
  "email": "john@plumbing.com",
  "businessName": "John's Expert Plumbing",
  "serviceCategory": "Plumbing",
  "location": "Bangalore, Koramangala",
  "phone": "9876543210",
  "password": "Secure123@",
  "experience": 8,
  "serviceCharge": 750
}
```

#### 2. Login
```
POST http://localhost:8080/api/auth/login
Content-Type: application/json

{
  "email": "john@plumbing.com",
  "password": "Secure123@"
}
```

#### 3. Get Provider by Category
```
GET http://localhost:8080/api/provider/byCategory/plumbing
```

#### 4. Get Provider by Location
```
GET http://localhost:8080/api/provider/byLocation/bangalore
```

#### 5. Get All Providers
```
GET http://localhost:8080/api/providers
```

#### 6. Get Single Provider
```
GET http://localhost:8080/api/provider/1
```

#### 7. Update Provider
```
PUT http://localhost:8080/api/provider/1
Authorization: Bearer {token}
Content-Type: application/json

{
  "experience": 9,
  "serviceCharge": 800,
  "businessName": "John's Premium Plumbing",
  "isAvailable": true
}
```

---

## ✅ Success Criteria

Module 3 is working correctly if:

1. ✅ Provider registration accepts experience and serviceCharge
2. ✅ Both fields are optional (registration works without them)
3. ✅ Numeric validation works for both fields
4. ✅ Provider Dashboard displays experience and service charge
5. ✅ GET /api/provider/byCategory/:categoryId returns providers
6. ✅ GET /api/provider/byLocation/:location returns providers
7. ✅ GET /api/providers supports filtering
8. ✅ GET /api/provider/:id returns single provider details
9. ✅ PUT /api/provider/:id updates provider profile
10. ✅ Data persists in database.json
11. ✅ Backend startup shows new provider endpoints

---

## 🐛 Troubleshooting

### Issue: Experience/Service Charge not saving
**Solution:** Check backend/database.json to ensure fields are present in the users table

### Issue: Fields not displaying on dashboard
**Solution:** Ensure provider has experience/serviceCharge values in database

### Issue: API returns 404
**Solution:** Verify backend server is running on port 8080

### Issue: Validation not working
**Solution:** Check browser console for errors, ensure Register.tsx has latest changes

---

## 📝 Test Checklist

- [ ] Provider registration with experience and service charge
- [ ] Provider registration without optional fields
- [ ] Experience field validation (numeric only)
- [ ] Service charge field validation (numeric only)
- [ ] Dashboard displays experience
- [ ] Dashboard displays service charge
- [ ] GET /api/provider/byCategory/:categoryId
- [ ] GET /api/provider/byLocation/:location
- [ ] GET /api/providers (no filters)
- [ ] GET /api/providers?category=X
- [ ] GET /api/providers?location=X
- [ ] GET /api/providers?available=true
- [ ] GET /api/providers (combined filters)
- [ ] GET /api/provider/:id
- [ ] PUT /api/provider/:id
- [ ] Data persistence after logout/login
- [ ] Database console shows new fields

---

**Status:** Ready for Testing ✅
**Backend:** http://localhost:8080
**Frontend:** http://localhost:5173
**Database Console:** http://localhost:8080/db-console
