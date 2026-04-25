import React, { useState, useEffect, useMemo } from 'react';
import { db, auth } from '../../lib/firebase';
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  doc, 
  getDocs,
  Timestamp,
  orderBy
} from 'firebase/firestore';
import { 
  ChevronLeft, 
  ChevronRight, 
  Calendar as CalendarIcon, 
  User, 
  Users,
  Clock, 
  Filter,
  Check,
  X,
  Search
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { 
  startOfWeek, 
  endOfWeek, 
  eachDayOfInterval, 
  format, 
  isSameDay, 
  addWeeks, 
  subWeeks,
  parseISO,
  isToday
} from 'date-fns';
import { Button } from '../../components/ui/Button';
import { cn } from '../../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

export default function BusinessCalendar() {
  const navigate = useNavigate();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [bookings, setBookings] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [teamMembers, setTeamMembers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [selectedService, setSelectedService] = useState<string | null>(null);
  const [selectedMember, setSelectedMember] = useState<string | null>(null);
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const weekDays = useMemo(() => {
    return eachDayOfInterval({
      start: startOfWeek(currentDate, { weekStartsOn: 1 }),
      end: endOfWeek(currentDate, { weekStartsOn: 1 })
    });
  }, [currentDate]);

  useEffect(() => {
    if (!auth.currentUser) return;

    setLoading(true);

    const start = startOfWeek(currentDate, { weekStartsOn: 1 });
    const end = endOfWeek(currentDate, { weekStartsOn: 1 });

    // Since booked_date is stored as string 'YYYY-MM-DD' in some parts of the app 
    // or as a Timestamp in others, I'll need to handle it.
    // Based on MyBookings.tsx summary, it seems 'booked_date' is a string.
    
    const q = query(
      collection(db, 'bookings'),
      where('business_id', '==', auth.currentUser.uid),
      where('status', 'in', ['upcoming', 'completed'])
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const allBookings = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      
      // Filter by current week in JS since Firestore doesn't support complex string range filters well with other conditions
      const weekBookings = allBookings.filter((booking: any) => {
        const bookingDate = parseISO(booking.booked_date);
        return bookingDate >= start && bookingDate <= end;
      });
      
      setBookings(weekBookings);
    });

    // Fetch services
    const servicesQuery = query(collection(db, `businesses/${auth.currentUser.uid}/services`));
    getDocs(servicesQuery).then(snap => {
      setServices(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    // Fetch team members
    const teamQuery = query(collection(db, `businesses/${auth.currentUser.uid}/team_members`));
    getDocs(teamQuery).then(snap => {
      setTeamMembers(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    });

    return () => unsubscribe();
  }, [currentDate]);

  const filteredBookings = useMemo(() => {
    return bookings.filter(booking => {
      const matchesService = !selectedService || booking.service_id === selectedService;
      const matchesMember = !selectedMember || booking.member_id === selectedMember;
      return matchesService && matchesMember;
    });
  }, [bookings, selectedService, selectedMember]);

  const getBookingsForDay = (day: Date) => {
    return filteredBookings.filter(booking => isSameDay(parseISO(booking.booked_date), day))
      .sort((a, b) => a.time_slot.localeCompare(b.time_slot));
  };

  const nextWeek = () => setCurrentDate(addWeeks(currentDate, 1));
  const prevWeek = () => setCurrentDate(subWeeks(currentDate, 1));
  const goToToday = () => setCurrentDate(new Date());

  const resetFilters = () => {
    setSelectedService(null);
    setSelectedMember(null);
  };

  return (
    <div className="min-h-screen bg-[#F8F9FF] pb-20">
      <header className="px-6 pt-10 pb-6 bg-white border-b border-gray-100 sticky top-0 z-30">
        <div className="flex items-center justify-between mb-6">
          <button onClick={() => navigate('/dashboard')} className="w-10 h-10 bg-gray-50 rounded-2xl flex items-center justify-center text-dark hover:bg-gray-100 transition-colors">
            <ChevronLeft className="w-6 h-6" />
          </button>
          <h1 className="text-lg font-bold">Weekly Schedule</h1>
          <button 
            onClick={() => setIsFilterOpen(true)}
            className={cn(
              "w-10 h-10 rounded-2xl flex items-center justify-center transition-all",
              (selectedService || selectedMember) ? "bg-primary text-white shadow-lg shadow-primary/20" : "bg-gray-50 text-dark"
            )}
          >
            <Filter className={cn("w-5 h-5", (selectedService || selectedMember) && "fill-white")} />
          </button>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h2 className="text-2xl font-black text-dark">
              {format(currentDate, 'MMMM yyyy')}
            </h2>
            <button 
              onClick={goToToday}
              className="px-4 py-1.5 bg-primary/10 text-primary text-[10px] font-black uppercase tracking-widest rounded-full"
            >
              Today
            </button>
          </div>
          <div className="flex gap-2">
            <button onClick={prevWeek} className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-dark active:scale-95 transition-transform">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button onClick={nextWeek} className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-dark active:scale-95 transition-transform">
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <main className="p-4 lg:p-8">
        <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
          {weekDays.map((day) => {
            const dayBookings = getBookingsForDay(day);
            const isDayToday = isToday(day);

            return (
              <div 
                key={day.toString()} 
                className={cn(
                  "flex flex-col min-h-[300px] rounded-[32px] overflow-hidden border transition-all",
                  isDayToday ? "bg-white border-primary shadow-xl shadow-primary/5" : "bg-gray-50/50 border-gray-100"
                )}
              >
                <div className={cn(
                  "p-4 text-center border-b",
                  isDayToday ? "bg-primary text-white border-primary" : "bg-white border-gray-100"
                )}>
                  <p className={cn(
                    "text-[10px] font-black uppercase tracking-[0.2em]",
                    isDayToday ? "text-white/60" : "text-gray-400"
                  )}>
                    {format(day, 'EEE')}
                  </p>
                  <p className="text-xl font-black">
                    {format(day, 'd')}
                  </p>
                </div>

                <div className="p-3 flex-1 space-y-3 overflow-y-auto max-h-[500px]">
                  {dayBookings.length > 0 ? (
                    dayBookings.map((booking) => (
                      <motion.div
                        layoutId={booking.id}
                        key={booking.id}
                        className="bg-white p-4 rounded-2xl shadow-sm border border-gray-50 group hover:border-primary/30 transition-all cursor-pointer"
                      >
                        <p className="text-[10px] font-black text-primary uppercase tracking-wider mb-1">
                          {booking.time_slot}
                        </p>
                        <h4 className="font-bold text-dark text-sm leading-tight mb-2">
                          {booking.service_name}
                        </h4>
                        <div className="flex flex-col gap-1.5">
                          <div className="flex items-center gap-1.5 text-[10px] text-gray-500 font-bold uppercase tracking-tight">
                            <User className="w-3 h-3" />
                            {booking.customer_name || 'Customer'}
                          </div>
                          {booking.member_id && (
                            <div className="flex items-center gap-1.5 text-[10px] text-amber-600 font-bold uppercase tracking-tight">
                              <Users className="w-3 h-3" />
                              {teamMembers.find(m => m.id === booking.member_id)?.name || 'Assignee'}
                            </div>
                          )}
                        </div>
                      </motion.div>
                    ))
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center py-8 opacity-20">
                      <Clock className="w-6 h-6 mb-2" />
                      <p className="text-[10px] font-bold uppercase tracking-widest">Free</p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {/* Filter Modal */}
      <AnimatePresence>
        {isFilterOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsFilterOpen(false)}
              className="fixed inset-0 bg-black/40 z-50 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-x-0 bottom-0 bg-white rounded-t-[40px] z-[60] p-8 max-h-[90vh] overflow-y-auto shadow-2xl"
            >
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-black text-dark">Filters</h2>
                <button 
                  onClick={() => setIsFilterOpen(false)}
                  className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center text-dark"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Service Filter */}
              <div className="mb-8">
                <h3 className="text-xs font-black uppercase tracking-widest text-gray-400 mb-4">By Service</h3>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setSelectedService(null)}
                    className={cn(
                      "px-5 py-3 rounded-2xl font-bold text-sm transition-all",
                      !selectedService ? "bg-primary text-white" : "bg-gray-50 text-gray-500"
                    )}
                  >
                    All Services
                  </button>
                  {services.map(service => (
                    <button
                      key={service.id}
                      onClick={() => setSelectedService(service.id)}
                      className={cn(
                        "px-5 py-3 rounded-2xl font-bold text-sm transition-all",
                        selectedService === service.id ? "bg-primary text-white" : "bg-gray-50 text-gray-500"
                      )}
                    >
                      {service.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Team Member Filter */}
              {teamMembers.length > 0 && (
                <div className="mb-10">
                  <h3 className="text-xs font-black uppercase tracking-widest text-gray-400 mb-4">By Team Member</h3>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => setSelectedMember(null)}
                      className={cn(
                        "px-5 py-3 rounded-2xl font-bold text-sm transition-all",
                        !selectedMember ? "bg-amber-500 text-white" : "bg-gray-50 text-gray-500"
                      )}
                    >
                      Everyone
                    </button>
                    {teamMembers.map(member => (
                      <button
                        key={member.id}
                        onClick={() => setSelectedMember(member.id)}
                        className={cn(
                          "px-5 py-3 rounded-2xl font-bold text-sm transition-all",
                          selectedMember === member.id ? "bg-amber-500 text-white" : "bg-gray-50 text-gray-500"
                        )}
                      >
                        {member.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex gap-4">
                <button 
                  onClick={resetFilters}
                  className="flex-1 py-4 font-black text-gray-400 uppercase tracking-widest text-sm hover:text-dark transition-colors"
                >
                  Clear All
                </button>
                <button 
                  onClick={() => setIsFilterOpen(false)}
                  className="flex-[2] bg-primary text-white py-5 rounded-[24px] font-black uppercase tracking-widest shadow-xl shadow-primary/20 active:scale-95 transition-transform"
                >
                  Apply Filters
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
