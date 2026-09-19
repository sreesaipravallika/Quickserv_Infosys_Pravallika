package com.quickserv.websocket;

import com.quickserv.dto.NotificationDTO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

@Service
public class WebSocketNotificationService {

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    public void sendNotificationToUser(Long userId, NotificationDTO notification) {
        // Send notification to specific user
        messagingTemplate.convertAndSend("/topic/notifications/" + userId, notification);
    }

    public void sendBookingUpdate(Long userId, Object bookingUpdate) {
        // Send booking update to specific user
        messagingTemplate.convertAndSend("/topic/bookings/" + userId, bookingUpdate);
    }

    public void sendPaymentUpdate(Long userId, Object paymentUpdate) {
        // Send payment update to specific user
        messagingTemplate.convertAndSend("/topic/payments/" + userId, paymentUpdate);
    }

    public void broadcastNotification(Object notification) {
        // Broadcast to all connected users
        messagingTemplate.convertAndSend("/topic/broadcast", notification);
    }
}
