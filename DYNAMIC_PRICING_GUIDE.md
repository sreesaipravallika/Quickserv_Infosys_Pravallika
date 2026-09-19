# 💰 Dynamic Pricing System

## Overview
The booking system now supports **treatment-specific pricing**. Each treatment type (Layer Cut, Bob Cut, V-Cut, etc.) has its own unique price and duration.

## How It Works

### 1. Treatment Selection
When a user selects a service with multiple treatment options:
- Each treatment button shows its **name** and **price**
- Example: "Layer Cut - ₹299", "Bob Cut - ₹349"

### 2. Price Calculation
The system automatically:
- ✅ Updates base price when treatment is selected
- ✅ Recalculates service charge (5% of base)
- ✅ Recalculates GST (18% of base)
- ✅ Applies coupon discount if applicable
- ✅ Shows final total price

### 3. Duration Updates
Each treatment has its own duration:
- Layer Cut: 45 min
- Bob Cut: 50 min
- Balayage: 3-4 hrs
- etc.

## Pricing Structure

### Women's Salon Services

#### Haircut & Styling
| Treatment | Price | Duration |
|-----------|-------|----------|
| Layer Cut | ₹299 | 45 min |
| Bob Cut | ₹349 | 50 min |
| Feather Cut | ₹329 | 45 min |
| U-Cut | ₹279 | 40 min |
| V-Cut | ₹279 | 40 min |
| Blunt Cut | ₹259 | 35 min |
| Curly Styling | ₹399 | 60 min |
| Straight Styling | ₹449 | 60 min |

#### Hair Coloring
| Treatment | Price | Duration |
|-----------|-------|----------|
| Global Color | ₹1,499 | 2-3 hrs |
| Highlights | ₹1,999 | 2-3 hrs |
| Balayage | ₹2,499 | 3-4 hrs |
| Ombre | ₹2,299 | 3-4 hrs |
| Root Touch-up | ₹899 | 1-2 hrs |
| Fashion Colors | ₹2,999 | 3-4 hrs |

#### Facial & Cleanup
| Treatment | Price | Duration |
|-----------|-------|----------|
| Detox Cleanup | ₹599 | 60 min |
| Casmara Cleanup | ₹799 | 75 min |
| Gold Facial | ₹1,299 | 90 min |
| Diamond Facial | ₹1,499 | 90 min |
| Fruit Facial | ₹699 | 60 min |
| Anti-Aging Facial | ₹1,799 | 90 min |

#### Manicure & Pedicure
| Treatment | Price | Duration |
|-----------|-------|----------|
| Classic Manicure | ₹349 | 45 min |
| Gel Manicure | ₹599 | 60 min |
| French Manicure | ₹499 | 50 min |
| Spa Pedicure | ₹549 | 60 min |
| Gel Pedicure | ₹699 | 75 min |
| Nail Art | ₹299 | 30 min |

#### Spa & Massage
| Treatment | Price | Duration |
|-----------|-------|----------|
| Swedish Massage | ₹1,499 | 90 min |
| Deep Tissue | ₹1,699 | 90 min |
| Aromatherapy | ₹1,799 | 90 min |
| Hot Stone | ₹1,999 | 90 min |
| Thai Massage | ₹1,899 | 90 min |
| Body Scrub | ₹1,299 | 60 min |

### Men's Salon Services

#### Haircut & Beard
| Treatment | Price | Duration |
|-----------|-------|----------|
| Regular Cut | ₹199 | 30 min |
| Fade Cut | ₹249 | 35 min |
| Undercut | ₹229 | 30 min |
| Crew Cut | ₹179 | 25 min |
| Buzz Cut | ₹149 | 20 min |
| French Beard | ₹99 | 15 min |
| Full Beard Trim | ₹129 | 20 min |
| Goatee | ₹89 | 15 min |

#### Body Massage
| Treatment | Price | Duration |
|-----------|-------|----------|
| Sports Massage | ₹1,299 | 90 min |
| Deep Tissue | ₹1,699 | 90 min |
| Reflexology | ₹999 | 60 min |
| Back & Shoulder | ₹799 | 45 min |
| Full Body | ₹1,499 | 90 min |

### Cleaning Services

#### Home Deep Cleaning
| Treatment | Price | Duration |
|-----------|-------|----------|
| 1 BHK | ₹999 | 3-4 hrs |
| 2 BHK | ₹1,499 | 4-5 hrs |
| 3 BHK | ₹1,999 | 5-6 hrs |
| 4 BHK | ₹2,499 | 6-7 hrs |
| Villa | ₹3,499 | 7-8 hrs |
| Studio Apartment | ₹799 | 2-3 hrs |

### Pest Control Services

| Treatment | Price | Duration |
|-----------|-------|----------|
| General Pest Control | ₹699 | 1-2 hrs |
| Termite Treatment | ₹1,499 | 2-3 hrs |
| Bed Bug Treatment | ₹1,299 | 2-3 hrs |
| Rodent Control | ₹899 | 1-2 hrs |
| Ant Control | ₹599 | 1 hr |
| Lizard Control | ₹549 | 1 hr |

## Price Calculation Formula

### Base Calculation
```
Subtotal = Treatment Base Price
Service Charge = Subtotal × 5%
GST = Subtotal × 18%
Discount = Applied Coupon Discount
Total = Subtotal + Service Charge + GST - Discount
```

### Example: Layer Cut
```
Treatment: Layer Cut
Base Price: ₹299

Subtotal: ₹299
Service Charge: ₹14.95 (5%)
GST: ₹53.82 (18%)
Discount: ₹0 (no coupon)
─────────────────
Total: ₹367.77
```

### Example: Balayage with Coupon
```
Treatment: Balayage
Base Price: ₹2,499

Subtotal: ₹2,499
Service Charge: ₹124.95 (5%)
GST: ₹449.82 (18%)
Discount: -₹100 (SAVE100 coupon)
─────────────────
Total: ₹2,973.77
```

## User Experience

### Step 1: Select Service
User clicks on "Women's Salon & Spa" → "Haircut & Styling"

### Step 2: Select Treatment
User sees treatment options with prices:
```
┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐
│   Layer Cut     │  │    Bob Cut      │  │  Feather Cut    │
│     ₹299        │  │     ₹349        │  │     ₹329        │
└─────────────────┘  └─────────────────┘  └─────────────────┘
```

### Step 3: See Price Update
When "Bob Cut" is selected:
```
✅ Selected: Bob Cut - ₹349 (50 min)

Service Info:
─────────────────────────────
Service:    Haircut & Styling
Treatment:  Bob Cut
Provider:   Beauty Bliss
Location:   Jayanagar
Duration:   50 min
Base Price: ₹349
```

### Step 4: View Final Pricing
In the Pricing tab:
```
Payment Summary
─────────────────────────────
Subtotal:        ₹349.00
Service Charge:  ₹17.45
GST (18%):       ₹62.82
Discount:        -₹0.00
─────────────────────────────
Total Amount:    ₹429.27
```

## Technical Implementation

### Files Modified
1. ✅ `src/config/treatmentPricing.ts` - NEW pricing configuration
2. ✅ `src/components/EnhancedBookingModal.tsx` - Dynamic pricing logic
3. ✅ `src/components/PriceCalculator.tsx` - Already supports dynamic base price

### Key Features
- ✅ Treatment-specific pricing
- ✅ Dynamic duration updates
- ✅ Real-time price recalculation
- ✅ Visual price display on treatment buttons
- ✅ Selected treatment confirmation
- ✅ Automatic price breakdown update

### Code Example
```typescript
// Get treatment price
const treatmentPrice = getTreatmentPrice("Layer Cut"); // Returns 299

// Get treatment duration
const duration = getTreatmentDuration("Layer Cut"); // Returns "45 min"

// Check if treatment has custom pricing
const hasCustomPrice = hasTreatmentPricing("Layer Cut"); // Returns true
```

## Adding New Treatments

To add a new treatment with custom pricing:

1. Open `src/config/treatmentPricing.ts`
2. Add entry to `TREATMENT_PRICING`:
```typescript
"New Treatment": { 
  name: "New Treatment", 
  basePrice: 499, 
  duration: "60 min" 
}
```
3. Add treatment to service's `subTreatments` array in Dashboard.tsx

## Benefits

### For Users
- ✅ Clear pricing before booking
- ✅ No surprises at checkout
- ✅ Easy comparison between treatments
- ✅ Transparent cost breakdown

### For Business
- ✅ Flexible pricing per treatment
- ✅ Easy to update prices
- ✅ Better revenue management
- ✅ Accurate service costing

## Testing

### Test Scenario 1: Basic Treatment Selection
1. Select "Women's Salon" → "Haircut & Styling"
2. Choose "Layer Cut" (₹299)
3. Verify price shows ₹299
4. Go to Pricing tab
5. Verify total calculation is correct

### Test Scenario 2: Treatment Change
1. Select "Layer Cut" (₹299)
2. Note the total price
3. Change to "Bob Cut" (₹349)
4. Verify price updates to ₹349
5. Verify total recalculates

### Test Scenario 3: Premium Treatment
1. Select "Hair Coloring" → "Balayage"
2. Verify price shows ₹2,499
3. Verify duration shows "3-4 hrs"
4. Apply coupon
5. Verify discount applies correctly

## Future Enhancements

### Planned Features
- 🔄 Dynamic pricing based on time/day
- 🔄 Seasonal pricing adjustments
- 🔄 Provider-specific pricing
- 🔄 Location-based pricing
- 🔄 Bulk booking discounts
- 🔄 Membership pricing tiers

### Price Management Dashboard (Admin)
- View all treatment prices
- Bulk update prices
- Set promotional pricing
- Track pricing history
- Revenue analytics per treatment

## Summary

The dynamic pricing system provides:
- ✅ **Transparency**: Users see exact prices upfront
- ✅ **Flexibility**: Easy to adjust prices per treatment
- ✅ **Accuracy**: Correct calculations every time
- ✅ **Scalability**: Easy to add new treatments
- ✅ **User Experience**: Clear, intuitive pricing display

**All services now have treatment-specific pricing! 🎉**
