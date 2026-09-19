// Simple socket service for testing
class SocketService {
  connect(userId: string) {
    console.log('Socket service connected for user:', userId);
  }

  disconnect() {
    console.log('Socket service disconnected');
  }

  onNotification(callback: (data: any) => void) {
    console.log('Socket notification handler set');
  }
}

export const socketService = new SocketService();
export default socketService;