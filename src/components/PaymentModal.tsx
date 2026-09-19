import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { CreditCard } from 'lucide-react';
import toast from 'react-hot-toast';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  booking: {
    id: number;
    service_type: string;
    service_date: string;
    time: string;
    location: string;
  };
  amount: number;
  onPaymentSuccess: () => void;
}

export default function PaymentModal({ 
  isOpen, 
  onClose, 
  booking, 
  amount, 
  onPaymentSuccess 
}: PaymentModalProps) {
  const [loading, setLoading] = useState(false);

  const handlePayment = async () => {
    setLoading(true);
    // Simulate payment processing
    setTimeout(() => {
      setLoading(false);
      onPaymentSuccess();
      onClose();
      toast.success('Payment successful! (Demo)', {
        duration: 3000,
        style: {
          background: '#10b981',
          color: 'white',
        },
      });
    }, 2000);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            Complete Payment
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="p-4 bg-gray-50 rounded-lg">
            <h3 className="font-medium">{booking.service_type}</h3>
            <p className="text-sm text-gray-600">Date: {booking.service_date}</p>
            <p className="text-sm text-gray-600">Time: {booking.time}</p>
            <p className="text-sm text-gray-600">Location: {booking.location}</p>
          </div>

          <div className="text-center">
            <p className="text-2xl font-bold">₹{amount}</p>
          </div>

          <div className="flex gap-3">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button 
              onClick={handlePayment} 
              disabled={loading}
              className="flex-1"
            >
              {loading ? 'Processing...' : `Pay ₹${amount}`}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}