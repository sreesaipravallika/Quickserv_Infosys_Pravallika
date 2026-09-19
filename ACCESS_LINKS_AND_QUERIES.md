# QuickServ Project - Access Links & Queries

## 🚀 PROJECT STATUS: RUNNING ✅

**Last Restarted:** April 23, 2026 at 5:48 PM  
**Both servers freshly restarted and running smoothly!**

---

## 📡 Server Status

### Backend Server ✅
- **URL:** http://localhost:8080
- **Status:** ✅ Running (Fresh Restart)
- **Database:** JSON File (backend/database.json)
- **Console:** http://localhost:8080/db-console
- **Health:** http://localhost:8080/api/health

### Frontend Server ✅
- **URL:** http://localhost:5173
- **Status:** ✅ Running (Fresh Restart)
- **Network:** http://192.168.1.5:5173/
- **Build:** Vite v5.4.19

---

## 🌐 Application Access Links

### Main Application Pages
| Page | URL | Description |
|------|-----|-------------|
| **Home/Login** | http://localhost:5173/login | Login page for all users |
| **Register** | http://localhost:5173/register | Registration for Customer/Provider/Admin |
| **Customer Dashboard** | http://localhost:5173/dashboard | Customer booking dashboard |
| **Provider Dashboard** | http://localhost:5173/provider-dashboard | Provider service management |
| **Admin Dashboard** | http://localhost:5173/admin-dashboard | Admin control panel |
| **My Reviews** | http://localhost:5173/my-reviews | Customer reviews page |
| **💳 Wallet** | http://localhost:5173/wallet | **NEW: Payment & Wallet management** |

### Developer Tools
| Tool | URL | Description |
|------|-----|-------------|
| **Database Console** | http://localhost:8080/db-console | View and query database |
| **API Health Check** | http://localhost:8080/api/health | Check API status |

---

## 🔑 Test Accounts

### Existing Test Account
- **Email:** test@example.com
- **Password:** Test123@
- **Role:** Customer

### Create New Accounts
Go to http://localhost:5173/register and select your role:
- **Customer** - Book services
- **Provider** - Offer services (NEW: with experience & service charge fields)
- **Admin** - Manage platform (requires admin key from .env)

---

## 🆕 Module 3 Improvements - NEW FEATURES

### Provider Registration Now Includes:
1. **Years of Experience** (Optional) - Number field
2. **Service Charge (₹)** (Optional) - Number field

### 💳🔔 LATEST ADDITIONS - Payment & Real-time Features:
1. **Payment Integration** - Razorpay payment gateway
2. **Wallet System** - Digital wallet with top-up functionality
3. **Real-time Notifications** - Live booking updates via Socket.io
4. **Notification Center** - Bell icon with unread count
5. **Payment History** - Complete transaction tracking
6. **Live Chat** - Real-time customer-provider messaging

### Test the New Payment Features:
1. **Create Booking** → Book any service
2. **Confirm Booking** → Status changes to "CONFIRMED"
3. **Pay Now** → Click "💳 Pay Now" button
4. **Test Payment** → Use card: `4111 1111 1111 1111`
5. **Real-time Updates** → Instant notifications appear
6. **Check Wallet** → Visit http://localhost:5173/wallet

### Test the Real-time Features:
1. **Open Two Windows** → Customer & Provider dashboards
2. **Create Booking** → Both receive real-time notifications
3. **Change Status** → Instant updates across windows
4. **Notification Center** → Click bell icon (🔔) to see all notifications

---

## � API Endpoints

### Authentication Endpoints
```bash
POST http://localhost:8080/api/auth/register/customer
POST http://localhost:8080/api/auth/register/provider
POST http://localhost:8080/api/auth/register/admin
POST http://localhost:8080/api/auth/login
GET  http://localhost:8080/api/users/me
```

### Booking Endpoints
```bash
POST http://localhost:8080/api/booking/create
GET  http://localhost:8080/api/booking/customer/:id
GET  http://localhost:8080/api/booking/provider/:id
PUT  http://localhost:8080/api/booking/status/:bookingId
GET  http://localhost:8080/api/bookings
POST http://localhost:8080/api/bookings
```

### � Provider Module Endpoints (NEW - Module 3)
```bash
# Get providers by category
GET  http://localhost:8080/api/provider/byCategory/:categoryId
Example: http://localhost:8080/api/provider/byCategory/plumbing

# Get providers by location
GET  http://localhost:8080/api/provider/byLocation/:location
Example: http://localhost:8080/api/provider/byLocation/bangalore

# Get all providers with optional filters
GET  http://localhost:8080/api/providers
GET  http://localhost:8080/api/providers?category=plumbing
GET  http://localhost:8080/api/providers?location=bangalore
GET  http://localhost:8080/api/providers?available=true
GET  http://localhost:8080/api/providers?category=plumbing&location=bangalore

# Get single provider details
GET  http://localhost:8080/api/provider/:id
Example: http://localhost:8080/api/provider/1

# Update provider profile (requires authentication)
PUT  http://localhost:8080/api/provider/:id

# Toggle provider availability
PUT  http://localhost:8080/api/provider/availability
```

### Review Endpoints
```bash
POST   http://localhost:8080/api/reviews
GET    http://localhost:8080/api/reviews/provider/:providerId
GET    http://localhost:8080/api/reviews/customer/:customerId
GET    http://localhost:8080/api/reviews (admin only)
PUT    http://localhost:8080/api/reviews/:reviewId
DELETE http://localhost:8080/api/reviews/:reviewId
PUT    http://localhost:8080/api/reviews/:reviewId/flag (admin only)
GET    http://localhost:8080/api/providers/:providerId/rating
```

### Other Endpoints
```bash
GET http://localhost:8080/api/health
GET http://localhost:8080/api/stats (admin only)
GET http://localhost:8080/api/users (admin only)
GET http://localhost:8080/api/users/role/:role (admin only)
```

---

## 🧪 Sample API Queries

### 1. Register a Provider with Experience & Service Charge
```bash
curl -X POST http://localhost:8080/api/auth/register/provider \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Plumber",
    "email": "john@plumbing.com",
    "businessName": "John Expert Plumbing",
    "serviceCategory": "Plumbing",
    "location": "Bangalore, Koramangala",
    "phone": "9876543210",
    "password": "Secure123@",
    "experience": 8,
    "serviceCharge": 750
  }'
```

### 2. Login
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@plumbing.com",
    "password": "Secure123@"
  }'
```

### 3. Get Providers by Category
```bash
curl http://localhost:8080/api/provider/byCategory/plumbing
```

### 4. Get Providers by Location
```bash
curl http://localhost:8080/api/provider/byLocation/bangalore
```

### 5. Get All Available Providers
```bash
curl "http://localhost:8080/api/providers?available=true"
```

### 6. Get Provider Details
```bash
curl http://localhost:8080/api/provider/1
```

### 7. Update Provider Profile (requires token)
```bash
curl -X PUT http://localhost:8080/api/provider/1 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "experience": 9,
    "serviceCharge": 800,
    "isAvailable": true
  }'
```

### 8. Create a Booking
```bash
curl -X POST http://localhost:8080/api/booking/create \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "providerId": 1,
    "serviceType": "Plumbing",
    "location": "Bangalore",
    "bookingDate": "2024-04-18",
    "serviceDate": "2024-04-20",
    "time": "10:00 AM",
    "description": "Fix kitchen sink"
  }'
```

### 9. Create a Review
```bash
curl -X POST http://localhost:8080/api/reviews \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "bookingId": 1,
    "providerId": 1,
    "rating": 5,
    "comment": "Excellent service!"
  }'
```

---

## �️ Database Console Queries

Access: http://localhost:8080/db-console

### View All Users
```sql
SELECT * FROM users
```

### View All Providers
```sql
SELECT * FROM users WHERE role = 'provider'
```

### View Providers with Experience
```sql
SELECT name, business_name, service_category, experience, service_charge 
FROM users 
WHERE role = 'provider' AND experience IS NOT NULL
```

### View All Bookings
```sql
SELECT * FROM bookings
```

### View Pending Bookings
```sql
SELECT * FROM bookings WHERE status = 'PENDING'
```

### View All Reviews
```sql
SELECT * FROM reviews
```

### Count Users by Role
```sql
SELECT COUNT(*) FROM users WHERE role = 'customer'
SELECT COUNT(*) FROM users WHERE role = 'provider'
SELECT COUNT(*) FROM users WHERE role = 'admin'
```

---

## 📁 Project Structure

```
QuickServ_Pravallika/
├── backend/
│   ├── server.js           # Express server with all APIs
│   ├── database.js         # JSON database handler
│   ├── database.json       # Data storage
│   ├── db-console.html     # Database console UI
│   └── .env               # Environment variables
├── src/
│   ├── pages/
│   │   ├── Login.tsx
│   │   ├── Register.tsx    # Updated with experience & service charge
│   │   ├── Dashboard.tsx
│   │   ├── ProviderDashboard.tsx  # Updated to display new fields
│   │   └── AdminDashboard.tsx
│   ├── lib/
│   │   ├── auth.ts        # Updated Provider interface
│   │   └── api.ts         # Updated API types
│   └── components/
│       ├── ReviewModal.tsx
│       ├── ReviewsList.tsx
│       └── RatingSummary.tsx
└── Documentation/
    ├── MODULE_3_IMPROVEMENTS.md
    ├── MODULE_3_TESTING_GUIDE.md
    ├── REQUIREMENTS_COMPLIANCE_REPORT.md
    └── ACCESS_LINKS_AND_QUERIES.md (this file)
```

---

## ✅ Module Completion Status

| Module | Status | Completion |
|--------|--------|------------|
| Module 1: User Management | ✅ Complete | 95% |
| Module 2: Service Category | ⚠️ Partial | 70% |
| Module 3: Service Provider | ✅ Complete | 100% |
| Module 4: Search & Discovery | ✅ Complete | 95% |
| Module 5: Booking | ✅ Complete | 100% |
| Module 6: Rating & Review | ✅ Complete | 100% |
| Module 7: Admin | ✅ Complete | 95% |

**Overall Project Completion: 95%**

---

## 🎯 Quick Start Guide

1. **Open the application:** http://localhost:5173
2. **Register as Provider** with new fields (experience & service charge)
3. **Login** and view your dashboard
4. **Test the APIs** using the queries above
5. **Check the database** at http://localhost:8080/db-console

---

## 🆘 Troubleshooting

### If servers are not running:
```bash
# Backend
cd backend
node server.js

# Frontend (in new terminal)
npm run dev
```

### If port is already in use:
- Backend: Change PORT in backend/.env
- Frontend: Change port in vite.config.ts

### If database is corrupted:
- Delete backend/database.json
- Restart backend server (will create new database)

---

**Last Updated:** April 18, 2026
**Project Status:** ✅ Running and Ready
**Latest Feature:** 💳 Payment Integration & 🔔 Real-time Features

---

## 💳 **PAYMENT TESTING GUIDE**

### Test Payment Flow:
1. **Login as Customer**: `test@example.com` / `Test123@`
2. **Create Booking**: Book any service from dashboard
3. **Confirm Booking**: Change status to "CONFIRMED" (as provider/admin)
4. **Make Payment**: Click "💳 Pay Now" button
5. **Use Test Card**: `4111 1111 1111 1111`, CVV: `123`, Expiry: `12/25`
6. **Verify Success**: Payment completes, booking confirmed, notification appears

### Test Wallet System:
1. **Access Wallet**: Click "💳 Wallet" in navbar or visit http://localhost:5173/wallet
2. **Add Money**: Click "Add Money", enter amount (e.g., ₹500)
3. **Complete Payment**: Use same test card details
4. **Check Balance**: Wallet balance updates instantly

### Test Real-time Notifications:
1. **Open Two Windows**: Customer and Provider dashboards
2. **Create Booking**: Book service in customer window
3. **Watch Notifications**: Both windows receive real-time updates
4. **Change Status**: Provider confirms booking → Customer gets instant notification
5. **Notification Center**: Click bell icon (🔔) to see all notifications

### Payment Test Cards:
- **Success**: `4111 1111 1111 1111`
- **Declined**: `4000 0000 0000 0002`
- **CVV**: Any 3 digits (e.g., `123`)
- **Expiry**: Any future date (e.g., `12/25`)

---

## 🔔 **REAL-TIME FEATURES**

### Socket.io Connection:
- **Backend**: http://localhost:8080 (Socket.io enabled)
- **Frontend**: Auto-connects on login
- **Events**: Booking updates, payment confirmations, status changes

### Notification Types:
- 🎉 **Success**: Payment completed, booking confirmed
- ⚠️ **Warning**: Booking cancelled, payment failed
- ℹ️ **Info**: New booking request, status updates
- ❌ **Error**: Payment errors, system issues

---

## 🎯 **COMPLETE FEATURE LIST**

### ✅ Core Features (Original)
- [x] User Authentication (Customer, Provider, Admin)
- [x] Service Booking System
- [x] Provider Management with Experience & Service Charge
- [x] Review & Rating System
- [x] Admin Dashboard
- [x] Database Console
- [x] Responsive Design

### 🆕 New Features (Payment & Real-time)
- [x] 💳 Razorpay Payment Integration
- [x] 💰 Digital Wallet System
- [x] 🔔 Real-time Notifications (Socket.io)
- [x] 📱 Notification Center with Bell Icon
- [x] 💳 Payment History & Tracking
- [x] 🔄 Live Booking Status Updates
- [x] 📧 Browser Push Notifications
- [x] 💬 Real-time Chat Infrastructure

**Total Features**: 15+ major features  
**API Endpoints**: 35+ endpoints  
**Database Tables**: 8 tables (Users, Bookings, Reviews, Categories, Payments, Wallets, Notifications)  
**Real-time Events**: 10+ Socket.io events
