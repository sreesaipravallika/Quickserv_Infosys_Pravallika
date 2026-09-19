import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getCurrentUser, logoutUser } from "@/lib/auth";

export default function DashboardTest() {
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    console.log('DashboardTest mounted');
    try {
      const currentUser = getCurrentUser();
      console.log('Current user:', currentUser);
      
      if (!currentUser) {
        console.log('No user found, redirecting to login');
        navigate("/login");
        return;
      }
      
      setUser(currentUser);
    } catch (error) {
      console.error('Error in DashboardTest:', error);
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  const handleLogout = () => {
    logoutUser();
    navigate("/login");
  };

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        fontSize: '1.5rem'
      }}>
        ⏳ Loading...
      </div>
    );
  }

  if (!user) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        fontSize: '1.5rem'
      }}>
        🔄 Redirecting to login...
      </div>
    );
  }

  return (
    <div style={{ 
      padding: "40px",
      maxWidth: "1200px",
      margin: "0 auto",
      fontFamily: "system-ui, -apple-system, sans-serif"
    }}>
      <div style={{
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        color: "white",
        padding: "30px",
        borderRadius: "12px",
        marginBottom: "30px"
      }}>
        <h1 style={{ margin: "0 0 10px 0", fontSize: "2.5rem" }}>
          🚀 QuickServ Dashboard
        </h1>
        <p style={{ margin: "0", fontSize: "1.2rem", opacity: 0.9 }}>
          👋 Welcome back, {user.name}!
        </p>
      </div>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
        gap: "20px",
        marginBottom: "30px"
      }}>
        <div style={{
          background: "white",
          padding: "20px",
          borderRadius: "8px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.1)"
        }}>
          <h3 style={{ margin: "0 0 10px 0", color: "#333" }}>👤 User Info</h3>
          <p style={{ margin: "5px 0", color: "#666" }}>
            <strong>📧 Email:</strong> {user.email}
          </p>
          <p style={{ margin: "5px 0", color: "#666" }}>
            <strong>🎭 Role:</strong> {user.role}
          </p>
        </div>

        <div style={{
          background: "white",
          padding: "20px",
          borderRadius: "8px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.1)"
        }}>
          <h3 style={{ margin: "0 0 10px 0", color: "#333" }}>⚡ Quick Actions</h3>
          <button 
            onClick={() => navigate("/service-search")}
            style={{
              width: "100%",
              padding: "10px",
              marginBottom: "10px",
              background: "#667eea",
              color: "white",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
              fontSize: "1rem"
            }}
          >
            🔍 Browse Services
          </button>
          <button 
            onClick={() => navigate("/wallet")}
            style={{
              width: "100%",
              padding: "10px",
              marginBottom: "10px",
              background: "#10b981",
              color: "white",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
              fontSize: "1rem"
            }}
          >
            💳 My Wallet
          </button>
          <button 
            onClick={() => navigate("/booking-with-coupon")}
            style={{
              width: "100%",
              padding: "10px",
              marginBottom: "10px",
              background: "#f59e0b",
              color: "white",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
              fontSize: "1rem"
            }}
          >
            🎟️ Try Coupons
          </button>
          <button 
            onClick={() => navigate("/booking-test")}
            style={{
              width: "100%",
              padding: "10px",
              marginBottom: "10px",
              background: "#8b5cf6",
              color: "white",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
              fontSize: "1rem"
            }}
          >
            🧪 Test Button Page
          </button>
          <button 
            onClick={() => navigate("/simple-booking")}
            style={{
              width: "100%",
              padding: "10px",
              marginBottom: "10px",
              background: "#ef4444",
              color: "white",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
              fontSize: "1rem"
            }}
          >
            🚨 SIMPLE BOOKING (GUARANTEED TO WORK)
          </button>
          <button 
            onClick={() => navigate("/time-slot-booking")}
            style={{
              width: "100%",
              padding: "10px",
              marginBottom: "10px",
              background: "#06b6d4",
              color: "white",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
              fontSize: "1rem"
            }}
          >
            ⏰ TIME SLOT BOOKING (FIXED)
          </button>
          <button 
            onClick={async () => {
              try {
                console.log('🧪 Creating test booking...');
                const response = await fetch('http://localhost:8080/api/test-booking', {
                  method: 'POST',
                  headers: {
                    'Authorization': `Bearer ${localStorage.getItem('qs_token')}`,
                    'Content-Type': 'application/json'
                  }
                });
                
                if (response.ok) {
                  const result = await response.json();
                  console.log('✅ Test booking created:', result);
                  alert('✅ Test booking created successfully!\n\nBooking ID: ' + result.booking.id + '\nService: ' + result.booking.service_type);
                  
                  // Refresh bookings
                  const user = getCurrentUser();
                  if (user) fetchBookingsFromAPI(user.id);
                } else {
                  console.error('❌ Test booking failed');
                  alert('❌ Test booking failed');
                }
              } catch (error) {
                console.error('💥 Error:', error);
                alert('💥 Error: ' + error.message);
              }
            }}
            style={{
              width: "100%",
              padding: "10px",
              background: "#16a34a",
              color: "white",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
              fontSize: "1rem"
            }}
          >
            🧪 CREATE TEST BOOKING
          </button>
        </div>
      </div>

      <div style={{
        background: "white",
        padding: "30px",
        borderRadius: "8px",
        boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
        marginBottom: "30px"
      }}>
        <h2 style={{ margin: "0 0 20px 0", color: "#333" }}>
          🎉 New Features Added!
        </h2>
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "15px"
        }}>
          <div style={{ padding: "15px", background: "#f0fdf4", borderRadius: "6px" }}>
            <div style={{ fontSize: "2rem", marginBottom: "10px" }}>💳</div>
            <h4 style={{ margin: "0 0 5px 0", color: "#166534" }}>Payment Integration</h4>
            <p style={{ margin: "0", fontSize: "0.9rem", color: "#15803d" }}>
              Razorpay payment gateway
            </p>
          </div>
          <div style={{ padding: "15px", background: "#eff6ff", borderRadius: "6px" }}>
            <div style={{ fontSize: "2rem", marginBottom: "10px" }}>🔔</div>
            <h4 style={{ margin: "0 0 5px 0", color: "#1e40af" }}>Real-time Notifications</h4>
            <p style={{ margin: "0", fontSize: "0.9rem", color: "#2563eb" }}>
              Socket.io integration
            </p>
          </div>
          <div style={{ padding: "15px", background: "#fef3c7", borderRadius: "6px" }}>
            <div style={{ fontSize: "2rem", marginBottom: "10px" }}>💰</div>
            <h4 style={{ margin: "0 0 5px 0", color: "#92400e" }}>Digital Wallet</h4>
            <p style={{ margin: "0", fontSize: "0.9rem", color: "#b45309" }}>
              Add money & pay easily
            </p>
          </div>
          <div style={{ padding: "15px", background: "#fce7f3", borderRadius: "6px" }}>
            <div style={{ fontSize: "2rem", marginBottom: "10px" }}>📊</div>
            <h4 style={{ margin: "0 0 5px 0", color: "#9f1239" }}>Payment History</h4>
            <p style={{ margin: "0", fontSize: "0.9rem", color: "#be123c" }}>
              Track all transactions
            </p>
          </div>
        </div>
      </div>

      <div style={{
        display: "flex",
        gap: "15px",
        justifyContent: "center"
      }}>
        <button 
          onClick={handleLogout}
          style={{
            padding: "12px 30px",
            background: "#ef4444",
            color: "white",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer",
            fontSize: "1rem",
            fontWeight: "600"
          }}
        >
          🚪 Logout
        </button>
      </div>
    </div>
  );
}