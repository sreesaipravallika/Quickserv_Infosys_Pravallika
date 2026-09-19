import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Wallet, Plus, IndianRupee, Loader2 } from 'lucide-react';
import { paymentService } from '@/lib/payment';
import { getCurrentUser } from '@/lib/auth';
import toast from 'react-hot-toast';

interface WalletData {
  id: number;
  user_id: number;
  balance: number;
  created_at: string;
  updated_at: string;
}

export default function WalletCard() {
  const [wallet, setWallet] = useState<WalletData | null>(null);
  const [loading, setLoading] = useState(true);
  const [addMoneyLoading, setAddMoneyLoading] = useState(false);
  const [amount, setAmount] = useState('');
  const [isAddMoneyOpen, setIsAddMoneyOpen] = useState(false);

  const user = getCurrentUser();

  const fetchWallet = async () => {
    try {
      const walletData = await paymentService.getWallet();
      setWallet(walletData);
    } catch (error) {
      console.error('Failed to fetch wallet:', error);
      toast.error('Failed to load wallet');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWallet();
  }, []);

  const handleAddMoney = async () => {
    if (!user || !amount || parseFloat(amount) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    setAddMoneyLoading(true);
    try {
      const order = await paymentService.addMoneyToWallet(parseFloat(amount));
      
      // Process payment with Razorpay
      await paymentService.processPayment(
        {
          orderId: order.orderId,
          amount: order.amount,
          currency: order.currency,
          paymentId: 0 // Wallet top-up doesn't need payment ID
        },
        {
          name: user.name,
          email: user.email,
          phone: user.phone || ''
        },
        (response) => {
          toast.success(`₹${amount} added to wallet successfully!`);
          setAmount('');
          setIsAddMoneyOpen(false);
          fetchWallet(); // Refresh wallet balance
        },
        (error) => {
          console.error('Wallet top-up failed:', error);
          toast.error('Failed to add money to wallet');
        }
      );
    } catch (error: any) {
      console.error('Wallet add money error:', error);
      toast.error(error.message || 'Failed to add money to wallet');
    } finally {
      setAddMoneyLoading(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-gradient-to-br from-blue-500 to-purple-600 text-white">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-white">
          <Wallet className="h-5 w-5" />
          QuickServ Wallet
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div>
          <p className="text-blue-100 text-sm">Available Balance</p>
          <div className="flex items-center gap-1">
            <IndianRupee className="h-6 w-6" />
            <span className="text-3xl font-bold">
              {wallet?.balance?.toFixed(2) || '0.00'}
            </span>
          </div>
        </div>

        <Dialog open={isAddMoneyOpen} onOpenChange={setIsAddMoneyOpen}>
          <DialogTrigger asChild>
            <Button variant="secondary" className="w-full">
              <Plus className="h-4 w-4 mr-2" />
              Add Money
            </Button>
          </DialogTrigger>
          
          <DialogContent className="max-w-sm">
            <DialogHeader>
              <DialogTitle>Add Money to Wallet</DialogTitle>
            </DialogHeader>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="amount">Amount</Label>
                <div className="relative">
                  <IndianRupee className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="amount"
                    type="number"
                    placeholder="Enter amount"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="pl-10"
                    min="1"
                    max="50000"
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  Minimum: ₹1, Maximum: ₹50,000
                </p>
              </div>

              {/* Quick amount buttons */}
              <div className="grid grid-cols-3 gap-2">
                {[100, 500, 1000].map((quickAmount) => (
                  <Button
                    key={quickAmount}
                    variant="outline"
                    size="sm"
                    onClick={() => setAmount(quickAmount.toString())}
                  >
                    ₹{quickAmount}
                  </Button>
                ))}
              </div>

              <div className="flex gap-3">
                <Button 
                  variant="outline" 
                  onClick={() => setIsAddMoneyOpen(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button 
                  onClick={handleAddMoney}
                  disabled={addMoneyLoading || !amount || parseFloat(amount) <= 0}
                  className="flex-1"
                >
                  {addMoneyLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    `Add ₹${amount || '0'}`
                  )}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}