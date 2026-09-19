# 🎟️ Coupon Feature Guide

## Overview
The coupon feature allows customers to apply discount codes during the booking process to save money on their orders.

## Features Implemented

### 1. **CouponSelector Component** (`src/components/CouponSelector.tsx`)
A reusable modal component that displays available coupons and allows users to apply them.

**Features:**
- ✅ Manual coupon code entry
- ✅ Display all available coupons
- ✅ Real-time validation
- ✅ Minimum order requirement checking
- ✅ Discount calculation (percentage & fixed)
- ✅ User-friendly error messages
- ✅ Emoji-enhanced UI

### 2. **BookingWithCoupon Page** (`src/pages/BookingWithCoupon.tsx`)
A demo page showing how to integrate coupons into a booking flow.

**Features:**
- ✅ Price breakdown display
- ✅ Coupon application
- ✅ Discount visualization
- ✅ Available coupons preview
- ✅ Remove coupon functionality

### 3. **Backend API Endpoints**
Already implemented in `backend/server.js`:

- `GET /api/coupons/available` - Get all active coupons
- `POST /api/coupons/validate` - Validate a coupon code
- `POST /api/coupons/apply` - Record coupon usage

## Available Coupons (from database)

| Code | Type | Discount | Min Order | Max Discount |
|------|------|----------|-----------|--------------|
| **FIRST50** | Percentage | 50% | ₹200 | ₹100 |
| **SAVE100** | Fixed | ₹100 | ₹500 | ₹100 |
| **WELCOME20** | Percentage | 20% | ₹300 | ₹150 |

## How to Use

### 1. Access the Demo Page
- Login as a customer
- Go to Dashboard
- Click "🎟️ Try Coupons" button
- Or navigate to: `http://localhost:5173/booking-with-coupon`

### 2. Apply a Coupon
**Method 1: Manual Entry**
1. Click "🎟️ Apply Coupon Code"
2. Enter coupon code (e.g., `FIRST50`)
3. Click "Apply"

**Method 2: Select from Available**
1. Click "🎟️ Apply Coupon Code"
2. Browse available coupons
3. Click "Apply" on any eligible coupon

### 3. Integration in Your Booking Flow

```tsx
import { useState } from 'react';
import CouponSelector from '@/components/CouponSelector';

function YourBookingPage() {
  const [showCouponSelector, setShowCouponSelector] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [orderAmount] = useState(207.87); // Your total amount
  
  const handleCouponApply = (coupon) => {
    setAppliedCoupon(coupon);
    // coupon contains: id, code, discount_amount, final_amount
  };

  return (
    <div>
      {/* Your booking UI */}
      
      <button onClick={() => setShowCouponSelector(true)}>
        Apply Coupon
      </button>

      {showCouponSelector && (
        <CouponSelector
          orderAmount={orderAmount}
          userId={user?.id}
          onCouponApply={handleCouponApply}
          onClose={() => setShowCouponSelector(false)}
        />
      )}
    </div>
  );
}
```

## Coupon Validation Rules

1. **Active Status**: Coupon must be active (`is_active: true`)
2. **Date Range**: Current date must be between `valid_from` and `valid_until`
3. **Minimum Order**: Order amount must meet `min_order` requirement
4. **Usage Limit**: `used_count` must be less than `usage_limit`
5. **User Limit**: Each user can use a coupon only once

## Discount Calculation

### Percentage Discount
```
discount = (orderAmount × discount_value) / 100
if (discount > max_discount) {
  discount = max_discount
}
```

### Fixed Discount
```
discount = discount_value
```

## API Response Examples

### Validate Coupon (Success)
```json
{
  "valid": true,
  "coupon": {
    "id": 1,
    "code": "FIRST50",
    "discount_type": "percentage",
    "discount_value": 50,
    "discount_amount": 100,
    "final_amount": 107.87
  }
}
```

### Validate Coupon (Error)
```json
{
  "message": "Minimum order amount of ₹200 required"
}
```

## Styling & Emojis

The coupon feature uses emojis throughout for a friendly, modern UI:
- 🎟️ Coupon/ticket icon
- 💰 Money/pricing
- ✅ Success/applied
- ❌ Error/invalid
- ⚠️ Warning
- ⏳ Loading

## Database Schema

### Coupons Table
```json
{
  "id": 1,
  "code": "FIRST50",
  "discount_type": "percentage",
  "discount_value": 50,
  "min_order": 200,
  "max_discount": 100,
  "valid_from": "2024-01-01",
  "valid_until": "2027-12-31",
  "usage_limit": 1000,
  "used_count": 0,
  "is_active": true,
  "created_at": "2026-04-23T13:20:28.972Z"
}
```

### Coupon Usage Table
```json
{
  "id": 1,
  "coupon_id": 1,
  "user_id": 10,
  "booking_id": 5,
  "discount_amount": 100,
  "used_at": "2026-04-23T14:30:00.000Z"
}
```

## Testing

1. **Test with eligible order**:
   - Order: ₹207.87
   - Coupon: FIRST50 (min ₹200)
   - Expected: 50% off = ₹100 discount (capped at max_discount)

2. **Test with ineligible order**:
   - Order: ₹150
   - Coupon: SAVE100 (min ₹500)
   - Expected: Error message about minimum order

3. **Test duplicate usage**:
   - Apply same coupon twice
   - Expected: "You have already used this coupon"

## Future Enhancements

- [ ] Category-specific coupons
- [ ] First-time user coupons
- [ ] Referral coupons
- [ ] Time-limited flash coupons
- [ ] Coupon history page
- [ ] Admin coupon management UI
- [ ] Bulk coupon generation
- [ ] Email coupon notifications

## Support

For issues or questions, check:
- Backend API: `backend/server.js` (lines 1918-2032)
- Database: `backend/database.json` (coupons array)
- Component: `src/components/CouponSelector.tsx`
- Demo Page: `src/pages/BookingWithCoupon.tsx`
