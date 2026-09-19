import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import toast from 'react-hot-toast';

interface Coupon {
  id: number;
  code: string;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  min_order: number;
  max_discount: number;
}

interface CouponSelectorProps {
  orderAmount: number;
  userId?: number;
  onCouponApply: (coupon: any) => void;
  onClose: () => void;
}

export default function CouponSelectorSimple({ orderAmount, userId, onCouponApply, onClose }: CouponSelectorProps) {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCoupons();
  }, []);

  const fetchCoupons = async () => {
    try {
      const response = await fetch('http://localhost:8080/api/coupons/available');
      const data = await response.json();
      setCoupons(data.coupons || []);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCouponEmoji = (code: string): string => {
    if (code === 'FIRST50') return '🎉';
    if (code === 'SAVE100') return '💰';
    if (code === 'WELCOME20') return '👋';
    return '🎟️';
  };

  const applyCoupon = async (code: string) => {
    try {
      const response = await fetch('http://localhost:8080/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, orderAmount, userId })
      });
      const data = await response.json();
      if (response.ok && data.valid) {
        onCouponApply(data.coupon);
        onClose();
      } else {
        toast.error(data.message || 'Invalid coupon code');
      }
    } catch (error) {
      toast.error('Failed to apply coupon');
    }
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
        overflow: 'auto'
      }}>
        {/* Header */}
        <div style={{
          padding: '20px',
          borderBottom: '1px solid #e5e7eb',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <h2 style={{ margin: 0, fontSize: '1.5rem' }}>🎟️ Apply Coupon</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
            <X size={24} />
          </button>
        </div>

        {/* Coupons List */}
        <div style={{ padding: '20px' }}>
          <h3 style={{ margin: '0 0 15px 0' }}>🎁 Available Coupons</h3>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '40px' }}>⏳ Loading...</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              {coupons.map((coupon) => {
                const isEligible = orderAmount >= coupon.min_order;
                const emoji = getCouponEmoji(coupon.code);
                
                return (
                  <div
                    key={coupon.id}
                    style={{
                      border: '2px solid #e5e7eb',
                      borderRadius: '8px',
                      padding: '15px',
                      background: isEligible ? '#f0f9ff' : '#f3f4f6'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        {/* Coupon Code with Emoji */}
                        <div style={{
                          fontSize: '1.2rem',
                          fontWeight: '700',
                          color: '#1e40af',
                          marginBottom: '8px'
                        }}>
                          {emoji} {coupon.code}
                        </div>
                        
                        {/* Discount Info */}
                        <div style={{ fontSize: '0.9rem', color: '#6b7280', marginBottom: '5px' }}>
                          {coupon.discount_type === 'percentage' 
                            ? `${coupon.discount_value}% off (max ₹${coupon.max_discount})`
                            : `₹${coupon.discount_value} off`
                          }
                        </div>
                        
                        {/* Min Order */}
                        <div style={{ fontSize: '0.85rem', color: '#6b7280' }}>
                          💰 Min order: ₹{coupon.min_order}
                        </div>
                        
                        {/* Warning if not eligible */}
                        {!isEligible && (
                          <div style={{ fontSize: '0.85rem', color: '#ef4444', marginTop: '5px', fontWeight: '600' }}>
                            ⚠️ Add ₹{coupon.min_order - orderAmount} more to use this
                          </div>
                        )}
                      </div>
                      
                      {/* Apply Button */}
                      <button
                        onClick={() => applyCoupon(coupon.code)}
                        disabled={!isEligible}
                        style={{
                          padding: '10px 20px',
                          background: isEligible ? '#10b981' : '#9ca3af',
                          color: 'white',
                          border: 'none',
                          borderRadius: '6px',
                          cursor: isEligible ? 'pointer' : 'not-allowed',
                          fontWeight: '600'
                        }}
                      >
                        {isEligible ? '✅ Apply' : '🔒 Locked'}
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
