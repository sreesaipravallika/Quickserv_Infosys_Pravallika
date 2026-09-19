// Authentication utilities

class AuthService {
    // Save user and token to local storage
    saveAuth(token, user) {
        localStorage.setItem(STORAGE_KEYS.TOKEN, token);
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    }

    // Get current user from local storage
    getCurrentUser() {
        const userStr = localStorage.getItem(STORAGE_KEYS.USER);
        return userStr ? JSON.parse(userStr) : null;
    }

    // Get token
    getToken() {
        return localStorage.getItem(STORAGE_KEYS.TOKEN);
    }

    // Check if user is logged in
    isLoggedIn() {
        return !!this.getToken();
    }

    // Get user role
    getUserRole() {
        const user = this.getCurrentUser();
        return user ? user.role : null;
    }

    // Check if user has specific role
    hasRole(role) {
        return this.getUserRole() === role;
    }

    // Logout
    logout() {
        localStorage.removeItem(STORAGE_KEYS.TOKEN);
        localStorage.removeItem(STORAGE_KEYS.USER);
        window.location.href = '/frontend-html/login.html';
    }

    // Redirect based on role
    redirectToDashboard() {
        const role = this.getUserRole();
        switch (role) {
            case USER_ROLES.CUSTOMER:
                window.location.href = '/frontend-html/customer-dashboard.html';
                break;
            case USER_ROLES.PROVIDER:
                window.location.href = '/frontend-html/provider-dashboard.html';
                break;
            case USER_ROLES.ADMIN:
                window.location.href = '/frontend-html/admin-dashboard.html';
                break;
            default:
                window.location.href = '/frontend-html/login.html';
        }
    }

    // Protect page - redirect if not logged in
    requireAuth() {
        if (!this.isLoggedIn()) {
            window.location.href = '/frontend-html/login.html';
            return false;
        }
        return true;
    }

    // Require specific role
    requireRole(role) {
        if (!this.requireAuth()) {
            return false;
        }

        if (!this.hasRole(role)) {
            this.redirectToDashboard();
            return false;
        }

        return true;
    }
}

// Create global auth instance
const auth = new AuthService();
