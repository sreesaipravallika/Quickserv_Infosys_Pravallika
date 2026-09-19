import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Tag, Loader2, CheckCircle2, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';

interface PriceBreakdown {
  subtotal: string;
  service_charge: string;
  gst: string;
  discount: string;
  total: string;
}

interface Coupon {
  id: number;
  code: string;
  discount_type: string;
  discount_value: number;
}

interface PriceCalculatorProps {
  basePrice: number;
  serviceType?: string;
  treatmentType?: string;
  userId?: number;
  onPriceCalculated: (breakdown: PriceBreakdown, coupon?: Coupon) => void;
}

export default function PriceCalculator({
  basePrice,
  serviceType,
  treatmentType,
  userId,
  onPriceCalculated
}: PriceCalculatorProps) {
  const [couponCode, setCouponCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [validating, setValidating] = useState(false);
  const [breakdown, setBreakdown] = useState<PriceBreakdown | null>(null);
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponError, setCouponError] = useState('');
  const [availableCoupons, setAvailableCoupons] = useState<any[]>([]);

  // Calculate price on mount and when dependencies change
  useEffect(() => {
    calculatePrice();
  }, [basePrice, treatmentType]);

  // Fetch available coupons
  useEffect(() => {
    fetchAvailableCoupons();
  }, []);

  const fetchAvailableCoupons = async () => {
    try {
      console.log('Fetching coupons from API...');
      const response = await fetch('http://localhost:8080/api/coupons/available');
      console.log('Response status:', response.status);
      
      if (response.ok) {
        const data = await response.json();
        console.log('API Response:', data);
        console.log('Available coupons:', data.coupons);
        
        if (data.coupons && data.coupons.length > 0) {
          setAvailableCoupons(data.coupons);
        } else {
          console.warn('No coupons returned from API, using defaults');
          setAvailableCoupons([
            {
              id: 1,
              code: "FIRST50",
              discount_type: "percentage",
              discount_value: 50,
              min_order: 200,
              max_discount: 100
            },
            {
              id: 2,
              code: "SAVE100",
              discount_type: "fixed",
              discount_value: 100,
              min_order: 500,
              max_discount: 100
            },
            {
              id: 3,
              code: "WELCOME20",
              discount_type: "percentage",
              discount_value: 20,
              min_order: 300,
              max_discount: 150
            }
          ]);
        }
      } else {
        console.error('API returned error status:', response.status);
        throw new Error('API error');
      }
    } catch (error) {
      console.error('Failed to fetch coupons:', error);
      // Set default coupons if API fails
      setAvailableCoupons([
        {
          id: 1,
          code: "FIRST50",
          discount_type: "percentage",
          discount_value: 50,
          min_order: 200,
          max_discount: 100
        },
        {
          id: 2,
          code: "SAVE100",
          discount_type: "fixed",
          discount_value: 100,
          min_order: 500,
          max_discount: 100
        },
        {
          id: 3,
          code: "WELCOME20",
          discount_type: "percentage",
          discount_value: 20,
          min_order: 300,
          max_discount: 150
        }
      ]);
    }
  };

  const calculatePrice = async (coupon?: string) => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:8080/api/bookings/calculate-price', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          serviceType,
          treatmentType,
          basePrice,
          couponCode: coupon || couponCode,
          userId
        })
      });

      if (response.ok) {
        const data = await response.json();
        setBreakdown(data.breakdown);
        if (data.coupon) {
          setAppliedCoupon(data.coupon);
          setCouponError('');
        }
        onPriceCalculated(data.breakdown, data.coupon);
      }
    } catch (error) {
      console.error('Failed to calculate price:', error);
      toast.error('Failed to calculate price');
    } finally {
      setLoading(false);
    }
  };

  const validateCoupon = async () => {
    if (!couponCode.trim()) {
      setCouponError('Please enter a coupon code');
      return;
    }

    setValidating(true);
    setCouponError('');

    try {
      const response = await fetch('http://localhost:8080/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: couponCode,
          orderAmount: breakdown ? parseFloat(breakdown.total) : basePrice,
          userId
        })
      });

      const data = await response.json();

      if (response.ok && data.valid) {
        toast.success('Coupon applied successfully!');
        await calculatePrice(couponCode);
      } else {
        setCouponError(data.message || 'Invalid coupon code');
        toast.error(data.message || 'Invalid coupon code');
      }
    } catch (error) {
      console.error('Failed to validate coupon:', error);
      setCouponError('Failed to validate coupon');
      toast.error('Failed to validate coupon');
    } finally {
      setValidating(false);
    }
  };

  const removeCoupon = () => {
    setCouponCode('');
    setAppliedCoupon(null);
    setCouponError('');
    calculatePrice('');
  };

  const applySuggestedCoupon = (code: string) => {
    setCouponCode(code);
    setCouponError('');
  };

  if (loading && !breakdown) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin" />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Price Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Price Breakdown</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {breakdown && (
            <>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-medium">₹{breakdown.subtotal}</span>
              </div>
              
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Service Charge (5%)</span>
                <span className="font-medium">₹{breakdown.service_charge}</span>
              </div>
              
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">GST (18%)</span>
                <span className="font-medium">₹{breakdown.gst}</span>
              </div>

              {parseFloat(breakdown.discount) > 0 && (
                <div className="flex justify-between text-sm text-green-600">
                  <span className="flex items-center gap-1">
                    <Tag className="h-4 w-4" />
                    Discount
                  </span>
                  <span className="font-medium">-₹{breakdown.discount}</span>
                </div>
              )}

              <Separator />

              <div className="flex justify-between text-lg font-bold">
                <span>Total Amount</span>
                <span className="text-primary">₹{breakdown.total}</span>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Coupon Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Tag className="h-5 w-5" />
            Apply Coupon Code
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {!appliedCoupon ? (
            <>
              <div className="flex gap-2">
                <div className="flex-1">
                  <Input
                    placeholder="Enter coupon code"
                    value={couponCode}
                    onChange={(e) => {
                      setCouponCode(e.target.value.toUpperCase());
                      setCouponError('');
                    }}
                    className={couponError ? 'border-red-500' : ''}
                  />
                  {couponError && (
                    <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                      <XCircle className="h-3 w-3" />
                      {couponError}
                    </p>
                  )}
                </div>
                <Button 
                  onClick={validateCoupon}
                  disabled={validating || !couponCode.trim()}
                >
                  {validating ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    'Apply'
                  )}
                </Button>
              </div>

              {/* Available Coupons - Right below Apply button */}
              <div className="space-y-2 pt-2 border-t">
                <Label className="text-sm font-semibold">
                  Available Coupons
                </Label>
                {availableCoupons.length > 0 ? (
                  <div className="space-y-2">
                    {availableCoupons.slice(0, 3).map((coupon) => (
                      <div
                        key={coupon.id}
                        className="flex items-center justify-between p-3 border rounded-lg hover:bg-accent cursor-pointer transition-colors"
                        onClick={() => applySuggestedCoupon(coupon.code)}
                      >
                        <div className="flex-1">
                          <p className="font-semibold text-sm">{coupon.code}</p>
                          <p className="text-xs text-muted-foreground">
                            {coupon.discount_type === 'percentage' 
                              ? `${coupon.discount_value}% off (max ₹${coupon.max_discount})`
                              : `₹${coupon.discount_value} off`
                            }
                            {' • Min order ₹{coupon.min_order}'}
                          </p>
                        </div>
                        <Button variant="ghost" size="sm">
                          Apply
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-4 text-sm text-muted-foreground">
                    Loading coupons...
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center justify-between p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-green-600" />
                <div>
                  <p className="font-semibold text-green-900">{appliedCoupon.code}</p>
                  <p className="text-sm text-green-700">
                    {appliedCoupon.discount_type === 'percentage'
                      ? `${appliedCoupon.discount_value}% discount applied`
                      : `₹${appliedCoupon.discount_value} discount applied`
                    }
                  </p>
                </div>
              </div>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={removeCoupon}
                className="text-green-700 hover:text-green-900"
              >
                Remove
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
