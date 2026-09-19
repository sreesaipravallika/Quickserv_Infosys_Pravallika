import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import CouponSelectorSimple from '@/components/CouponSelectorSimple';
import { getCurrentUser } from '@/lib/auth';

export default function BookingWithCoupon() {
  const navigate = useNavigate();
  const user = getCurrentUser();
  
  const [showCouponSelector, setShowCouponSelector] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
  
  // Sample booking data
  const [bookingData] = useState({
    serviceType: 'Haircut & Beard Trim',
    serviceDetails: 'Trim & Tidy',
    subtotal: 169.00,
    serviceCharge: 8.45,
    gst: 30.42
  });

  const totalAmount = bookingData.subtotal + bookingData.serviceCharge + bookingData.gst;
  const discountAmount = appliedCoupon ? appliedCoupon.discount_amount : 0;
  const finalAmount = appliedCoupon ? appliedCoupon.final_amount : totalAmount;

  const handleCouponApply = (coupon: any) => {
    setAppliedCoupon(coupon);
    console.log('Coupon applied:', coupon);
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
  };

  const handleContinue = () => {
    console.log('🔥 CONTINUE BUTTON CLICKED!');
    console.log('Proceeding to payment with:', {
      bookingData,
      appliedCoupon,
      finalAmount
    });
    
    // Show alert for demo
    const message = `✅ Booking Confirmed!\n\nService: ${bookingData.serviceType}\nTotal: ₹${finalAmount.toFixed(2)}\n${appliedCoupon ? `Coupon: ${appliedCoupon.code} (Saved ₹${discountAmount.toFixed(2)})` : 'No coupon applied'}`;
    console.log('Alert message:', message);
    alert(message);
    
    // Navigate back to dashboard
    console.log('Navigating to dashboard...');
    navigate('/dashboard');
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: '#f3f4f6',
      padding: '20px'
    }}>
      <div style={{
        maxWidth: '600px',
        margin: '0 auto',
        background: 'white',
        borderRadius: '12px',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
      }}>
        {/* Header */}
        <div style={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          padding: '20px',
          borderRadius: '12px 12px 0 0'
        }}>
          <h1 style={{ margin: '0 0 5px 0', fontSize: '1.5rem' }}>
            🎉 Complete Booking
          </h1>
          <p style={{ margin: 0, opacity: 0.9 }}>
            {bookingData.serviceType} • {bookingData.serviceDetails}
          </p>
        </div>

        {/* Price Breakdown */}
        <div style={{ padding: '20px' }}>
          <h2 style={{ margin: '0 0 15px 0', fontSize: '1.2rem', fontWeight: '600' }}>
            💰 Price Breakdown
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#6b7280' }}>Subtotal</span>
              <span style={{ fontWeight: '600' }}>₹{bookingData.subtotal.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#6b7280' }}>Service Charge (5%)</span>
              <span style={{ fontWeight: '600' }}>₹{bookingData.serviceCharge.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#6b7280' }}>GST (18%)</span>
              <span style={{ fontWeight: '600' }}>₹{bookingData.gst.toFixed(2)}</span>
            </div>

            {appliedCoupon && (
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                color: '#10b981',
                padding: '10px',
                background: '#d1fae5',
                borderRadius: '6px',
                marginTop: '5px'
              }}>
                <span style={{ fontWeight: '600' }}>
                  🎟️ Coupon Discount ({appliedCoupon.code})
                </span>
                <span style={{ fontWeight: '700' }}>-₹{discountAmount.toFixed(2)}</span>
              </div>
            )}

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              paddingTop: '15px',
              borderTop: '2px solid #e5e7eb',
              marginTop: '10px'
            }}>
              <span style={{ fontSize: '1.2rem', fontWeight: '700' }}>Total Amount</span>
              <span style={{ fontSize: '1.2rem', fontWeight: '700', color: '#10b981' }}>
                ₹{finalAmount.toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        {/* Coupon Section */}
        <div style={{ padding: '0 20px 20px 20px' }}>
          {appliedCoupon ? (
            <div style={{
              border: '2px solid #10b981',
              borderRadius: '8px',
              padding: '15px',
              background: '#f0fdf4',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div>
                <div style={{ fontWeight: '700', color: '#10b981', marginBottom: '5px' }}>
                  ✅ Coupon Applied: {appliedCoupon.code}
                </div>
                <div style={{ fontSize: '0.9rem', color: '#059669' }}>
                  You saved ₹{discountAmount.toFixed(2)}!
                </div>
              </div>
              <button
                onClick={handleRemoveCoupon}
                style={{
                  padding: '8px 16px',
                  background: '#ef4444',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: '600'
                }}
              >
                Remove
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowCouponSelector(true)}
              style={{
                width: '100%',
                padding: '15px',
                border: '2px dashed #d1d5db',
                borderRadius: '8px',
                background: 'white',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px',
                fontSize: '1rem',
                fontWeight: '600',
                color: '#667eea'
              }}
            >
              🎟️ Apply Coupon Code
            </button>
          )}
        </div>

        {/* Available Coupons Preview */}
        {!appliedCoupon && (
          <div style={{ padding: '0 20px 20px 20px' }}>
            <h3 style={{ margin: '0 0 10px 0', fontSize: '1rem', fontWeight: '600' }}>
              🎁 Available Coupons
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{
                border: '1px solid #e5e7eb',
                borderRadius: '6px',
                padding: '12px',
                background: '#f9fafb',
                display: 'flex',
                alignItems: 'center',
                gap: '12px'
              }}>
                <div style={{ fontSize: '2rem' }}>🎉</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: '700', color: '#1e40af', marginBottom: '5px' }}>
                    🎉 FIRST50
                  </div>
                  <div style={{ fontSize: '0.85rem', color: '#6b7280' }}>
                    50% off (max ₹100) • Min order ₹200
                  </div>
                </div>
              </div>
              <div style={{
                border: '1px solid #e5e7eb',
                borderRadius: '6px',
                padding: '12px',
                background: '#f9fafb',
                display: 'flex',
                alignItems: 'center',
                gap: '12px'
              }}>
                <div style={{ fontSize: '2rem' }}>💰</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: '700', color: '#1e40af', marginBottom: '5px' }}>
                    💰 SAVE100
                  </div>
                  <div style={{ fontSize: '0.85rem', color: '#6b7280' }}>
                    ₹100 off • Min order ₹500
                  </div>
                </div>
              </div>
              <div style={{
                border: '1px solid #e5e7eb',
                borderRadius: '6px',
                padding: '12px',
                background: '#f9fafb',
                display: 'flex',
                alignItems: 'center',
                gap: '12px'
              }}>
                <div style={{ fontSize: '2rem' }}>👋</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: '700', color: '#1e40af', marginBottom: '5px' }}>
                    👋 WELCOME20
                  </div>
                  <div style={{ fontSize: '0.85rem', color: '#6b7280' }}>
                    20% off (max ₹150) • Min order ₹300
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div style={{
          padding: '20px',
          borderTop: '1px solid #e5e7eb',
          display: 'flex',
          gap: '15px',
          position: 'relative',
          zIndex: 10
        }}>
          <button
            onClick={() => {
              console.log('Cancel clicked');
              navigate(-1);
            }}
            style={{
              flex: 1,
              padding: '15px',
              background: '#f3f4f6',
              color: '#374151',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '1rem',
              fontWeight: '600'
            }}
          >
            ❌ Cancel
          </button>
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              console.log('🎯 BUTTON CLICKED - FORCING EXECUTION!');
              
              // Force close any modals
              setShowCouponSelector(false);
              
              // Show alert immediately
              setTimeout(() => {
                alert(`✅ SUCCESS! Booking Confirmed!\n\nService: ${bookingData.serviceType}\nTotal: ₹${finalAmount.toFixed(2)}`);
                navigate('/dashboard');
              }, 100);
            }}
            style={{
              flex: 2,
              padding: '15px',
              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '1rem',
              fontWeight: '600',
              position: 'relative',
              zIndex: 99999,
              boxShadow: '0 4px 12px rgba(16, 185, 129, 0.4)'
            }}
          >
            ✅ Continue to Confirmation →
          </button>
        </div>
      </div>

      {/* Coupon Selector Modal */}
      {showCouponSelector && (
        <CouponSelectorSimple
          orderAmount={totalAmount}
          userId={user?.id}
          onCouponApply={handleCouponApply}
          onClose={() => setShowCouponSelector(false)}
        />
      )}

      {/* Emergency Floating Button */}
      <div style={{
        position: 'fixed',
        bottom: '20px',
        right: '20px',
        zIndex: 99999
      }}>
        <button
          onClick={() => {
            alert(`✅ EMERGENCY BUTTON WORKS!\n\nBooking: ${bookingData.serviceType}\nTotal: ₹${finalAmount.toFixed(2)}`);
            navigate('/dashboard');
          }}
          style={{
            padding: '15px 25px',
            background: '#ef4444',
            color: 'white',
            border: 'none',
            borderRadius: '50px',
            cursor: 'pointer',
            fontSize: '1rem',
            fontWeight: '600',
            boxShadow: '0 4px 12px rgba(239, 68, 68, 0.4)',
            animation: 'pulse 2s infinite'
          }}
        >
          🚨 EMERGENCY CONTINUE
        </button>
      </div>
    </div>
  );
}
