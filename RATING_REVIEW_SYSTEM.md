# ⭐ Rating & Review System - Complete Guide

## 🎯 Overview

The Rating & Review System allows customers to rate and review service providers after completing a booking. This builds trust, improves service quality, and helps other customers make informed decisions.

---

## ✨ Features

### For Customers
- ⭐ Rate providers from 1-5 stars
- 📝 Write detailed reviews with comments
- ✏️ Edit their own reviews
- 🗑️ Delete their own reviews
- 📊 View all their reviews in one place
- 🔍 See provider ratings before booking

### For Providers
- 📈 Average rating displayed on profile
- 📊 Rating distribution (5-star breakdown)
- 💬 View all reviews received
- 📉 Track review count and trends

### For Admins
- 🚩 Flag inappropriate reviews
- 👀 View all reviews in the system
- 🗑️ Delete any review
- 📊 Monitor review statistics

---

## 🗄️ Database Schema

### Reviews Table
```javascript
{
  id: INTEGER (auto-increment),
  booking_id: INTEGER (foreign key to bookings),
  customer_id: INTEGER (foreign key to users),
  provider_id: INTEGER (foreign key to users),
  rating: INTEGER (1-5, required),
  comment: STRING (optional),
  photos: STRING (optional, JSON array of photo URLs),
  is_flagged: BOOLEAN (default: false),
  admin_response: STRING (optional),
  created_at: DATETIME,
  updated_at: DATETIME
}
```

### Users Table (Updated)
```javascript
{
  // ... existing fields
  average_rating: FLOAT (calculated from reviews),
  total_reviews: INTEGER (count of reviews)
}
```

---

## 📡 API Endpoints

### 1. Create Review
```http
POST /api/reviews
Authorization: Bearer {token}
Content-Type: application/json

{
  "bookingId": 1,
  "providerId": 5,
  "rating": 5,
  "comment": "Excellent service! Very professional and on time.",
  "photos": null
}
```

**Response:**
```json
{
  "id": 1,
  "message": "Review created successfully"
}
```

**Rules:**
- Only customers can create reviews
- Booking must be completed
- Can only review your own bookings
- One review per booking

---

### 2. Get Provider Reviews
```http
GET /api/reviews/provider/:providerId
```

**Response:**
```json
{
  "count": 15,
  "reviews": [
    {
      "id": 1,
      "rating": 5,
      "comment": "Excellent service!",
      "customer_name": "John Doe",
      "service_type": "Plumbing",
      "created_at": "2026-04-13T10:30:00.000Z"
    }
  ]
}
```

---

### 3. Get Customer Reviews
```http
GET /api/reviews/customer/:customerId
Authorization: Bearer {token}
```

**Response:**
```json
{
  "count": 3,
  "reviews": [
    {
      "id": 1,
      "rating": 5,
      "comment": "Great work!",
      "provider_name": "Jane Smith",
      "provider_business_name": "Quick Plumbing",
      "service_type": "Plumbing",
      "created_at": "2026-04-13T10:30:00.000Z"
    }
  ]
}
```

---

### 4. Update Review
```http
PUT /api/reviews/:reviewId
Authorization: Bearer {token}
Content-Type: application/json

{
  "rating": 4,
  "comment": "Updated: Good service, minor delay"
}
```

**Response:**
```json
{
  "message": "Review updated successfully",
  "review_id": 1
}
```

---

### 5. Delete Review
```http
DELETE /api/reviews/:reviewId
Authorization: Bearer {token}
```

**Response:**
```json
{
  "message": "Review deleted successfully",
  "review_id": 1
}
```

---

### 6. Get Provider Rating Summary
```http
GET /api/providers/:providerId/rating
```

**Response:**
```json
{
  "provider_id": 5,
  "provider_name": "Jane Smith",
  "business_name": "Quick Plumbing",
  "average_rating": 4.7,
  "total_reviews": 15,
  "rating_distribution": {
    "5": 10,
    "4": 3,
    "3": 1,
    "2": 1,
    "1": 0
  }
}
```

---

### 7. Flag Review (Admin Only)
```http
PUT /api/reviews/:reviewId/flag
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "isFlagged": true
}
```

---

### 8. Get All Reviews (Admin Only)
```http
GET /api/reviews
Authorization: Bearer {admin_token}
```

---

## 🎨 Frontend Components

### 1. ReviewModal
**Location:** `src/components/ReviewModal.tsx`

Interactive modal for creating/editing reviews with:
- Star rating selector (1-5 stars)
- Comment textarea (500 char limit)
- Service and provider information display
- Responsive design

**Usage:**
```tsx
<ReviewModal
  isOpen={showModal}
  onClose={() => setShowModal(false)}
  onSubmit={(rating, comment) => submitReview(rating, comment)}
  bookingId={123}
  providerName="Quick Plumbing"
  serviceType="Plumbing Repair"
  existingReview={{ rating: 4, comment: "Good service" }} // Optional for editing
/>
```

---

### 2. ReviewsList
**Location:** `src/components/ReviewsList.tsx`

Displays a list of reviews with:
- Customer avatar and name
- Star rating display
- Review comment
- Edit/Delete actions (for own reviews)
- Timestamp

**Usage:**
```tsx
<ReviewsList
  reviews={reviews}
  onEdit={(reviewId) => handleEdit(reviewId)}
  onDelete={(reviewId) => handleDelete(reviewId)}
  showActions={true}
/>
```

---

### 3. RatingSummary
**Location:** `src/components/RatingSummary.tsx`

Shows provider rating overview with:
- Large average rating number
- Star visualization
- Total review count
- Rating distribution bars (5-star breakdown)

**Usage:**
```tsx
<RatingSummary
  averageRating={4.7}
  totalReviews={15}
  ratingDistribution={{
    5: 10,
    4: 3,
    3: 1,
    2: 1,
    1: 0
  }}
/>
```

---

## 📱 Pages

### 1. MyReviews Page
**Location:** `src/pages/MyReviews.tsx`
**Route:** `/my-reviews`

Customer's personal review management page featuring:
- List of all reviews written by the customer
- Statistics (total reviews, average rating given)
- Edit and delete functionality
- Back to dashboard navigation

---

### 2. Dashboard Integration
**Location:** `src/pages/Dashboard.tsx`

Added "Write Review" button for completed bookings:
- Button appears only for completed bookings
- Opens ReviewModal when clicked
- Submits review to backend API

---

## 🚀 How to Use

### For Customers

#### 1. Write a Review
1. Go to Dashboard
2. Click "📋 My Bookings"
3. Find a completed booking
4. Click "⭐ Write Review"
5. Select star rating (1-5)
6. Write your comment (optional)
7. Click "Submit Review"

#### 2. View Your Reviews
1. Navigate to `/my-reviews`
2. See all your reviews
3. Edit or delete as needed

#### 3. Edit a Review
1. Go to "My Reviews" page
2. Click ✏️ edit icon on a review
3. Update rating or comment
4. Click "Update Review"

#### 4. Delete a Review
1. Go to "My Reviews" page
2. Click 🗑️ delete icon
3. Confirm deletion

---

### For Providers

#### View Your Reviews
```javascript
// Fetch reviews for your provider ID
const response = await api.get(`/reviews/provider/${providerId}`);
```

#### Check Your Rating
```javascript
// Get rating summary
const rating = await api.get(`/providers/${providerId}/rating`);
console.log(`Average: ${rating.average_rating} (${rating.total_reviews} reviews)`);
```

---

### For Admins

#### View All Reviews
```javascript
const allReviews = await api.get('/reviews');
```

#### Flag Inappropriate Review
```javascript
await api.put(`/reviews/${reviewId}/flag`, { isFlagged: true });
```

#### Delete Any Review
```javascript
await api.delete(`/reviews/${reviewId}`);
```

---

## 🧪 Testing

### Test Scenario 1: Create a Review
1. Login as customer (`test@example.com` / `Test123@`)
2. Create a booking
3. Mark booking as completed (manually in database)
4. Write a review
5. Verify review appears in provider's reviews

### Test Scenario 2: Edit a Review
1. Go to My Reviews page
2. Click edit on a review
3. Change rating from 4 to 5
4. Update comment
5. Verify changes saved

### Test Scenario 3: Provider Rating Update
1. Create multiple reviews for a provider
2. Check provider's average_rating field
3. Verify it's calculated correctly
4. Delete a review
5. Verify rating recalculates

---

## 📊 Rating Calculation

The provider's average rating is automatically calculated when:
- A new review is created
- A review is updated
- A review is deleted

**Formula:**
```javascript
average_rating = sum(all_ratings) / total_reviews
```

**Example:**
- Reviews: 5, 4, 5, 3, 5
- Sum: 22
- Count: 5
- Average: 22 / 5 = 4.4

---

## 🎨 UI/UX Features

### Star Rating
- Interactive hover effect
- Shows rating text (Poor, Fair, Good, Very Good, Excellent)
- Smooth animations
- Touch-friendly for mobile

### Review Cards
- Clean, modern design
- Customer avatar with initials
- Timestamp display
- Edit/Delete actions for own reviews
- Responsive layout

### Rating Summary
- Large, prominent average rating
- Visual star display
- Color-coded distribution bars:
  - Green for 4-5 stars
  - Yellow for 3 stars
  - Red for 1-2 stars

---

## 🔒 Security & Validation

### Backend Validation
- ✅ Only customers can create reviews
- ✅ Can only review completed bookings
- ✅ Can only review own bookings
- ✅ One review per booking
- ✅ Rating must be 1-5
- ✅ Can only edit/delete own reviews
- ✅ Admins can delete any review

### Frontend Validation
- ✅ Rating required before submission
- ✅ Comment limited to 500 characters
- ✅ Character counter displayed
- ✅ Disabled submit button until rating selected

---

## 🐛 Troubleshooting

### Review not appearing?
- Check if booking status is "COMPLETED"
- Verify you haven't already reviewed this booking
- Check browser console for errors

### Can't edit review?
- Ensure you're logged in as the customer who wrote it
- Check if review ID is correct

### Rating not updating?
- Backend automatically recalculates on review changes
- Restart backend if needed
- Check database.json for updated values

---

## 📈 Future Enhancements

Potential features to add:
1. 📸 Photo uploads with reviews
2. 👍 Helpful/Not Helpful votes on reviews
3. 💬 Provider responses to reviews
4. 🏆 Badges for top-rated providers
5. 📊 Review analytics dashboard
6. 🔔 Email notifications for new reviews
7. 🚩 Customer reporting of reviews
8. ⭐ Featured reviews section
9. 📱 Review reminders after service
10. 🎯 Review incentives (discounts for reviews)

---

## 🎉 Summary

The Rating & Review System is now fully functional with:

✅ Complete backend API (8 endpoints)
✅ Database schema with auto-rating calculation
✅ 3 reusable React components
✅ Customer review management page
✅ Dashboard integration
✅ Admin moderation capabilities
✅ Responsive, modern UI
✅ Security and validation

**Next Steps:**
1. Test the system thoroughly
2. Add provider dashboard review display
3. Implement photo uploads
4. Add email notifications
5. Create analytics dashboard

---

**Happy Reviewing! ⭐**
