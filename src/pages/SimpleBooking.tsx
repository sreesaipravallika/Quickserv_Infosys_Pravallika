import { useNavigate } from 'react-router-dom';

export default function SimpleBooking() {
  const navigate = useNavigate();

  // Simple function that WILL work
  const handleConfirm = () => {
    window.alert('✅ BOOKING CONFIRMED!\n\nService: Haircut & Beard Trim\nTotal: ₹207.87\n\nRedirecting to dashboard...');
    window.location.href = '/dashboard';
  };

  return (
    <div style={{ padding: '20px', maxWidth: '600px', margin: '0 auto', fontFamily: 'Arial, sans-serif' }}>
      {/* Header */}
      <div style={{ 
        background: '#10b981', 
        color: 'white', 
        padding: '20px', 
        borderRadius: '8px', 
        marginBottom: '20px',
        textAlign: 'center'
      }}>
        <h1 style={{ margin: 0, fontSize: '1.5rem' }}>🎉 Complete Your Booking</h1>
        <p style={{ margin: '10px 0 0 0' }}>Haircut & Beard Trim • Trim & Tidy</p>
      </div>

      {/* Price Summary */}
      <div style={{ 
        background: 'white', 
        border: '1px solid #e5e7eb', 
        borderRadius: '8px', 
        padding: '20px',
        marginBottom: '20px'
      }}>
        <h2 style={{ margin: '0 0 15px 0', fontSize: '1.2rem' }}>💰 Price Summary</h2>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
          <span>Subtotal:</span>
          <span style={{ fontWeight: 'bold' }}>₹169.00</span>
        </div>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
          <span>Service Charge (5%):</span>
          <span style={{ fontWeight: 'bold' }}>₹8.45</span>
        </div>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
          <span>GST (18%):</span>
          <span style={{ fontWeight: 'bold' }}>₹30.42</span>
        </div>
        
        <hr style={{ border: 'none', borderTop: '2px solid #e5e7eb', margin: '15px 0' }} />
        
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.2rem' }}>
          <span style={{ fontWeight: 'bold' }}>Total Amount:</span>
          <span style={{ fontWeight: 'bold', color: '#10b981' }}>₹207.87</span>
        </div>
      </div>

      {/* Buttons */}
      <div style={{ display: 'flex', gap: '15px' }}>
        <button
          onClick={() => window.history.back()}
          style={{
            flex: 1,
            padding: '15px',
            background: '#f3f4f6',
            color: '#374151',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '1rem',
            fontWeight: '600'
          }}
        >
          ❌ Cancel
        </button>
        
        <button
          onClick={handleConfirm}
          style={{
            flex: 2,
            padding: '15px',
            background: '#10b981',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '1rem',
            fontWeight: '600',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
          }}
        >
          ✅ CONFIRM BOOKING NOW
        </button>
      </div>

      {/* Alternative Methods */}
      <div style={{ 
        marginTop: '30px', 
        padding: '20px', 
        background: '#f9fafb', 
        borderRadius: '8px',
        border: '1px solid #e5e7eb'
      }}>
        <h3 style={{ margin: '0 0 15px 0', color: '#374151' }}>🔧 Alternative Methods:</h3>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <button
            onClick={() => { window.alert('Method 1 Works!'); window.location.href = '/dashboard'; }}
            style={{
              padding: '12px',
              background: '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer'
            }}
          >
            🔵 Method 1: Direct Alert + Redirect
          </button>
          
          <button
            onClick={() => { 
              if (confirm('Confirm booking?')) { 
                window.location.href = '/dashboard'; 
              } 
            }}
            style={{
              padding: '12px',
              background: '#8b5cf6',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer'
            }}
          >
            🟣 Method 2: Confirm Dialog
          </button>
          
          <a 
            href="/dashboard"
            style={{
              display: 'block',
              padding: '12px',
              background: '#f59e0b',
              color: 'white',
              textDecoration: 'none',
              borderRadius: '6px',
              textAlign: 'center',
              fontWeight: '600'
            }}
          >
            🟡 Method 3: Direct Link
          </a>
        </div>
      </div>

      {/* Debug Info */}
      <div style={{ 
        marginTop: '20px', 
        padding: '15px', 
        background: '#fef3c7', 
        borderRadius: '8px',
        fontSize: '0.9rem'
      }}>
        <p style={{ margin: 0 }}>
          <strong>🐛 Debug:</strong> If NONE of these buttons work, there might be:
        </p>
        <ul style={{ margin: '10px 0 0 20px', paddingLeft: 0 }}>
          <li>JavaScript disabled in browser</li>
          <li>Browser extension blocking clicks</li>
          <li>Antivirus software interference</li>
          <li>Browser compatibility issue</li>
        </ul>
      </div>
    </div>
  );
}