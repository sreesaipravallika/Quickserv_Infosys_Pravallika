// Simple notification service for testing
class NotificationService {
  async requestPermission(): Promise<boolean> {
    console.log('Notification permission requested');
    return true;
  }

  showBrowserNotification(title: string, message: string, type: string = 'info') {
    console.log('Browser notification:', title, message, type);
  }
}

export const notificationService = new NotificationService();
export default notificationService;

// Global notification function for socket service
declare global {
  interface Window {
    showNotification: (title: string, message: string, type: string) => void;
  }
}

window.showNotification = (title: string, message: string, type: string) => {
  console.log('Global notification:', title, message, type);
};