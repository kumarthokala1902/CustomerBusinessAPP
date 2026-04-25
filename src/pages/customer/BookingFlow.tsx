import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useBusiness } from '../../hooks/useBusinesses';
import { Button } from '../../components/ui/Button';
import { ChevronLeft, Calendar as CalendarIcon, Clock, Check, User } from 'lucide-react';
import { format, addDays, startOfToday } from 'date-fns';
import { cn } from '../../lib/utils';
import { db, auth } from '../../lib/firebase';
import { collection, addDoc } from 'firebase/firestore';

const MOCK_MEMBERS = [
  { id: '1', name: 'Alex Rivera', role: 'Senior Stylist', avatar: 'https://i.pravatar.cc/150?u=alex' },
  { id: '2', name: 'Jordan Hayes', role: 'Master Barber', avatar: 'https://i.pravatar.cc/150?u=jordan' },
  { id: '3', name: 'Sarah Chen', role: 'Color Expert', avatar: 'https://i.pravatar.cc/150?u=sarah' },
];

const TIME_SLOTS = [
  '09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '13:00', '13:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30'
];

export default function BookingFlow() {
  const { businessId, serviceId } = useParams();
  const navigate = useNavigate();
  const { data: business } = useBusiness(businessId!);
  
  const [selectedDate, setSelectedDate] = useState(startOfToday());
  const [selectedMember, setSelectedMember] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const days = Array.from({ length: 14 }).map((_, i) => addDays(startOfToday(), i));

  const handleConfirm = async () => {
    if (!auth.currentUser || !selectedMember || !selectedSlot) return;
    setLoading(true);
    try {
      await addDoc(collection(db, 'bookings'), {
        customer_id: auth.currentUser.uid,
        customer_name: auth.currentUser.displayName || 'Customer',
        business_id: businessId,
        service_id: serviceId,
        service_name: 'Haircut & Styling', // Mocked for now
        member_id: selectedMember,
        booked_date: format(selectedDate, 'yyyy-MM-dd'),
        time_slot: selectedSlot,
        status: 'upcoming',
        created_at: new Date().toISOString()
      });
      navigate('/bookings/success');
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background pb-32">
      <header className="px-6 pt-10 pb-6 flex items-center justify-between bg-white border-b border-gray-100 sticky top-0 z-30">
        <button onClick={() => navigate(-1)} className="w-10 h-10 bg-gray-50 rounded-2xl flex items-center justify-center text-dark">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <h1 className="text-lg font-bold">New Booking</h1>
        <div className="w-10"></div>
      </header>

      <main className="p-6 space-y-10">
        {/* Date Selection */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <CalendarIcon className="w-5 h-5 text-primary" />
              Select Date
            </h2>
            <span className="text-sm text-primary font-bold">{format(selectedDate, 'MMMM yyyy')}</span>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-4 no-scrollbar">
            {days.map((date) => (
              <button
                key={date.toISOString()}
                onClick={() => setSelectedDate(date)}
                className={cn(
                  "flex flex-col items-center justify-center min-w-[72px] h-[96px] rounded-[24px] border-2 transition-all",
                  format(selectedDate, 'P') === format(date, 'P')
                    ? "border-primary bg-primary text-white shadow-lg shadow-primary/20"
                    : "border-transparent bg-white text-gray-500 shadow-sm"
                )}
              >
                <span className="text-[10px] font-bold uppercase tracking-widest mb-1 opacity-70">{format(date, 'EEE')}</span>
                <span className="text-xl font-black">{format(date, 'd')}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Staff Selection */}
        <section>
           <h2 className="text-lg font-bold flex items-center gap-2 mb-6">
              <User className="w-5 h-5 text-primary" />
              Choose Staff
            </h2>
            <div className="flex gap-4 overflow-x-auto pb-2 no-scrollbar">
              {MOCK_MEMBERS.map((member) => (
                <button
                  key={member.id}
                  onClick={() => setSelectedMember(member.id)}
                  className={cn(
                    "flex flex-col items-center gap-3 p-4 min-w-[120px] rounded-[32px] border-2 transition-all",
                    selectedMember === member.id ? "border-primary bg-primary/5" : "border-gray-50 bg-white"
                  )}
                >
                  <div className="relative">
                    <img src={member.avatar} className="w-16 h-16 rounded-2xl object-cover shadow-sm" alt={member.name} />
                    {selectedMember === member.id && (
                      <div className="absolute -bottom-1 -right-1 bg-primary text-white p-1 rounded-lg">
                        <Check className="w-3 h-3" />
                      </div>
                    )}
                  </div>
                  <div className="text-center">
                    <h4 className="text-sm font-bold text-dark whitespace-nowrap">{member.name.split(' ')[0]}</h4>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter">{member.role}</p>
                  </div>
                </button>
              ))}
            </div>
        </section>

        {/* Time Selection */}
        <section>
          <h2 className="text-lg font-bold flex items-center gap-2 mb-6">
            <Clock className="w-5 h-5 text-primary" />
            Available Time
          </h2>
          <div className="grid grid-cols-3 gap-3">
            {TIME_SLOTS.map((slot) => (
              <button
                key={slot}
                onClick={() => setSelectedSlot(slot)}
                className={cn(
                  "py-4 rounded-2xl font-bold border-2 transition-all",
                  selectedSlot === slot 
                    ? "bg-primary border-primary text-white shadow-md"
                    : "bg-white border-transparent text-dark hover:border-primary/20"
                )}
              >
                {slot}
              </button>
            ))}
          </div>
        </section>
      </main>

      {/* Confirmation Bar */}
      <div className="fixed bottom-0 left-0 right-0 p-6 bg-white border-t border-gray-100 z-50 shadow-2xl">
        <Button 
          disabled={!selectedSlot || !selectedMember || loading}
          onClick={handleConfirm}
          className="w-full h-16 rounded-[24px] bg-dark text-white font-black text-lg transition-all active:scale-95 disabled:bg-gray-200"
        >
          {loading ? 'Booking...' : `Confirm Booking • ${selectedSlot || '--:--'}`}
        </Button>
      </div>
    </div>
  );
}
