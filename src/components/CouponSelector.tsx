import { useState, useEffect } from 'react';
import { X } from 'lucide-react';

interface Coupon {
  id: number;
  code: string;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  min_order: number;
  max_discount: number;
  valid_from: string;
  valid_until: string;
  usage_limit: number;
  used_count: number;
  is_active: boolean;
}

interface CouponSelectorProps {
  orderAmount: number;
  userId?: number;
  onCouponApply: (coupon: any) => void;
  onClose: () => void;
}

export default function CouponSelector({ orderAmount, userId, onCouponApply, onClose }: CouponSelectorProps) {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [couponCode, setCouponCode] = useState('');
  const [validating, setValidating] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAvailableCoupons();
  }, []);

  const fetchAvailableCoupons = async () => {
    try {
      const response = await fetch('http://localhost:8080/api/coupons/available');
      const data = await response.json();
      setCoupons(data.coupons || []);
    } catch (error) {
      console.error('Error fetching coupons:', error);
    } finally {
      setLoading(false);
    }
  };

  const validateAndApplyCoupon = async (code: string) => {
    setValidating(true);
    setError('');

    try {
      const response = await fetch('http://localhost:8080/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code,
          orderAmount,
          userId
        })
      });

      const data = await response.json();

      if (response.ok && data.valid) {
        onCouponApply(data.coupon);
        onClose();
      } else {
        setError(data.message || 'Invalid coupon code');
      }
    } catch (error) {
      setError('Failed to validate coupon');
    } finally {
      setValidating(false);
    }
  };

  const handleApplyCoupon = (code: string) => {
    validateAndApplyCoupon(code);
  };

  const handleManualApply = () => {
    if (couponCode.trim()) {
      validateAndApplyCoupon(couponCode.trim());
    }
  };

  const getDiscountText = (coupon: Coupon) => {
    if (coupon.discount_type === 'percentage') {
      return `🎯 ${coupon.discount_value}% off (max ₹${coupon.max_discount})`;
    }
    return `💵 ₹${coupon.discount_value} off`;
  };

  const getCouponEmoji = (code: string) => {
    const emojiMap: { [key: string]: string } = {
      'FIRST50': '🎉',
      'SAVE100': '💰',
      'WELCOME20': '👋',
      'NEWUSER': '🆕',
      'FLASH': '⚡',
      'MEGA': '🎊',
      'SUPER': '⭐',
      'SPECIAL': '✨',
      'VIP': '👑',
      'PREMIUM': '💎',
      'FESTIVE': '🎆',
      'WEEKEND': '🎈',
      'MONDAY': '📅',
      'HAPPY': '😊',
      'LUCKY': '🍀'
    };
    
    // Check for exact match first
    if (emojiMap[code]) {
      return emojiMap[code];
    }
    
    // Check for partial matches
    for (const key in emojiMap) {
      if (code.includes(key)) {
        return emojiMap[key];
      }
    }
    
    // Default emoji
    return '🎟️';
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      padding: '20px'
    }}>
      <div style={{
        background: 'white',
        borderRadius: '12px',
        maxWidth: '600px',
        width: '100%',
        maxHeight: '90vh',
        overflow: 'auto',
        position: 'relative'
      }}>
        {/* Header */}
        <div style={{
          padding: '20px',
          borderBottom: '1px solid #e5e7eb',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          position: 'sticky',
          top: 0,
          background: 'white',
          zIndex: 1
        }}>
          <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: '600' }}>
            🎟️ Apply Coupon Code
          </h2>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '5px',
              display: 'flex',
              alignItems: 'center'
            }}
          >
            <X size={24} />
          </button>
        </div>

        {/* Manual Coupon Input */}
        <div style={{ padding: '20px', borderBottom: '1px solid #e5e7eb' }}>
          <div style={{ display: 'flex', gap: '10px' }}>
            <input
              type="text"
              placeholder="🔤 Enter coupon code"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
              style={{
                flex: 1,
                padding: '12px',
                border: '1px solid #d1d5db',
                borderRadius: '6px',
                fontSize: '1rem'
              }}
            />
            <button
              onClick={handleManualApply}
              disabled={validating || !couponCode.trim()}
              style={{
                padding: '12px 24px',
                background: '#10b981',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: validating || !couponCode.trim() ? 'not-allowed' : 'pointer',
                fontWeight: '600',
                opacity: validating || !couponCode.trim() ? 0.6 : 1
              }}
            >
              {validating ? '⏳ Applying...' : '✨ Apply'}
            </button>
          </div>
          {error && (
            <p style={{ color: '#ef4444', margin: '10px 0 0 0', fontSize: '0.9rem' }}>
              ❌ {error}
            </p>
          )}
        </div>

        {/* Available Coupons */}
        <div style={{ padding: '20px' }}>
          <h3 style={{ margin: '0 0 15px 0', fontSize: '1.1rem', fontWeight: '600' }}>
            🎁 Available Coupons
          </h3>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
              ⏳ Loading amazing deals...
            </div>
          ) : coupons.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
              😔 No coupons available at the moment
              <div style={{ fontSize: '0.9rem', marginTop: '10px' }}>
                💡 Check back soon for exciting offers!
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              {coupons.map((coupon) => {
                const isEligible = orderAmount >= coupon.min_order;
                
                return (
                  <div
                    key={coupon.id}
                    style={{
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      padding: '15px',
                      opacity: isEligible ? 1 : 0.6,
                      background: isEligible ? '#f9fafb' : '#f3f4f6',
                      position: 'relative'
                    }}
                  >
                    {/* Big Emoji Badge */}
                    <div style={{
                      position: 'absolute',
                      top: '-10px',
                      right: '15px',
                      fontSize: '2.5rem',
                      filter: isEligible ? 'none' : 'grayscale(100%)'
                    }}>
                      {getCouponEmoji(coupon.code)}
                    </div>
                    
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div style={{ flex: 1, paddingRight: '50px' }}>
                        <div style={{
                          display: 'inline-block',
                          background: '#dbeafe',
                          color: '#1e40af',
                          padding: '4px 12px',
                          borderRadius: '4px',
                          fontWeight: '700',
                          fontSize: '1rem',
                          marginBottom: '8px'
                        }}>
                          {getCouponEmoji(coupon.code)} {coupon.code}
                        </div>
                        <p style={{ margin: '8px 0', fontWeight: '600', color: '#111827' }}>
                          {getDiscountText(coupon)}
                        </p>
                        <p style={{ margin: '5px 0', fontSize: '0.85rem', color: '#6b7280' }}>
                          💰 Min order ₹{coupon.min_order}
                        </p>
                        {!isEligible && (
                          <p style={{ margin: '5px 0', fontSize: '0.85rem', color: '#ef4444', fontWeight: '600' }}>
                            ⚠️ Add ₹{coupon.min_order - orderAmount} more to unlock this offer! 🔓
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() => handleApplyCoupon(coupon.code)}
                        disabled={!isEligible || validating}
                        style={{
                          padding: '8px 20px',
                          background: isEligible ? '#10b981' : '#9ca3af',
                          color: 'white',
                          border: 'none',
                          borderRadius: '6px',
                          cursor: isEligible && !validating ? 'pointer' : 'not-allowed',
                          fontWeight: '600',
                          fontSize: '0.9rem'
                        }}
                      >
                        {isEligible ? '✅ Apply' : '🔒 Apply'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
