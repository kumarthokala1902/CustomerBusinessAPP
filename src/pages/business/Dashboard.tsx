import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, limit, orderBy, doc } from 'firebase/firestore';
import { db, auth } from '../../lib/firebase';
import { useAuth } from '../../hooks/useAuth';
import { Button } from '../../components/ui/Button';
import { Bell, TrendingUp, Calendar as CalendarIcon, DollarSign, Users, ChevronRight, Clock, Plus, Check, Package, Scissors } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { cn } from '../../lib/utils';

const MOCK_REVENUE_DATA = [
  { name: 'Mon', value: 400 },
  { name: 'Tue', value: 300 },
  { name: 'Wed', value: 600 },
  { name: 'Thu', value: 800 },
  { name: 'Fri', value: 500 },
  { name: 'Sat', value: 900 },
  { name: 'Sun', value: 1000 },
];

export default function BusinessDashboard() {
  const { user, profile, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [business, setBusiness] = useState<any>(null);
  const [bookings, setBookings] = useState<any[]>([]);
  const [loadingBusiness, setLoadingBusiness] = useState(true);
  const [stats, setStats] = useState({
    todayBookings: 0,
    monthlyRevenue: 12450,
    totalCustomers: 284,
    avgRating: 4.8
  });

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setLoadingBusiness(false);
      return;
    }

    // Fetch business details
    const bizRef = doc(db, 'businesses', user.uid);
    const unsubBiz = onSnapshot(bizRef, (doc) => {
      if (doc.exists()) {
        setBusiness(doc.data());
      }
      setLoadingBusiness(false);
    }, (error) => {
      console.error("Error fetching business:", error);
      setLoadingBusiness(false);
    });

    const q = query(
      collection(db, 'bookings'),
      where('business_id', '==', user.uid),
      orderBy('created_at', 'desc'),
      limit(5)
    );

    const unsubBookings = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setBookings(docs);
      setStats(prev => ({ ...prev, todayBookings: snapshot.size }));
    }, (error) => {
      console.error("Error fetching bookings:", error);
    });

    return () => {
      unsubBiz();
      unsubBookings();
    };
  }, [user, authLoading]);

  if (authLoading || loadingBusiness) {
    return <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
    </div>;
  }

  // If business is pending, show waiting screen
  if (business?.status === 'pending') {
    return (
      <div className="min-h-screen bg-[#F8F9FF] p-6 lg:p-12 flex items-center justify-center">
        <div className="max-w-xl w-full bg-white rounded-[48px] shadow-sm p-12 text-center border border-gray-50 flex flex-col items-center">
           <div className="w-24 h-24 bg-blue-50 rounded-[32px] flex items-center justify-center text-blue-600 mb-8 animate-pulse">
              <Clock className="w-12 h-12" />
           </div>
           <h2 className="text-3xl font-black text-dark mb-4">Under Review</h2>
           <p className="text-gray-500 font-medium leading-relaxed mb-8">
             Your business application for <span className="text-dark font-bold">"{business.name}"</span> has been received. 
             Our super admin team is currently reviewing your details. 
             You'll be notified as soon as you're approved to start adding products and services.
           </p>
           <div className="w-full bg-gray-50 p-6 rounded-3xl border border-gray-100 flex items-center gap-4 text-left">
              <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-emerald-500 shadow-sm">
                 <Check className="w-5 h-5" />
              </div>
              <div>
                 <p className="text-xs font-black text-dark uppercase tracking-widest">Application Submitted</p>
                 <p className="text-gray-400 text-[10px] font-bold">Status: Pending Verification</p>
              </div>
           </div>
           <Button variant="outline" onClick={() => auth.signOut()} className="mt-10 rounded-2xl h-14 px-8 border-none bg-gray-50 text-gray-400 font-bold hover:text-red-500 hover:bg-red-50 transition-all">Sign Out</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-12">
      {/* Header */}
      <header className="px-6 pt-10 pb-6 flex items-center justify-between bg-white border-b border-gray-100">
        <div className="flex items-center gap-4 cursor-pointer" onClick={() => navigate('/profile')}>
          <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center font-bold text-primary text-xl overflow-hidden shadow-inner border border-white">
            {profile?.avatar_url ? (
              <img src={profile.avatar_url} className="w-full h-full object-cover" alt="Profile" />
            ) : (
              profile?.full_name?.charAt(0) || 'B'
            )}
          </div>
          <div>
            <h1 className="text-xl font-bold flex items-center gap-2">
              NearBiz Dashboard
              <span className="bg-emerald-50 text-emerald-600 text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full font-bold">Live</span>
            </h1>
            <p className="text-gray-400 text-sm">Managing your local growth</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => navigate('/business/calendar')}
            className="w-12 h-12 rounded-2xl border border-gray-100 flex items-center justify-center bg-white shadow-sm"
          >
            <CalendarIcon className="w-6 h-6 text-dark" />
          </button>
          <button className="w-12 h-12 rounded-2xl border border-gray-100 flex items-center justify-center bg-white shadow-sm relative">
            <Bell className="w-6 h-6 text-dark" />
            <span className="absolute top-3 right-3 w-3 h-3 bg-red-500 border-2 border-white rounded-full"></span>
          </button>
        </div>
      </header>

      <main className="p-6 space-y-8">
        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-[28px] border border-gray-50 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center mb-3">
              <CalendarIcon className="w-5 h-5 text-blue-600" />
            </div>
            <p className="text-gray-400 text-xs font-semibold uppercase tracking-wider">Bookings Today</p>
            <h3 className="text-2xl font-bold mt-1">{stats.todayBookings}</h3>
            <div className="flex items-center gap-1 text-emerald-500 text-xs font-bold mt-2">
              <TrendingUp className="w-3 h-3" />
              <span>+12%</span>
            </div>
          </div>

          <div className="bg-white p-5 rounded-[28px] border border-gray-50 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center mb-3">
              <DollarSign className="w-5 h-5 text-emerald-600" />
            </div>
            <p className="text-gray-400 text-xs font-semibold uppercase tracking-wider">Monthly Revenue</p>
            <h3 className="text-2xl font-bold mt-1">${stats.monthlyRevenue.toLocaleString()}</h3>
            <div className="flex items-center gap-1 text-emerald-500 text-xs font-bold mt-2">
              <TrendingUp className="w-3 h-3" />
              <span>+8%</span>
            </div>
          </div>

          <div className="bg-white p-5 rounded-[28px] border border-gray-50 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center mb-3">
              <Users className="w-5 h-5 text-purple-600" />
            </div>
            <p className="text-gray-400 text-xs font-semibold uppercase tracking-wider">Total Customers</p>
            <h3 className="text-2xl font-bold mt-1">{stats.totalCustomers}</h3>
            <div className="flex items-center gap-1 text-emerald-500 text-xs font-bold mt-2">
              <TrendingUp className="w-3 h-3" />
              <span>+4%</span>
            </div>
          </div>

          <div className="bg-white p-5 rounded-[28px] border border-gray-50 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center mb-3">
              <TrendingUp className="w-5 h-5 text-amber-600" />
            </div>
            <p className="text-gray-400 text-xs font-semibold uppercase tracking-wider">Avg Rating</p>
            <h3 className="text-2xl font-bold mt-1">{stats.avgRating}/5.0</h3>
            <div className="flex items-center gap-1 text-gray-400 text-xs font-bold mt-2">
              <span>Updated live</span>
            </div>
          </div>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white p-8 rounded-[40px] border border-gray-50 shadow-sm">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-xl font-bold">Revenue Insights</h2>
              <select className="bg-background px-3 py-1.5 rounded-xl border-none outline-none text-sm font-semibold">
                <option>Last 7 Days</option>
                <option>Last 30 Days</option>
              </select>
            </div>
            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={MOCK_REVENUE_DATA}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9CA3AF' }} />
                  <YAxis hide />
                  <Tooltip 
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    itemStyle={{ color: '#3B6BF5', fontWeight: 'bold' }}
                  />
                  <Line type="monotone" dataKey="value" stroke="#3B6BF5" strokeWidth={4} dot={false} activeDot={{ r: 8, stroke: '#3B6BF5', strokeWidth: 2, fill: '#fff' }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white p-8 rounded-[40px] border border-gray-50 shadow-sm flex flex-col justify-between">
            <div>
               <h2 className="text-xl font-bold mb-2">Next Up</h2>
               <p className="text-gray-400 text-sm mb-6">Upcoming appointments for today</p>
            </div>
            <div className="space-y-4">
              {bookings.length > 0 ? bookings.map((booking, idx) => (
                <div key={booking.id} className="flex items-center justify-between p-4 bg-[#F8F9FF] rounded-2xl group cursor-pointer hover:bg-white hover:shadow-md transition-all border border-transparent hover:border-gray-100">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center font-bold text-dark border border-gray-100 shadow-sm uppercase">
                      {booking.customer_name?.charAt(0) || 'C'}
                    </div>
                    <div>
                      <h4 className="font-bold text-dark">{booking.customer_name || 'Anonymous'}</h4>
                      <p className="text-xs text-gray-400 font-medium flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {booking.time_slot} • {booking.service_name}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-primary transition-colors" />
                </div>
              )) : (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                     <CalendarIcon className="w-8 h-8 text-gray-300" />
                  </div>
                  <p className="text-gray-400 font-medium">No bookings for today yet</p>
                </div>
              )}
            </div>
            <Button variant="outline" onClick={() => navigate('/business/calendar')} className="w-full mt-6 py-4 rounded-3xl">View All Schedule</Button>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <Button 
            onClick={() => navigate('/business/products')}
            className="py-6 rounded-3xl flex items-center justify-center gap-2 bg-dark text-white hover:bg-black"
          >
            <Package className="w-5 h-5" />
            Products
          </Button>
          <Button 
            onClick={() => navigate('/business/services')}
            variant="outline" 
            className="py-6 rounded-3xl bg-white flex items-center justify-center gap-2 border-gray-100"
          >
            <Scissors className="w-5 h-5" />
            Services
          </Button>
          <Button 
            onClick={() => navigate('/business/team')}
            variant="outline" 
            className="col-span-2 md:col-span-1 py-6 rounded-3xl bg-white flex items-center justify-center gap-2 border-gray-100"
          >
            <Users className="w-5 h-5" />
            Team
          </Button>
        </div>
      </main>
    </div>
  );
}
