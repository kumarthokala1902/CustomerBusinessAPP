import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { db, auth, handleFirestoreError } from '../../lib/firebase';
import { collection, query, where, orderBy, onSnapshot, doc, updateDoc, getDoc } from 'firebase/firestore';
import { ChevronLeft, Calendar, Clock, MapPin, X, AlertTriangle, Loader2, CheckCircle2 } from 'lucide-react';
import { format } from 'date-fns';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from '../../components/ui/Button';
import { cn } from '../../lib/utils';

interface Booking {
  id: string;
  business_id: string;
  business_name?: string;
  service_name: string;
  booked_date: string;
  time_slot: string;
  status: 'upcoming' | 'completed' | 'cancelled';
  created_at: string;
}

export default function MyBookings() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [showConfirmModal, setShowConfirmModal] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(
      collection(db, 'bookings'),
      where('customer_id', '==', auth.currentUser.uid),
      orderBy('created_at', 'desc')
    );

    const unsubscribe = onSnapshot(q, async (snapshot) => {
      const bookingsData: Booking[] = [];
      
      for (const d of snapshot.docs) {
        const data = d.data();
        let business_name = 'Unknown Business';
        
        try {
          const bizDoc = await getDoc(doc(db, 'businesses', data.business_id));
          if (bizDoc.exists()) {
            business_name = bizDoc.data().name;
          }
        } catch (err) {
          console.error("Error fetching business name:", err);
        }

        bookingsData.push({
          id: d.id,
          ...data,
          business_name,
        } as Booking);
      }
      
      setBookings(bookingsData);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, 'list', 'bookings');
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleCancelBooking = async (id: string) => {
    setCancellingId(id);
    try {
      await updateDoc(doc(db, 'bookings', id), {
        status: 'cancelled',
        updated_at: new Date().toISOString()
      });
      setShowConfirmModal(null);
    } catch (error) {
      handleFirestoreError(error, 'update', `bookings/${id}`);
    } finally {
      setCancellingId(null);
    }
  };

  const upcomingBookings = bookings.filter(b => b.status === 'upcoming');
  const pastBookings = bookings.filter(b => b.status !== 'upcoming');

  return (
    <div className="min-h-screen bg-[#F8F9FF] pb-20">
      <header className="px-6 pt-10 pb-6 flex items-center justify-between bg-white border-b border-gray-100 sticky top-0 z-30">
        <button onClick={() => navigate('/profile')} className="w-10 h-10 bg-gray-50 rounded-2xl flex items-center justify-center text-dark">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <h1 className="text-lg font-bold">My Bookings</h1>
        <div className="w-10"></div>
      </header>

      <main className="p-6">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-10 h-10 text-primary animate-spin" />
            <p className="mt-4 text-gray-500 font-medium">Loading your bookings...</p>
          </div>
        ) : bookings.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-6">
              <Calendar className="w-10 h-10 text-gray-400" />
            </div>
            <h2 className="text-xl font-bold text-dark mb-2">No Bookings Yet</h2>
            <p className="text-gray-500 mb-8 max-w-[240px]">You haven't made any appointments yet. Start exploring local businesses!</p>
            <Button onClick={() => navigate('/discover')} className="rounded-2xl px-8 h-14">
              Explore Services
            </Button>
          </div>
        ) : (
          <div className="space-y-8">
            {upcomingBookings.length > 0 && (
              <section>
                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-4 px-2">Upcoming</h3>
                <div className="space-y-4">
                  {upcomingBookings.map((booking) => (
                    <motion.div
                      layout
                      key={booking.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-white rounded-[32px] p-6 shadow-sm border border-gray-50 relative overflow-hidden"
                    >
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h4 className="font-bold text-dark text-lg mb-1">{booking.business_name}</h4>
                          <p className="text-primary font-bold text-sm tracking-tight">{booking.service_name}</p>
                        </div>
                        <div className="bg-primary/10 text-primary px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider">
                          Upcoming
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4 py-4 border-y border-gray-50 mb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400">
                            <Calendar className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none mb-1">Date</p>
                            <p className="text-sm font-bold text-dark">{format(new Date(booking.booked_date), 'MMM d, yyyy')}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400">
                            <Clock className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none mb-1">Time</p>
                            <p className="text-sm font-bold text-dark">{booking.time_slot}</p>
                          </div>
                        </div>
                      </div>

                      <div className="flex gap-3">
                        <Button 
                          variant="outline" 
                          onClick={() => navigate(`/business/${booking.business_id}`)}
                          className="flex-1 rounded-2xl h-12 text-sm font-bold border-gray-100"
                        >
                          Details
                        </Button>
                        <Button 
                          variant="outline" 
                          onClick={() => setShowConfirmModal(booking.id)}
                          className="flex-1 rounded-2xl h-12 text-sm font-bold text-red-500 border-red-50 hover:bg-red-50 hover:text-red-600 transition-colors"
                        >
                          Cancel
                        </Button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </section>
            )}

            {pastBookings.length > 0 && (
              <section>
                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-4 px-2">History</h3>
                <div className="space-y-4">
                  {pastBookings.map((booking) => (
                    <div
                      key={booking.id}
                      className="bg-white/60 rounded-[32px] p-6 border border-gray-50 opacity-80"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h4 className="font-bold text-dark">{booking.business_name}</h4>
                          <p className="text-gray-400 text-xs font-bold">{booking.service_name}</p>
                        </div>
                        <div className={cn(
                          "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider",
                          booking.status === 'completed' ? "bg-emerald-50 text-emerald-600" : "bg-gray-100 text-gray-500"
                        )}>
                          {booking.status}
                        </div>
                      </div>
                      <div className="flex items-center gap-4 text-xs font-bold text-gray-400 mt-2">
                         <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {format(new Date(booking.booked_date), 'MMM d')}</span>
                         <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {booking.time_slot}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </main>

      {/* Cancellation Confirmation Modal */}
      <AnimatePresence>
        {showConfirmModal && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100]"
              onClick={() => setShowConfirmModal(null)}
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="fixed inset-x-6 top-1/2 -translate-y-1/2 bg-white rounded-[40px] p-8 z-[101] shadow-2xl text-center"
            >
              <div className="w-20 h-20 bg-red-50 rounded-[32px] flex items-center justify-center mx-auto mb-6">
                <AlertTriangle className="w-10 h-10 text-red-500" />
              </div>
              <h2 className="text-2xl font-black text-dark mb-2">Cancel Booking?</h2>
              <p className="text-gray-500 font-medium mb-8">
                Are you sure you want to cancel this appointment? This action cannot be undone.
              </p>
              
              <div className="flex flex-col gap-3">
                <Button 
                  onClick={() => handleCancelBooking(showConfirmModal)}
                  disabled={!!cancellingId}
                  className="w-full h-16 rounded-3xl bg-red-500 hover:bg-red-600 text-white font-black uppercase tracking-widest text-sm shadow-xl shadow-red-500/20"
                >
                  {cancellingId ? <Loader2 className="w-6 h-6 animate-spin" /> : 'Yes, Cancel it'}
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => setShowConfirmModal(null)}
                  disabled={!!cancellingId}
                  className="w-full h-16 rounded-3xl font-black uppercase tracking-widest text-sm border-gray-100"
                >
                  Nevermind
                </Button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
