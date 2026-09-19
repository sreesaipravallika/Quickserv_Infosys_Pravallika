import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface TimeSlot {
  id: string;
  label: string;
  time: string;
  available: boolean;
}

export default function TimeSlotSelector() {
  const navigate = useNavigate();
  
  // State for selected date and time slot
  const [selectedDate, setSelectedDate] = useState<string>('2026-04-29');
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>('');
  const [error, setError] = useState<string>('');

  // Available time slots
  const timeSlots: TimeSlot[] = [
    { id: 'morning', label: 'Morning', time: '9 AM - 12 PM', available: true },
    { id: 'afternoon', label: 'Afternoon', time: '12 PM - 3 PM', available: true },
    { id: 'evening', label: 'Evening', time: '3 PM - 6 PM', available: true },
    { id: 'night', label: 'Night', time: '6 PM - 9 PM', available: true }
  ];

  // Handle time slot selection
  const handleTimeSlotSelect = (slotId: string) => {
    setSelectedTimeSlot(slotId);
    setError(''); // Clear any previous error
    console.log('Time slot selected:', slotId);
  };

  // Handle continue button click
  const handleContinueClick = () => {
    console.log('Continue button clicked');
    
    // Validate that a time slot is selected
    if (!selectedTimeSlot) {
      setError('Please select a time slot');
      console.log('Error: No time slot selected');
      return;
    }

    // Get the selected slot details
    const selectedSlot = timeSlots.find(slot => slot.id === selectedTimeSlot);
    
    // Log the selected date and time
    console.log('Selected Date & Time:', {
      date: selectedDate,
      timeSlot: selectedTimeSlot,
      timeRange: selectedSlot?.time,
      label: selectedSlot?.label
    });

    // Clear any errors
    setError('');

    // Show confirmation (you can replace this with navigation)
    alert(`✅ Booking Confirmed!\n\nDate: ${selectedDate}\nTime: ${selectedSlot?.label} (${selectedSlot?.time})`);
    
    // Navigate to confirmation page (uncomment when you have the route)
    // navigate('/booking-confirmation');
    
    // For now, navigate to dashboard
    navigate('/dashboard');
  };

  // Get selected slot details for display
  const getSelectedSlotDetails = () => {
    if (!selectedTimeSlot) return null;
    return timeSlots.find(slot => slot.id === selectedTimeSlot);
  };

  const selectedSlotDetails = getSelectedSlotDetails();

  return (
    <div style={{
      minHeight: '100vh',
      background: '#f3f4f6',
      padding: '20px'
    }}>
      <div style={{
        maxWidth: '600px',
        margin: '0 auto',
        background: 'white',
        borderRadius: '12px',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
        overflow: 'hidden'
      }}>
        
        {/* Header */}
        <div style={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          padding: '20px',
          textAlign: 'center'
        }}>
          <h1 style={{ margin: '0 0 5px 0', fontSize: '1.5rem' }}>
            📅 Select Date & Time
          </h1>
          <p style={{ margin: 0, opacity: 0.9 }}>
            Choose your preferred time slot
          </p>
        </div>

        {/* Date Selection (Static for demo) */}
        <div style={{ padding: '20px', borderBottom: '1px solid #e5e7eb' }}>
          <h2 style={{ margin: '0 0 15px 0', fontSize: '1.2rem', fontWeight: '600' }}>
            📅 Select Date
          </h2>
          <div style={{
            padding: '12px',
            background: '#f0f9ff',
            border: '2px solid #3b82f6',
            borderRadius: '8px',
            textAlign: 'center',
            fontWeight: '600',
            color: '#1e40af'
          }}>
            Wednesday, April 29, 2026
          </div>
        </div>

        {/* Time Slot Selection */}
        <div style={{ padding: '20px', borderBottom: '1px solid #e5e7eb' }}>
          <h2 style={{ margin: '0 0 15px 0', fontSize: '1.2rem', fontWeight: '600' }}>
            ⏰ Select Time Slot
          </h2>
          
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: '15px'
          }}>
            {timeSlots.map((slot) => (
              <button
                key={slot.id}
                onClick={() => handleTimeSlotSelect(slot.id)}
                disabled={!slot.available}
                style={{
                  padding: '15px',
                  border: selectedTimeSlot === slot.id ? '2px solid #10b981' : '2px solid #e5e7eb',
                  borderRadius: '8px',
                  background: selectedTimeSlot === slot.id ? '#d1fae5' : (slot.available ? 'white' : '#f3f4f6'),
                  cursor: slot.available ? 'pointer' : 'not-allowed',
                  textAlign: 'center',
                  transition: 'all 0.2s ease',
                  opacity: slot.available ? 1 : 0.5
                }}
              >
                <div style={{
                  fontWeight: '600',
                  fontSize: '1rem',
                  color: selectedTimeSlot === slot.id ? '#059669' : '#374151',
                  marginBottom: '5px'
                }}>
                  {slot.label}
                </div>
                <div style={{
                  fontSize: '0.85rem',
                  color: selectedTimeSlot === slot.id ? '#047857' : '#6b7280'
                }}>
                  {slot.time}
                </div>
                {selectedTimeSlot === slot.id && (
                  <div style={{
                    marginTop: '8px',
                    fontSize: '1.2rem'
                  }}>
                    ✅
                  </div>
                )}
              </button>
            ))}
          </div>

          {/* Error Message */}
          {error && (
            <div style={{
              marginTop: '15px',
              padding: '12px',
              background: '#fef2f2',
              border: '1px solid #fecaca',
              borderRadius: '6px',
              color: '#dc2626',
              fontSize: '0.9rem',
              fontWeight: '600'
            }}>
              ❌ {error}
            </div>
          )}
        </div>

        {/* Selected Date & Time Display */}
        <div style={{ padding: '20px', borderBottom: '1px solid #e5e7eb' }}>
          <h3 style={{ margin: '0 0 10px 0', fontSize: '1rem', fontWeight: '600', color: '#6b7280' }}>
            Selected Date & Time
          </h3>
          
          {selectedSlotDetails ? (
            <div style={{
              padding: '15px',
              background: '#f0fdf4',
              border: '2px solid #10b981',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}>
              <div style={{ fontSize: '1.5rem' }}>📅</div>
              <div>
                <div style={{ fontWeight: '700', color: '#059669', fontSize: '1.1rem' }}>
                  Apr 29, 2026 • {selectedSlotDetails.label}
                </div>
                <div style={{ color: '#047857', fontSize: '0.9rem' }}>
                  {selectedSlotDetails.time}
                </div>
              </div>
            </div>
          ) : (
            <div style={{
              padding: '15px',
              background: '#f9fafb',
              border: '2px dashed #d1d5db',
              borderRadius: '8px',
              textAlign: 'center',
              color: '#6b7280'
            }}>
              No time slot selected
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div style={{
          padding: '20px',
          display: 'flex',
          gap: '15px'
        }}>
          <button
            onClick={() => navigate(-1)}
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
            onClick={handleContinueClick}
            disabled={!selectedTimeSlot}
            style={{
              flex: 2,
              padding: '15px',
              background: selectedTimeSlot ? '#10b981' : '#9ca3af',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: selectedTimeSlot ? 'pointer' : 'not-allowed',
              fontSize: '1rem',
              fontWeight: '600',
              opacity: selectedTimeSlot ? 1 : 0.6,
              transition: 'all 0.2s ease',
              boxShadow: selectedTimeSlot ? '0 2px 4px rgba(16, 185, 129, 0.2)' : 'none'
            }}
          >
            {selectedTimeSlot ? '✅ Continue to Confirmation →' : '🔒 Select Time Slot First'}
          </button>
        </div>

        {/* Debug Info */}
        <div style={{
          padding: '15px 20px',
          background: '#fef3c7',
          fontSize: '0.85rem',
          color: '#92400e'
        }}>
          <strong>🐛 Debug:</strong> Selected: {selectedTimeSlot || 'None'} | 
          Button Enabled: {selectedTimeSlot ? 'Yes' : 'No'}
        </div>
      </div>
    </div>
  );
}