// API Service Layer - Handles all REST API calls

class APIService {
    constructor() {
        this.baseUrl = API_CONFIG.BASE_URL;
    }

    // Get auth token from local storage
    getToken() {
        return localStorage.getItem(STORAGE_KEYS.TOKEN);
    }

    // Get auth headers
    getHeaders(includeAuth = true) {
        const headers = {
            'Content-Type': 'application/json'
        };

        if (includeAuth) {
            const token = this.getToken();
            if (token) {
                headers['Authorization'] = `Bearer ${token}`;
            }
        }

        return headers;
    }

    // Generic request method
    async request(endpoint, options = {}) {
        const url = `${this.baseUrl}${endpoint}`;
        const config = {
            ...options,
            headers: this.getHeaders(options.auth !== false)
        };

        try {
            const response = await fetch(url, config);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Request failed');
            }

            return data;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }

    // Authentication APIs
    async login(email, password) {
        return this.request(API_CONFIG.ENDPOINTS.LOGIN, {
            method: 'POST',
            auth: false,
            body: JSON.stringify({ email, password })
        });
    }

    async registerCustomer(userData) {
        return this.request(API_CONFIG.ENDPOINTS.REGISTER_CUSTOMER, {
            method: 'POST',
            auth: false,
            body: JSON.stringify(userData)
        });
    }

    async registerProvider(userData) {
        return this.request(API_CONFIG.ENDPOINTS.REGISTER_PROVIDER, {
            method: 'POST',
            auth: false,
            body: JSON.stringify(userData)
        });
    }

    async registerAdmin(userData) {
        return this.request(API_CONFIG.ENDPOINTS.REGISTER_ADMIN, {
            method: 'POST',
            auth: false,
            body: JSON.stringify(userData)
        });
    }

    async getCurrentUser() {
        return this.request(API_CONFIG.ENDPOINTS.GET_CURRENT_USER, {
            method: 'GET'
        });
    }

    // Booking APIs
    async createBooking(bookingData) {
        return this.request(API_CONFIG.ENDPOINTS.CREATE_BOOKING, {
            method: 'POST',
            body: JSON.stringify(bookingData)
        });
    }

    async getCustomerBookings(customerId) {
        return this.request(`${API_CONFIG.ENDPOINTS.GET_CUSTOMER_BOOKINGS}${customerId}`, {
            method: 'GET'
        });
    }

    async getProviderBookings(providerId) {
        return this.request(`${API_CONFIG.ENDPOINTS.GET_PROVIDER_BOOKINGS}${providerId}`, {
            method: 'GET'
        });
    }

    async updateBookingStatus(bookingId, status, notes = '') {
        return this.request(`${API_CONFIG.ENDPOINTS.UPDATE_BOOKING_STATUS}${bookingId}`, {
            method: 'PUT',
            body: JSON.stringify({ status, notes })
        });
    }

    async getAllBookings() {
        return this.request(API_CONFIG.ENDPOINTS.GET_ALL_BOOKINGS, {
            method: 'GET'
        });
    }

    // Provider APIs
    async getProviders(filters = {}) {
        const params = new URLSearchParams(filters);
        return this.request(`${API_CONFIG.ENDPOINTS.GET_PROVIDERS}?${params}`, {
            method: 'GET',
            auth: false
        });
    }

    async getProvidersByCategory(category) {
        return this.request(`${API_CONFIG.ENDPOINTS.GET_PROVIDER_BY_CATEGORY}${category}`, {
            method: 'GET',
            auth: false
        });
    }

    async getProvidersByLocation(location) {
        return this.request(`${API_CONFIG.ENDPOINTS.GET_PROVIDER_BY_LOCATION}${location}`, {
            method: 'GET',
            auth: false
        });
    }

    async getProviderById(providerId) {
        return this.request(`${API_CONFIG.ENDPOINTS.GET_PROVIDER_BY_ID}${providerId}`, {
            method: 'GET',
            auth: false
        });
    }

    async updateProvider(providerId, updateData) {
        return this.request(`${API_CONFIG.ENDPOINTS.UPDATE_PROVIDER}${providerId}`, {
            method: 'PUT',
            body: JSON.stringify(updateData)
        });
    }

    async toggleAvailability() {
        return this.request(API_CONFIG.ENDPOINTS.TOGGLE_AVAILABILITY, {
            method: 'PUT'
        });
    }

    // Review APIs
    async createReview(reviewData) {
        return this.request(API_CONFIG.ENDPOINTS.CREATE_REVIEW, {
            method: 'POST',
            body: JSON.stringify(reviewData)
        });
    }

    async getProviderReviews(providerId) {
        return this.request(`${API_CONFIG.ENDPOINTS.GET_PROVIDER_REVIEWS}${providerId}`, {
            method: 'GET',
            auth: false
        });
    }

    async getCustomerReviews(customerId) {
        return this.request(`${API_CONFIG.ENDPOINTS.GET_CUSTOMER_REVIEWS}${customerId}`, {
            method: 'GET'
        });
    }

    async updateReview(reviewId, reviewData) {
        return this.request(`${API_CONFIG.ENDPOINTS.UPDATE_REVIEW}${reviewId}`, {
            method: 'PUT',
            body: JSON.stringify(reviewData)
        });
    }

    async deleteReview(reviewId) {
        return this.request(`${API_CONFIG.ENDPOINTS.DELETE_REVIEW}${reviewId}`, {
            method: 'DELETE'
        });
    }

    async flagReview(reviewId, reason) {
        return this.request(`${API_CONFIG.ENDPOINTS.FLAG_REVIEW}${reviewId}/flag`, {
            method: 'PUT',
            body: JSON.stringify({ reason })
        });
    }

    // Payment APIs
    async createPaymentOrder(amount, bookingId = null, type = 'BOOKING') {
        return this.request(API_CONFIG.ENDPOINTS.CREATE_PAYMENT_ORDER, {
            method: 'POST',
            body: JSON.stringify({ amount, bookingId, type })
        });
    }

    async verifyPayment(paymentData) {
        return this.request(API_CONFIG.ENDPOINTS.VERIFY_PAYMENT, {
            method: 'POST',
            body: JSON.stringify(paymentData)
        });
    }

    async getUserPayments() {
        return this.request(API_CONFIG.ENDPOINTS.GET_USER_PAYMENTS, {
            method: 'GET'
        });
    }

    // Wallet APIs
    async getWallet() {
        return this.request(API_CONFIG.ENDPOINTS.GET_WALLET, {
            method: 'GET'
        });
    }

    async addMoneyToWallet(amount) {
        return this.request(API_CONFIG.ENDPOINTS.ADD_MONEY_TO_WALLET, {
            method: 'POST',
            body: JSON.stringify({ amount, type: 'WALLET_TOPUP' })
        });
    }

    // Notification APIs
    async getNotifications() {
        return this.request(API_CONFIG.ENDPOINTS.GET_NOTIFICATIONS, {
            method: 'GET'
        });
    }

    async getUnreadNotifications() {
        return this.request(API_CONFIG.ENDPOINTS.GET_UNREAD_NOTIFICATIONS, {
            method: 'GET'
        });
    }

    async markNotificationRead(notificationId) {
        return this.request(`${API_CONFIG.ENDPOINTS.MARK_NOTIFICATION_READ}${notificationId}/read`, {
            method: 'PUT'
        });
    }

    async markAllNotificationsRead() {
        return this.request(API_CONFIG.ENDPOINTS.MARK_ALL_READ, {
            method: 'PUT'
        });
    }

    // Health Check
    async healthCheck() {
        return this.request(API_CONFIG.ENDPOINTS.HEALTH_CHECK, {
            method: 'GET',
            auth: false
        });
    }
}

// Create global API instance
const api = new APIService();
