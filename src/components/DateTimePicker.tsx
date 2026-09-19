import { useState, useEffect } from 'react';
import { Calendar } from '@/components/ui/calendar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Clock, Calendar as CalendarIcon, Loader2 } from 'lucide-react';
import { format, addDays, isBefore, startOfDay } from 'date-fns';

interface TimeSlot {
  time: string;
  label: string;
  available: boolean;
}

interface DateTimePickerProps {
  providerId?: number;
  onSelect: (date: Date, timeSlot: string) => void;
  selectedDate?: Date;
  selectedTime?: string;
}

export default function DateTimePicker({ 
  providerId, 
  onSelect, 
  selectedDate, 
  selectedTime 
}: DateTimePickerProps) {
  const [date, setDate] = useState<Date | undefined>(selectedDate);
  const [timeSlot, setTimeSlot] = useState<string | undefined>(selectedTime);
  const [availableSlots, setAvailableSlots] = useState<TimeSlot[]>([]);
  const [loading, setLoading] = useState(false);

  // Fetch available time slots when date changes
  useEffect(() => {
    if (date && providerId) {
      fetchAvailableSlots(date);
    } else {
      // Default slots if no provider specified
      setAvailableSlots([
        { time: '09:00-12:00', label: 'Morning (9 AM - 12 PM)', available: true },
        { time: '12:00-15:00', label: 'Afternoon (12 PM - 3 PM)', available: true },
        { time: '15:00-18:00', label: 'Evening (3 PM - 6 PM)', available: true },
        { time: '18:00-21:00', label: 'Night (6 PM - 9 PM)', available: true }
      ]);
    }
  }, [date, providerId]);

  const fetchAvailableSlots = async (selectedDate: Date) => {
    setLoading(true);
    try {
      const dateStr = format(selectedDate, 'yyyy-MM-dd');
      const response = await fetch(
        `http://localhost:8080/api/provider/${providerId}/slots/${dateStr}`
      );
      
      if (response.ok) {
        const data = await response.json();
        setAvailableSlots(data.slots);
      } else {
        // Fallback to default slots
        setAvailableSlots([
          { time: '09:00-12:00', label: 'Morning (9 AM - 12 PM)', available: true },
          { time: '12:00-15:00', label: 'Afternoon (12 PM - 3 PM)', available: true },
          { time: '15:00-18:00', label: 'Evening (3 PM - 6 PM)', available: true },
          { time: '18:00-21:00', label: 'Night (6 PM - 9 PM)', available: true }
        ]);
      }
    } catch (error) {
      console.error('Failed to fetch slots:', error);
      // Fallback to default slots
      setAvailableSlots([
        { time: '09:00-12:00', label: 'Morning (9 AM - 12 PM)', available: true },
        { time: '12:00-15:00', label: 'Afternoon (12 PM - 3 PM)', available: true },
        { time: '15:00-18:00', label: 'Evening (3 PM - 6 PM)', available: true },
        { time: '18:00-21:00', label: 'Night (6 PM - 9 PM)', available: true }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleDateSelect = (newDate: Date | undefined) => {
    setDate(newDate);
    setTimeSlot(undefined); // Reset time slot when date changes
  };

  const handleTimeSelect = (time: string) => {
    setTimeSlot(time);
    if (date) {
      onSelect(date, time);
    }
  };

  // Disable past dates
  const disabledDays = (day: Date) => {
    return isBefore(startOfDay(day), startOfDay(new Date()));
  };

  return (
    <div className="space-y-6">
      {/* Date Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <CalendarIcon className="h-5 w-5" />
            Select Date
          </CardTitle>
        </CardHeader>
        <CardContent className="flex justify-center">
          <Calendar
            mode="single"
            selected={date}
            onSelect={handleDateSelect}
            disabled={disabledDays}
            className="rounded-md border"
            fromDate={new Date()}
            toDate={addDays(new Date(), 30)}
          />
        </CardContent>
      </Card>

      {/* Time Slot Selection */}
      {date && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Clock className="h-5 w-5" />
              Select Time Slot
              {loading && <Loader2 className="h-4 w-4 animate-spin ml-auto" />}
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              {format(date, 'EEEE, MMMM d, yyyy')}
            </p>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {availableSlots.map((slot) => (
                <Button
                  key={slot.time}
                  variant={timeSlot === slot.time ? 'default' : 'outline'}
                  className={`h-auto py-4 ${
                    !slot.available ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
                  onClick={() => slot.available && handleTimeSelect(slot.time)}
                  disabled={!slot.available || loading}
                >
                  <div className="flex flex-col items-start w-full">
                    <span className="font-semibold">{slot.label}</span>
                    {!slot.available && (
                      <span className="text-xs text-muted-foreground">
                        Not Available
                      </span>
                    )}
                  </div>
                </Button>
              ))}
            </div>
            
            {availableSlots.every(slot => !slot.available) && (
              <div className="text-center py-6 text-muted-foreground">
                <p>No available slots for this date</p>
                <p className="text-sm mt-2">Please select another date</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Selected Summary */}
      {date && timeSlot && (
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Selected Date & Time</p>
                <p className="font-semibold text-lg">
                  {format(date, 'MMM d, yyyy')} • {
                    availableSlots.find(s => s.time === timeSlot)?.label.split('(')[0].trim()
                  }
                </p>
              </div>
              <div className="text-primary">
                <CalendarIcon className="h-8 w-8" />
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
