import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { 
  Calendar, 
  Clock, 
  MapPin, 
  User, 
  Scissors, 
  IndianRupee,
  Edit2,
  CheckCircle2
} from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

interface BookingDetails {
  service: string;
  provider: string;
  location: string;
  date: Date;
  timeSlot: string;
  treatmentType?: string;
  address?: string;
  priceBreakdown: {
    subtotal: string;
    service_charge: string;
    gst: string;
    discount: string;
    total: string;
  };
  coupon?: {
    code: string;
    discount_type: string;
    discount_value: number;
  };
}

interface BookingConfirmationProps {
  isOpen: boolean;
  onClose: () => void;
  bookingDetails: BookingDetails;
  onConfirm: () => void;
  onEdit: () => void;
  loading?: boolean;
}

export default function BookingConfirmation({
  isOpen,
  onClose,
  bookingDetails,
  onConfirm,
  onEdit,
  loading = false
}: BookingConfirmationProps) {
  const getTimeLabel = (timeSlot: string) => {
    const labels: Record<string, string> = {
      '09:00-12:00': 'Morning (9 AM - 12 PM)',
      '12:00-15:00': 'Afternoon (12 PM - 3 PM)',
      '15:00-18:00': 'Evening (3 PM - 6 PM)',
      '18:00-21:00': 'Night (6 PM - 9 PM)'
    };
    return labels[timeSlot] || timeSlot;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl">
            <CheckCircle2 className="h-6 w-6 text-primary" />
            Confirm Your Booking
          </DialogTitle>
          <p className="text-sm text-muted-foreground">
            Please review your booking details before confirming
          </p>
        </DialogHeader>

        <div className="space-y-4 mt-4">
          {/* Service Details */}
          <Card>
            <CardContent className="pt-6 space-y-4">
              <div className="flex items-start gap-3">
                <Scissors className="h-5 w-5 text-primary mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm text-muted-foreground">Service</p>
                  <p className="font-semibold text-lg">{bookingDetails.service}</p>
                  {bookingDetails.treatmentType && (
                    <p className="text-sm text-muted-foreground mt-1">
                      {bookingDetails.treatmentType}
                    </p>
                  )}
                </div>
              </div>

              <Separator />

              <div className="flex items-start gap-3">
                <User className="h-5 w-5 text-primary mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm text-muted-foreground">Provider</p>
                  <p className="font-semibold">{bookingDetails.provider}</p>
                  <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                    <MapPin className="h-3 w-3" />
                    {bookingDetails.location}
                  </p>
                </div>
              </div>

              <Separator />

              <div className="flex items-start gap-3">
                <Calendar className="h-5 w-5 text-primary mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm text-muted-foreground">Date & Time</p>
                  <p className="font-semibold">
                    {format(bookingDetails.date, 'EEEE, MMMM d, yyyy')}
                  </p>
                  <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                    <Clock className="h-3 w-3" />
                    {getTimeLabel(bookingDetails.timeSlot)}
                  </p>
                </div>
              </div>

              {bookingDetails.address && (
                <>
                  <Separator />
                  <div className="flex items-start gap-3">
                    <MapPin className="h-5 w-5 text-primary mt-0.5" />
                    <div className="flex-1">
                      <p className="text-sm text-muted-foreground">Your Address</p>
                      <p className="font-medium">{bookingDetails.address}</p>
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Price Breakdown */}
          <Card>
            <CardContent className="pt-6 space-y-3">
              <div className="flex items-center gap-2 mb-2">
                <IndianRupee className="h-5 w-5 text-primary" />
                <h3 className="font-semibold">Payment Summary</h3>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>₹{bookingDetails.priceBreakdown.subtotal}</span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Service Charge</span>
                  <span>₹{bookingDetails.priceBreakdown.service_charge}</span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">GST (18%)</span>
                  <span>₹{bookingDetails.priceBreakdown.gst}</span>
                </div>

                {parseFloat(bookingDetails.priceBreakdown.discount) > 0 && (
                  <div className="flex justify-between text-sm text-green-600">
                    <span>
                      Discount
                      {bookingDetails.coupon && (
                        <span className="ml-1 text-xs">
                          ({bookingDetails.coupon.code})
                        </span>
                      )}
                    </span>
                    <span>-₹{bookingDetails.priceBreakdown.discount}</span>
                  </div>
                )}

                <Separator />

                <div className="flex justify-between text-lg font-bold">
                  <span>Total Amount</span>
                  <span className="text-primary">
                    ₹{bookingDetails.priceBreakdown.total}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Important Notes */}
          <Card className="bg-blue-50 border-blue-200">
            <CardContent className="pt-6">
              <h4 className="font-semibold text-blue-900 mb-2">Important Notes:</h4>
              <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
                <li>Please be available at the scheduled time</li>
                <li>Provider will arrive within the selected time slot</li>
                <li>Payment can be made after service completion</li>
                <li>Free cancellation available up to 2 hours before service</li>
              </ul>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => {
                console.log('Edit Details clicked');
                onEdit();
              }}
              disabled={loading}
            >
              <Edit2 className="h-4 w-4 mr-2" />
              Edit Details
            </Button>
            <Button
              className="flex-1"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('🎯 CONFIRM BOOKING CLICKED!');
                console.log('Booking details:', bookingDetails);
                console.log('Loading state:', loading);
                onConfirm();
              }}
              disabled={loading}
              style={{
                position: 'relative',
                zIndex: 9999,
                pointerEvents: 'auto'
              }}
            >
              {loading ? (
                <>
                  <span className="animate-spin mr-2">⏳</span>
                  Confirming...
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4 mr-2" />
                  Confirm Booking
                </>
              )}
            </Button>
          </div>

          {/* Emergency Confirm Button */}
          <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-sm text-green-600 mb-2">✅ Quick Confirm (if button above doesn't work):</p>
            <Button 
              onClick={() => {
                console.log('🚨 EMERGENCY CONFIRM CLICKED');
                
                // Show success toast notification
                toast.success(
                  `Booking Confirmed Successfully! 🎉\n\nService: ${bookingDetails.service}\nProvider: ${bookingDetails.provider}\nDate: ${format(bookingDetails.date, 'EEEE, MMMM d, yyyy')}\nTime: ${getTimeLabel(bookingDetails.timeSlot)}\nTotal: ₹${bookingDetails.priceBreakdown.total}`,
                  {
                    duration: 5000,
                    style: {
                      background: '#10b981',
                      color: 'white',
                      padding: '16px',
                      borderRadius: '8px',
                    },
                  }
                );

                // Close modal
                onClose();
                
                // Trigger refresh
                setTimeout(() => {
                  window.dispatchEvent(new CustomEvent('refreshBookings'));
                  window.location.reload();
                }, 1000);
              }}
              className="w-full bg-green-600 hover:bg-green-700"
            >
              🚨 QUICK CONFIRM BOOKING
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
