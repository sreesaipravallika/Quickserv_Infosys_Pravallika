// Simple payment service for testing
class PaymentService {
  async createPaymentOrder(bookingId: number, amount: number): Promise<any> {
    console.log('Creating payment order for booking:', bookingId, 'amount:', amount);
    return {
      orderId: 'test_order_123',
      amount: amount * 100,
      currency: 'INR',
      paymentId: 1
    };
  }

  async processPayment(order: any, userDetails: any, onSuccess: any, onError: any): Promise<void> {
    console.log('Processing payment:', order);
    // Simulate successful payment
    setTimeout(() => {
      onSuccess({ success: true });
    }, 1000);
  }

  async getWallet(): Promise<any> {
    console.log('Fetching wallet data');
    return {
      id: 1,
      user_id: 1,
      balance: 500.00,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
  }

  async addMoneyToWallet(amount: number): Promise<any> {
    console.log('Adding money to wallet:', amount);
    return {
      orderId: 'wallet_order_' + Date.now(),
      amount: amount * 100,
      currency: 'INR'
    };
  }

  async getUserPayments(): Promise<any> {
    console.log('Fetching user payments');
    return {
      payments: [
        {
          id: 1,
          booking_id: 1,
          amount: 299,
          payment_method: 'razorpay',
          status: 'SUCCESS',
          created_at: new Date(Date.now() - 86400000).toISOString(),
          booking: {
            service_type: 'Haircut & Styling',
            service_date: '2024-04-20'
          }
        },
        {
          id: 2,
          booking_id: 2,
          amount: 199,
          payment_method: 'wallet',
          status: 'SUCCESS',
          created_at: new Date(Date.now() - 172800000).toISOString(),
          booking: {
            service_type: 'Quick Repairs',
            service_date: '2024-04-18'
          }
        }
      ]
    };
  }
}

export const paymentService = new PaymentService();
export default paymentService;