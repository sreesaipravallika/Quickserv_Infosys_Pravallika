import { useNavigate } from 'react-router-dom';

export default function BookingTest() {
  const navigate = useNavigate();

  const handleClick = () => {
    alert('✅ Button works!');
    console.log('Button clicked successfully!');
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: '#f3f4f6',
      padding: '40px',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '20px'
    }}>
      <h1 style={{ fontSize: '2rem', marginBottom: '20px' }}>🧪 Button Test Page</h1>
      
      <button
        onClick={handleClick}
        style={{
          padding: '20px 40px',
          background: '#10b981',
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          cursor: 'pointer',
          fontSize: '1.2rem',
          fontWeight: '600',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
        }}
      >
        ✅ Click Me - Continue to Confirmation
      </button>

      <button
        onClick={() => navigate('/booking-with-coupon')}
        style={{
          padding: '15px 30px',
          background: '#667eea',
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          cursor: 'pointer',
          fontSize: '1rem',
          fontWeight: '600'
        }}
      >
        🔙 Back to Booking Page
      </button>

      <div style={{
        marginTop: '20px',
        padding: '20px',
        background: 'white',
        borderRadius: '8px',
        maxWidth: '500px'
      }}>
        <h3>📋 Instructions:</h3>
        <ol style={{ textAlign: 'left', lineHeight: '1.8' }}>
          <li>Click the green button above</li>
          <li>You should see an alert</li>
          <li>Check browser console (F12) for logs</li>
          <li>If this works, the issue is with the booking page layout</li>
        </ol>
      </div>
    </div>
  );
}
