// Utility functions

// Format date
function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

// Format date and time
function formatDateTime(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Format currency
function formatCurrency(amount) {
    if (amount === null || amount === undefined) return '₹0';
    return `₹${parseFloat(amount).toLocaleString('en-IN')}`;
}

// Get booking status badge class
function getBookingStatusClass(status) {
    const statusClasses = {
        'PENDING': 'badge-warning',
        'CONFIRMED': 'badge-info',
        'IN_PROGRESS': 'badge-primary',
        'COMPLETED': 'badge-success',
        'CANCELLED': 'badge-danger',
        'REJECTED': 'badge-danger'
    };
    return statusClasses[status] || 'badge-info';
}

// Get payment status badge class
function getPaymentStatusClass(status) {
    const statusClasses = {
        'UNPAID': 'badge-warning',
        'PAID': 'badge-success',
        'REFUNDED': 'badge-info',
        'FAILED': 'badge-danger'
    };
    return statusClasses[status] || 'badge-info';
}

// Generate star rating HTML
function generateStarRating(rating, maxRating = 5) {
    let html = '<div class="rating">';
    for (let i = 1; i <= maxRating; i++) {
        if (i <= rating) {
            html += '<span class="star filled">★</span>';
        } else {
            html += '<span class="star">★</span>';
        }
    }
    html += '</div>';
    return html;
}

// Show toast notification
function showToast(message, type = 'info', duration = 3000) {
    const toast = document.createElement('div');
    toast.className = `alert alert-${type}`;
    toast.style.position = 'fixed';
    toast.style.top = '20px';
    toast.style.right = '20px';
    toast.style.zIndex = '9999';
    toast.style.minWidth = '300px';
    toast.style.animation = 'slideIn 0.3s ease-out';
    toast.textContent = message;

    document.body.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = 'slideOut 0.3s ease-in';
        setTimeout(() => {
            document.body.removeChild(toast);
        }, 300);
    }, duration);
}

// Confirm dialog
function confirmDialog(message, onConfirm) {
    if (confirm(message)) {
        onConfirm();
    }
}

// Debounce function
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Validate email
function isValidEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// Validate phone
function isValidPhone(phone) {
    const re = /^\d{10}$/;
    return re.test(phone);
}

// Truncate text
function truncateText(text, maxLength) {
    if (!text) return '';
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
}

// Get time ago
function timeAgo(dateString) {
    if (!dateString) return 'N/A';
    
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now - date) / 1000);
    
    const intervals = {
        year: 31536000,
        month: 2592000,
        week: 604800,
        day: 86400,
        hour: 3600,
        minute: 60
    };
    
    for (const [unit, secondsInUnit] of Object.entries(intervals)) {
        const interval = Math.floor(seconds / secondsInUnit);
        if (interval >= 1) {
            return `${interval} ${unit}${interval > 1 ? 's' : ''} ago`;
        }
    }
    
    return 'Just now';
}

// Show loading spinner
function showLoading(containerId) {
    const container = document.getElementById(containerId);
    if (container) {
        container.innerHTML = '<div class="spinner"></div>';
    }
}

// Hide loading spinner
function hideLoading(containerId) {
    const container = document.getElementById(containerId);
    if (container) {
        container.innerHTML = '';
    }
}

// Create navbar HTML
function createNavbar(activePage = '') {
    const user = auth.getCurrentUser();
    const role = auth.getUserRole();

    let dashboardLink = '/frontend-html/customer-dashboard.html';
    if (role === 'PROVIDER') {
        dashboardLink = '/frontend-html/provider-dashboard.html';
    } else if (role === 'ADMIN') {
        dashboardLink = '/frontend-html/admin-dashboard.html';
    }

    return `
        <nav class="navbar">
            <div class="navbar-container">
                <a href="${dashboardLink}" class="navbar-brand">QuickServ</a>
                <ul class="navbar-menu">
                    <li><a href="${dashboardLink}" class="${activePage === 'dashboard' ? 'active' : ''}">Dashboard</a></li>
                    ${role === 'CUSTOMER' ? `
                        <li><a href="/frontend-html/bookings.html" class="${activePage === 'bookings' ? 'active' : ''}">My Bookings</a></li>
                        <li><a href="/frontend-html/reviews.html" class="${activePage === 'reviews' ? 'active' : ''}">My Reviews</a></li>
                        <li><a href="/frontend-html/wallet.html" class="${activePage === 'wallet' ? 'active' : ''}">Wallet</a></li>
                    ` : ''}
                    ${role === 'PROVIDER' ? `
                        <li><a href="/frontend-html/provider-bookings.html" class="${activePage === 'bookings' ? 'active' : ''}">Bookings</a></li>
                        <li><a href="/frontend-html/provider-reviews.html" class="${activePage === 'reviews' ? 'active' : ''}">Reviews</a></li>
                    ` : ''}
                    <li><a href="/frontend-html/notifications.html" class="${activePage === 'notifications' ? 'active' : ''} notification-badge">
                        Notifications
                        <span class="badge-count" id="notification-count" style="display: none;">0</span>
                    </a></li>
                    <li><span style="color: var(--text-secondary);">Hi, ${user?.name || 'User'}</span></li>
                    <li><button onclick="auth.logout()" class="btn btn-danger btn-sm btn-logout">Logout</button></li>
                </ul>
            </div>
        </nav>
    `;
}

// Load unread notification count
async function loadNotificationCount() {
    try {
        const response = await api.getUnreadNotifications();
        if (response.success && response.data) {
            const count = response.data.unreadCount || 0;
            const countElement = document.getElementById('notification-count');
            if (countElement) {
                if (count > 0) {
                    countElement.textContent = count > 99 ? '99+' : count;
                    countElement.style.display = 'flex';
                } else {
                    countElement.style.display = 'none';
                }
            }
        }
    } catch (error) {
        console.error('Failed to load notification count:', error);
    }
}

// Copy to clipboard
function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        showToast('Copied to clipboard!', 'success', 2000);
    }).catch(err => {
        console.error('Failed to copy:', err);
    });
}

// CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }

    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);
