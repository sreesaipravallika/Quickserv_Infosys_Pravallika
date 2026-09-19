# ⚡ Quick Start - Rating & Review System

## 🎯 Test the Review System in 5 Minutes

### Step 1: Access the Application
Open your browser and go to:
```
http://localhost:5173/
```

### Step 2: Login
Use the test account:
- **Email:** `test@example.com`
- **Password:** `Test123@`

### Step 3: Create a Test Booking (Simulate Completed Service)
Since you need a completed booking to write a review, let's create one manually:

1. Open `backend/database.json`
2. Add a test booking to the `bookings` array:
```json
{
  "id": 100,
  "customer_id": 9,
  "provider_id": 8,
  "service_type": "Plumbing",
  "location": "Mumbai",
  "booking_date": "2026-04-13",
  "service_date": "2026-04-13",
  "time": "10:00 AM",
  "description": "Test booking for review",
  "status": "COMPLETED",
  "created_at": "2026-04-13T10:00:00.000Z"
}
```

### Step 4: Write a Review
1. Go to Dashboard
2. Click "📋 My Bookings"
3. Find the completed booking
4. Click "⭐ Write Review"
5. Select 5 stars
6. Write: "Excellent service! Very professional."
7. Click "Submit Review"

### Step 5: View Your Reviews
Navigate to:
```
http://localhost:5173/my-reviews
```

You should see your review with options to edit or delete!

---

## 🧪 Test All Features

### Test 1: Create Review ✅
```bash
# Using PowerShell
$body = @{
    bookingId = 100
    providerId = 8
    rating = 5
    comment = "Great service!"
} | ConvertTo-Json

$token = "YOUR_JWT_TOKEN_HERE"

Invoke-RestMethod -Uri "http://localhost:8080/api/reviews" `
  -Method POST `
  -Headers @{"Authorization"="Bearer $token"; "Content-Type"="application/json"} `
  -Body $body
```

### Test 2: Get Provider Reviews ✅
```bash
Invoke-RestMethod -Uri "http://localhost:8080/api/reviews/provider/8" -Method GET
```

### Test 3: Get Provider Rating Summary ✅
```bash
Invoke-RestMethod -Uri "http://localhost:8080/api/providers/8/rating" -Method GET
```

### Test 4: Update Review ✅
```bash
$updateBody = @{
    rating = 4
    comment = "Updated: Good service"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:8080/api/reviews/1" `
  -Method PUT `
  -Headers @{"Authorization"="Bearer $token"; "Content-Type"="application/json"} `
  -Body $updateBody
```

### Test 5: Delete Review ✅
```bash
Invoke-RestMethod -Uri "http://localhost:8080/api/reviews/1" `
  -Method DELETE `
  -Headers @{"Authorization"="Bearer $token"}
```

---

## 📊 Check the Database

Open `backend/database.json` and look for:

```json
{
  "reviews": [
    {
      "id": 1,
      "booking_id": 100,
      "customer_id": 9,
      "provider_id": 8,
      "rating": 5,
      "comment": "Excellent service!",
      "photos": null,
      "is_flagged": false,
      "admin_response": null,
      "created_at": "2026-04-13T...",
      "updated_at": "2026-04-13T..."
    }
  ],
  "users": [
    {
      "id": 8,
      "name": "Deepika.P",
      "role": "provider",
      "average_rating": 5.0,  // ← Updated!
      "total_reviews": 1,     // ← Updated!
      ...
    }
  ]
}
```

---

## 🎨 UI Components to Check

### 1. Review Modal
- Star rating with hover effects ⭐
- Comment textarea with character counter
- Submit/Cancel buttons
- Responsive design

### 2. My Reviews Page
- List of all your reviews
- Edit button (✏️)
- Delete button (🗑️)
- Statistics cards

### 3. Rating Summary (Future: Add to Provider Profile)
- Average rating display
- Star visualization
- Rating distribution bars

---

## 🐛 Troubleshooting

### Issue: "Review not appearing"
**Solution:** Make sure the booking status is "COMPLETED"

### Issue: "Can't submit review"
**Solution:** Check that you selected a star rating (required)

### Issue: "Backend error"
**Solution:** Check backend console for errors:
```bash
# View backend logs
Get-Content backend/server.log
```

### Issue: "Frontend not updating"
**Solution:** Hard refresh the browser (Ctrl + Shift + R)

---

## 🎉 Success Checklist

- [ ] Backend running on port 8080
- [ ] Frontend running on port 5173
- [ ] Can login as customer
- [ ] Can see completed bookings
- [ ] Can write a review
- [ ] Review appears in My Reviews page
- [ ] Can edit review
- [ ] Can delete review
- [ ] Provider rating updates automatically

---

## 📱 Mobile Testing

Test on mobile by accessing:
```
http://192.168.1.6:5173/
```
(Use your actual network IP)

---

## 🚀 Next Steps

1. ✅ Test all review features
2. ✅ Add more test data
3. ✅ Test on mobile devices
4. ✅ Show reviews on provider profiles
5. ✅ Add photo upload feature
6. ✅ Implement email notifications

---

## 📞 Need Help?

- Check `RATING_REVIEW_SYSTEM.md` for full documentation
- Check `REVIEW_SYSTEM_SUMMARY.md` for quick overview
- Check browser console for errors (F12)
- Check backend terminal for API errors

**Happy Testing! ⭐**
