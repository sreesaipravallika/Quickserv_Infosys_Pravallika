import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const DB_FILE = join(__dirname, 'database.json');

// Initialize database file
if (!fs.existsSync(DB_FILE)) {
  fs.writeFileSync(DB_FILE, JSON.stringify({ users: [], bookings: [], nextUserId: 1, nextBookingId: 1 }, null, 2));
}

class JSONDatabase {
  constructor() {
    this.data = this.load();
    // Save to persist any new fields added during load
    this.save();
  }

  load() {
    try {
      const data = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
      // Ensure reviews array exists
      if (!data.reviews) {
        data.reviews = [];
        data.nextReviewId = 1;
      }
      // Ensure categories array exists
      if (!data.categories) {
        data.categories = [
          { id: 1, name: 'Plumbing', description: 'Water pipe repairs, installations, and maintenance', icon: '🔧', color: '#3B82F6', is_active: true, created_at: new Date().toISOString() },
          { id: 2, name: 'Electrical', description: 'Electrical installations, repairs, and maintenance', icon: '⚡', color: '#F59E0B', is_active: true, created_at: new Date().toISOString() },
          { id: 3, name: 'Cleaning', description: 'Home and office cleaning services', icon: '🧹', color: '#10B981', is_active: true, created_at: new Date().toISOString() },
          { id: 4, name: 'Salon & Spa', description: 'Beauty and wellness services', icon: '💄', color: '#EC4899', is_active: true, created_at: new Date().toISOString() },
          { id: 5, name: 'Appliance Repair', description: 'Repair and maintenance of home appliances', icon: '🔨', color: '#8B5CF6', is_active: true, created_at: new Date().toISOString() },
          { id: 6, name: 'Pest Control', description: 'Pest elimination and prevention services', icon: '🐛', color: '#EF4444', is_active: true, created_at: new Date().toISOString() }
        ];
        data.nextCategoryId = 7;
      }
      // Ensure payments array exists
      if (!data.payments) {
        data.payments = [];
        data.nextPaymentId = 1;
      }
      // Ensure wallet array exists
      if (!data.wallets) {
        data.wallets = [];
        data.nextWalletId = 1;
      }
      // Ensure notifications array exists
      if (!data.notifications) {
        data.notifications = [];
        data.nextNotificationId = 1;
      }
      // Ensure coupons array exists
      if (!data.coupons) {
        data.coupons = [
          {
            id: 1,
            code: "FIRST50",
            discount_type: "percentage",
            discount_value: 50,
            min_order: 200,
            max_discount: 100,
            valid_from: "2024-01-01",
            valid_until: "2027-12-31",
            usage_limit: 1000,
            used_count: 0,
            is_active: true,
            created_at: new Date().toISOString()
          },
          {
            id: 2,
            code: "SAVE100",
            discount_type: "fixed",
            discount_value: 100,
            min_order: 500,
            max_discount: 100,
            valid_from: "2024-01-01",
            valid_until: "2027-12-31",
            usage_limit: 500,
            used_count: 0,
            is_active: true,
            created_at: new Date().toISOString()
          },
          {
            id: 3,
            code: "WELCOME20",
            discount_type: "percentage",
            discount_value: 20,
            min_order: 300,
            max_discount: 150,
            valid_from: "2024-01-01",
            valid_until: "2027-12-31",
            usage_limit: 2000,
            used_count: 0,
            is_active: true,
            created_at: new Date().toISOString()
          }
        ];
        data.nextCouponId = 4;
      }
      // Ensure provider_availability array exists
      if (!data.provider_availability) {
        data.provider_availability = [];
        data.nextAvailabilityId = 1;
      }
      // Ensure coupon_usage array exists
      if (!data.coupon_usage) {
        data.coupon_usage = [];
        data.nextCouponUsageId = 1;
      }
      return data;
    } catch {
      return { 
        users: [], 
        bookings: [], 
        reviews: [], 
        categories: [
          { id: 1, name: 'Plumbing', description: 'Water pipe repairs, installations, and maintenance', icon: '🔧', color: '#3B82F6', is_active: true, created_at: new Date().toISOString() },
          { id: 2, name: 'Electrical', description: 'Electrical installations, repairs, and maintenance', icon: '⚡', color: '#F59E0B', is_active: true, created_at: new Date().toISOString() },
          { id: 3, name: 'Cleaning', description: 'Home and office cleaning services', icon: '🧹', color: '#10B981', is_active: true, created_at: new Date().toISOString() },
          { id: 4, name: 'Salon & Spa', description: 'Beauty and wellness services', icon: '💄', color: '#EC4899', is_active: true, created_at: new Date().toISOString() },
          { id: 5, name: 'Appliance Repair', description: 'Repair and maintenance of home appliances', icon: '🔨', color: '#8B5CF6', is_active: true, created_at: new Date().toISOString() },
          { id: 6, name: 'Pest Control', description: 'Pest elimination and prevention services', icon: '🐛', color: '#EF4444', is_active: true, created_at: new Date().toISOString() }
        ],
        payments: [],
        wallets: [],
        notifications: [],
        nextUserId: 1, 
        nextBookingId: 1, 
        nextReviewId: 1, 
        nextCategoryId: 7,
        nextPaymentId: 1,
        nextWalletId: 1,
        nextNotificationId: 1 
      };
    }
  }

  save() {
    fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2));
  }

  prepare(query) {
    return {
      run: (...params) => {
        if (query.includes('INSERT INTO users')) {
          const [name, email, password, role, phone, location, businessName, serviceCategory, experience, serviceCharge, certifications, portfolioImages] = params;
          const user = {
            id: this.data.nextUserId++,
            name,
            email,
            password,
            role,
            phone: phone || null,
            location: location || null,
            business_name: businessName || null,
            service_category: serviceCategory || null,
            experience: experience || null,
            service_charge: serviceCharge || null,
            certifications: certifications || null,
            portfolio_images: portfolioImages || null,
            is_available: true,
            is_blocked: false,
            average_rating: 0,
            total_reviews: 0,
            created_at: new Date().toISOString()
          };
          this.data.users.push(user);
          this.save();
          return { lastInsertRowid: user.id };
        }
        
        if (query.includes('INSERT INTO bookings')) {
          const [customerId, providerId, serviceType, location, bookingDate, serviceDate, time, description, status] = params;
          const booking = {
            id: this.data.nextBookingId++,
            customer_id: customerId,
            provider_id: providerId,
            service_type: serviceType,
            location,
            booking_date: bookingDate,
            service_date: serviceDate,
            time,
            description: description || '',
            status: status || 'PENDING',
            created_at: new Date().toISOString()
          };
          this.data.bookings.push(booking);
          this.save();
          return { lastInsertRowid: booking.id };
        }

        if (query.includes('INSERT INTO categories')) {
          const [name, description, icon, color] = params;
          const category = {
            id: this.data.nextCategoryId++,
            name,
            description: description || '',
            icon: icon || '📋',
            color: color || '#6B7280',
            is_active: true,
            created_at: new Date().toISOString()
          };
          this.data.categories.push(category);
          this.save();
          return { lastInsertRowid: category.id };
        }

        if (query.includes('INSERT INTO reviews')) {
          const [bookingId, customerId, providerId, rating, comment, photos] = params;
          const review = {
            id: this.data.nextReviewId++,
            booking_id: bookingId,
            customer_id: customerId,
            provider_id: providerId,
            rating,
            comment: comment || '',
            photos: photos || null,
            is_flagged: false,
            admin_response: null,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          };
          this.data.reviews.push(review);
          
          // Update provider's average rating
          this.updateProviderRating(providerId);
          
          this.save();
          return { lastInsertRowid: review.id };
        }

        if (query.includes('INSERT INTO payments')) {
          const [bookingId, userId, amount, paymentMethod, razorpayOrderId, razorpayPaymentId, status] = params;
          const payment = {
            id: this.data.nextPaymentId++,
            booking_id: bookingId,
            user_id: userId,
            amount: parseFloat(amount),
            payment_method: paymentMethod,
            razorpay_order_id: razorpayOrderId,
            razorpay_payment_id: razorpayPaymentId || null,
            status: status || 'PENDING',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          };
          this.data.payments.push(payment);
          this.save();
          return { lastInsertRowid: payment.id };
        }

        if (query.includes('INSERT INTO wallets')) {
          const [userId, balance] = params;
          const wallet = {
            id: this.data.nextWalletId++,
            user_id: userId,
            balance: parseFloat(balance || 0),
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          };
          this.data.wallets.push(wallet);
          this.save();
          return { lastInsertRowid: wallet.id };
        }

        if (query.includes('INSERT INTO notifications')) {
          const [userId, title, message, type, relatedId] = params;
          const notification = {
            id: this.data.nextNotificationId++,
            user_id: userId,
            title,
            message,
            type: type || 'info',
            related_id: relatedId || null,
            is_read: false,
            created_at: new Date().toISOString()
          };
          this.data.notifications.push(notification);
          this.save();
          return { lastInsertRowid: notification.id };
        }

        if (query.includes('UPDATE bookings SET status')) {
          const [status, id] = params;
          const booking = this.data.bookings.find(b => b.id === id);
          if (booking) {
            booking.status = status;
            this.save();
          }
          return;
        }

        if (query.includes('UPDATE categories SET')) {
          if (query.includes('name')) {
            const [name, description, icon, color, id] = params;
            const category = this.data.categories.find(c => c.id === id);
            if (category) {
              category.name = name;
              category.description = description;
              category.icon = icon;
              category.color = color;
              this.save();
            }
          } else if (query.includes('is_active')) {
            const [isActive, id] = params;
            const category = this.data.categories.find(c => c.id === id);
            if (category) {
              category.is_active = isActive;
              this.save();
            }
          }
          return;
        }

        if (query.includes('UPDATE reviews SET')) {
          if (query.includes('rating')) {
            const [rating, comment, id] = params;
            const review = this.data.reviews.find(r => r.id === id);
            if (review) {
              review.rating = rating;
              review.comment = comment;
              review.updated_at = new Date().toISOString();
              this.updateProviderRating(review.provider_id);
              this.save();
            }
          } else if (query.includes('is_flagged')) {
            const [isFlagged, id] = params;
            const review = this.data.reviews.find(r => r.id === id);
            if (review) {
              review.is_flagged = isFlagged;
              this.save();
            }
          }
          return;
        }

        if (query.includes('UPDATE payments SET')) {
          if (query.includes('status')) {
            const [status, razorpayPaymentId, id] = params;
            const payment = this.data.payments.find(p => p.id === id);
            if (payment) {
              payment.status = status;
              if (razorpayPaymentId) payment.razorpay_payment_id = razorpayPaymentId;
              payment.updated_at = new Date().toISOString();
              this.save();
            }
          }
          return;
        }

        if (query.includes('UPDATE wallets SET')) {
          const [balance, id] = params;
          const wallet = this.data.wallets.find(w => w.user_id === id);
          if (wallet) {
            wallet.balance = parseFloat(balance);
            wallet.updated_at = new Date().toISOString();
            this.save();
          }
          return;
        }

        if (query.includes('UPDATE notifications SET')) {
          const [isRead, id] = params;
          const notification = this.data.notifications.find(n => n.id === id);
          if (notification) {
            notification.is_read = isRead;
            this.save();
          }
          return;
        }

        if (query.includes('DELETE FROM categories')) {
          const [id] = params;
          const categoryIndex = this.data.categories.findIndex(c => c.id === id);
          if (categoryIndex !== -1) {
            this.data.categories.splice(categoryIndex, 1);
            this.save();
          }
          return;
        }

        if (query.includes('DELETE FROM reviews')) {
          const [id] = params;
          const reviewIndex = this.data.reviews.findIndex(r => r.id === id);
          if (reviewIndex !== -1) {
            const providerId = this.data.reviews[reviewIndex].provider_id;
            this.data.reviews.splice(reviewIndex, 1);
            this.updateProviderRating(providerId);
            this.save();
          }
          return;
        }
      },
      get: (...params) => {
        if (query.includes('SELECT id FROM users WHERE email')) {
          return this.data.users.find(u => u.email === params[0]);
        }
        if (query.includes('SELECT * FROM users WHERE email')) {
          return this.data.users.find(u => u.email === params[0]);
        }
        if (query.includes('SELECT * FROM bookings WHERE id')) {
          return this.data.bookings.find(b => b.id === params[0]);
        }
        if (query.includes('SELECT * FROM categories WHERE id')) {
          return this.data.categories.find(c => c.id === params[0]);
        }
        if (query.includes('SELECT * FROM reviews WHERE id')) {
          return this.data.reviews.find(r => r.id === params[0]);
        }
        if (query.includes('SELECT * FROM payments WHERE id')) {
          return this.data.payments.find(p => p.id === params[0]);
        }
        if (query.includes('SELECT * FROM payments WHERE booking_id')) {
          return this.data.payments.find(p => p.booking_id === params[0]);
        }
        if (query.includes('SELECT * FROM wallets WHERE user_id')) {
          return this.data.wallets.find(w => w.user_id === params[0]);
        }
        if (query.includes('SELECT id, name, email, role')) {
          return this.data.users.find(u => u.id === params[0]);
        }
        if (query.includes('COUNT')) {
          if (query.includes("role = 'customer'")) return { count: this.data.users.filter(u => u.role === 'customer').length };
          if (query.includes("role = 'provider'")) return { count: this.data.users.filter(u => u.role === 'provider').length };
          if (query.includes("role = 'admin'")) return { count: this.data.users.filter(u => u.role === 'admin').length };
          if (query.includes('FROM users')) return { count: this.data.users.length };
          if (query.includes('FROM reviews WHERE provider_id')) return { count: this.data.reviews.filter(r => r.provider_id === params[0]).length };
          if (query.includes('FROM bookings')) {
            if (query.includes("status = 'pending'") || query.includes("status = 'PENDING'")) {
              return { count: this.data.bookings.filter(b => b.status === 'pending' || b.status === 'PENDING').length };
            }
            return { count: this.data.bookings.length };
          }
        }
        if (query.includes('AVG(rating)')) {
          const reviews = this.data.reviews.filter(r => r.provider_id === params[0]);
          if (reviews.length === 0) return { avg: 0 };
          const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
          return { avg: sum / reviews.length };
        }
      },
      all: (...params) => {
        if (query.includes('FROM users WHERE role')) {
          return this.data.users.filter(u => u.role === params[0]);
        }
        if (query.includes('FROM users')) {
          return this.data.users;
        }
        if (query.includes('FROM categories WHERE is_active')) {
          return this.data.categories.filter(c => c.is_active === params[0]);
        }
        if (query.includes('FROM categories')) {
          return this.data.categories;
        }
        if (query.includes('FROM reviews WHERE provider_id')) {
          const reviews = this.data.reviews.filter(r => r.provider_id === params[0]);
          return reviews.map(r => {
            const customer = this.data.users.find(u => u.id === r.customer_id);
            const booking = this.data.bookings.find(b => b.id === r.booking_id);
            return {
              ...r,
              customer_name: customer?.name,
              customer_email: customer?.email,
              service_type: booking?.service_type
            };
          });
        }
        if (query.includes('FROM reviews WHERE customer_id')) {
          const reviews = this.data.reviews.filter(r => r.customer_id === params[0]);
          return reviews.map(r => {
            const provider = this.data.users.find(u => u.id === r.provider_id);
            const booking = this.data.bookings.find(b => b.id === r.booking_id);
            return {
              ...r,
              provider_name: provider?.name,
              provider_business_name: provider?.business_name,
              service_type: booking?.service_type
            };
          });
        }
        if (query.includes('FROM reviews')) {
          return this.data.reviews.map(r => {
            const customer = this.data.users.find(u => u.id === r.customer_id);
            const provider = this.data.users.find(u => u.id === r.provider_id);
            const booking = this.data.bookings.find(b => b.id === r.booking_id);
            return {
              ...r,
              customer_name: customer?.name,
              provider_name: provider?.name,
              provider_business_name: provider?.business_name,
              service_type: booking?.service_type
            };
          });
        }
        if (query.includes('FROM bookings')) {
          let bookings = this.data.bookings;
          
          // Filter by customer_id
          if (query.includes('WHERE b.customer_id')) {
            bookings = bookings.filter(b => b.customer_id === params[0]);
          }
          
          // Filter by provider_id
          if (query.includes('WHERE b.provider_id')) {
            bookings = bookings.filter(b => b.provider_id === params[0]);
          }
          
          // Add user information
          return bookings.map(b => {
            const customer = this.data.users.find(u => u.id === b.customer_id);
            const provider = b.provider_id ? this.data.users.find(u => u.id === b.provider_id) : null;
            
            return {
              ...b,
              customer_name: customer?.name,
              customer_email: customer?.email,
              customer_phone: customer?.phone,
              customer_location: customer?.location,
              provider_name: provider?.name,
              provider_business_name: provider?.business_name,
              provider_phone: provider?.phone
            };
          });
        }
        if (query.includes('FROM payments WHERE user_id')) {
          return this.data.payments.filter(p => p.user_id === params[0]);
        }
        if (query.includes('FROM payments')) {
          return this.data.payments;
        }
        if (query.includes('FROM wallets')) {
          return this.data.wallets;
        }
        if (query.includes('FROM notifications WHERE user_id')) {
          return this.data.notifications.filter(n => n.user_id === params[0]).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        }
        if (query.includes('FROM notifications')) {
          return this.data.notifications;
        }
      }
    };
  }

  updateProviderRating(providerId) {
    const reviews = this.data.reviews.filter(r => r.provider_id === providerId);
    const provider = this.data.users.find(u => u.id === providerId);
    
    if (provider) {
      if (reviews.length === 0) {
        provider.average_rating = 0;
        provider.total_reviews = 0;
      } else {
        const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
        provider.average_rating = parseFloat((sum / reviews.length).toFixed(2));
        provider.total_reviews = reviews.length;
      }
    }
  }
}

const db = new JSONDatabase();
console.log('✅ JSON Database initialized successfully');

export default db;
