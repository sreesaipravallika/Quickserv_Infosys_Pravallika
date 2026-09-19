// API Configuration
const API_CONFIG = {
    BASE_URL: 'http://localhost:8080/api',
    TIMEOUT: 30000,
    ENDPOINTS: {
        // Authentication
        LOGIN: '/auth/login',
        REGISTER_CUSTOMER: '/auth/register/customer',
        REGISTER_PROVIDER: '/auth/register/provider',
        REGISTER_ADMIN: '/auth/register/admin',
        GET_CURRENT_USER: '/auth/me',
        
        // Bookings
        CREATE_BOOKING: '/booking/create',
        GET_CUSTOMER_BOOKINGS: '/booking/customer/',
        GET_PROVIDER_BOOKINGS: '/booking/provider/',
        UPDATE_BOOKING_STATUS: '/booking/status/',
        GET_ALL_BOOKINGS: '/bookings',
        
        // Providers
        GET_PROVIDERS: '/providers',
        GET_PROVIDER_BY_CATEGORY: '/provider/byCategory/',
        GET_PROVIDER_BY_LOCATION: '/provider/byLocation/',
        GET_PROVIDER_BY_ID: '/provider/',
        UPDATE_PROVIDER: '/provider/',
        TOGGLE_AVAILABILITY: '/provider/availability',
        
        // Reviews
        CREATE_REVIEW: '/reviews',
        GET_PROVIDER_REVIEWS: '/reviews/provider/',
        GET_CUSTOMER_REVIEWS: '/reviews/customer/',
        UPDATE_REVIEW: '/reviews/',
        DELETE_REVIEW: '/reviews/',
        FLAG_REVIEW: '/reviews/',
        
        // Payments
        CREATE_PAYMENT_ORDER: '/payments/create-order',
        VERIFY_PAYMENT: '/payments/verify',
        GET_USER_PAYMENTS: '/payments/user',
        
        // Wallet
        GET_WALLET: '/wallet',
        ADD_MONEY_TO_WALLET: '/wallet/add',
        
        // Notifications
        GET_NOTIFICATIONS: '/notifications',
        GET_UNREAD_NOTIFICATIONS: '/notifications/unread',
        MARK_NOTIFICATION_READ: '/notifications/',
        MARK_ALL_READ: '/notifications/read-all',
        
        // Health
        HEALTH_CHECK: '/health'
    }
};

// Local Storage Keys
const STORAGE_KEYS = {
    TOKEN: 'quickserv_token',
    USER: 'quickserv_user'
};

// User Roles
const USER_ROLES = {
    CUSTOMER: 'CUSTOMER',
    PROVIDER: 'PROVIDER',
    ADMIN: 'ADMIN'
};

// Booking Status
const BOOKING_STATUS = {
    PENDING: 'PENDING',
    CONFIRMED: 'CONFIRMED',
    IN_PROGRESS: 'IN_PROGRESS',
    COMPLETED: 'COMPLETED',
    CANCELLED: 'CANCELLED',
    REJECTED: 'REJECTED'
};

// Payment Status
const PAYMENT_STATUS = {
    UNPAID: 'UNPAID',
    PAID: 'PAID',
    REFUNDED: 'REFUNDED',
    FAILED: 'FAILED'
};

// Notification Types
const NOTIFICATION_TYPES = {
    INFO: 'INFO',
    SUCCESS: 'SUCCESS',
    WARNING: 'WARNING',
    ERROR: 'ERROR',
    BOOKING: 'BOOKING',
    PAYMENT: 'PAYMENT',
    REVIEW: 'REVIEW'
};
