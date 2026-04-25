import { useState, useEffect } from 'react';
import { db } from '../../lib/firebase';
import { collection, query, where, getDocs, limit, orderBy } from 'firebase/firestore';
import { 
  Users, 
  Store, 
  ShoppingBag, 
  ClipboardCheck, 
  TrendingUp, 
  MoreHorizontal, 
  Search,
  Bell,
  LogOut,
  ChevronRight,
  CheckCircle2,
  Clock,
  AlertTriangle
} from 'lucide-react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { auth } from '../../lib/firebase';
import { useAuth } from '../../hooks/useAuth';

export default function SuperAdminDashboard() {
  const { user, profile, loading: authLoading } = useAuth();
  const [stats, setStats] = useState({ users: 0, businesses: 0, requests: 0, products: 0 });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (authLoading) return;
    if (!user || profile?.role !== 'super_admin') {
      if (!authLoading) {
        // Only stop loading if we are sure there is no super admin
        setLoading(false);
      }
      return;
    }

    async function fetchStats() {
      try {
        const usersSnap = await getDocs(collection(db, 'profiles'));
        const bizSnap = await getDocs(collection(db, 'businesses'));
        const pendingSnap = await getDocs(query(collection(db, 'businesses'), where('status', '==', 'pending')));
        
        const productCounts = await Promise.all(bizSnap.docs.map(biz => 
          getDocs(collection(db, `businesses/${biz.id}/products`))
        ));
        const totalProducts = productCounts.reduce((acc, snap) => acc + snap.size, 0);
 
        setStats({
          users: usersSnap.size,
          businesses: bizSnap.size,
          requests: pendingSnap.size,
          products: totalProducts
        });
      } catch (err) {
        console.error("Error fetching stats:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, [user, profile, authLoading]);

  const handleLogout = () => {
    auth.signOut();
    navigate('/superadmin');
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F8F9FF]">
         <div className="w-12 h-12 border-4 border-dark border-t-transparent rounded-full animate-spin" />
         <p className="mt-4 text-xs font-black text-dark uppercase tracking-widest opacity-50">Secure Terminal Booting...</p>
      </div>
    );
  }

  const navItems = [
    { label: 'Overview', icon: TrendingUp, path: '/superadmin/dashboard' },
    { label: 'Users', icon: Users, path: '/superadmin/users' },
    { label: 'Business Requests', icon: ClipboardCheck, path: '/superadmin/requests', badge: stats.requests },
    { label: 'All Businesses', icon: Store, path: '/superadmin/businesses' },
    { label: 'Product Catalog', icon: ShoppingBag, path: '/superadmin/products' },
  ];

  return (
    <div className="flex min-h-screen bg-[#F8F9FF] font-sans">
      {/* Sidebar */}
      <aside className="w-80 bg-white border-r border-gray-100 flex flex-col p-8 fixed h-full z-50">
        <div className="flex items-center gap-3 mb-12 px-2">
          <div className="w-10 h-10 bg-dark rounded-xl flex items-center justify-center text-white">
            <ClipboardCheck className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-black text-dark tracking-tighter">NearBiz Admin</h2>
        </div>

        <nav className="flex-1 space-y-2">
          {navItems.map((item) => (
            <Link 
              key={item.label}
              to={item.path}
              className={`flex items-center justify-between px-4 py-4 rounded-2xl font-bold transition-all ${
                location.pathname === item.path 
                  ? 'bg-dark text-white shadow-lg shadow-dark/20' 
                  : 'text-gray-400 hover:bg-gray-50 hover:text-dark'
              }`}
            >
              <div className="flex items-center gap-3">
                <item.icon className="w-5 h-5" />
                <span className="text-sm">{item.label}</span>
              </div>
              {item.badge ? (
                <span className={`px-2 py-0.5 rounded-lg text-[10px] ${location.pathname === item.path ? 'bg-white text-dark' : 'bg-red-500 text-white'}`}>
                  {item.badge}
                </span>
              ) : (
                <ChevronRight className="w-4 h-4 opacity-30" />
              )}
            </Link>
          ))}
        </nav>

        <div className="pt-8 mt-8 border-t border-gray-100 italic opacity-50">
           <button onClick={handleLogout} className="flex items-center gap-3 text-red-500 font-bold px-4 hover:translate-x-1 transition-transform">
              <LogOut className="w-5 h-5" />
              <span>Sign Out</span>
           </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 ml-80 p-12">
        <header className="flex items-center justify-between mb-12">
           <div>
              <h1 className="text-4xl font-black text-dark tracking-tight">Platform Overview</h1>
              <p className="text-gray-400 font-medium mt-1">Real-time performance and management insights.</p>
           </div>
           <div className="flex items-center gap-6">
              <div className="relative">
                 <Bell className="w-6 h-6 text-gray-400" />
                 <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 border-2 border-[#F8F9FF] rounded-full"></span>
              </div>
              <div className="flex items-center gap-3 bg-white p-2 pr-6 rounded-2xl shadow-sm border border-gray-100">
                 <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center text-gray-400 font-bold">SA</div>
                 <div>
                    <p className="text-xs font-black text-dark leading-none">Super Admin</p>
                    <p className="text-[10px] text-gray-400 font-bold uppercase mt-1">Master Access</p>
                 </div>
              </div>
           </div>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-4 gap-8 mb-12">
           {[
             { label: 'Active Users', val: stats.users, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
             { label: 'Total Shops', val: stats.businesses, icon: Store, color: 'text-emerald-600', bg: 'bg-emerald-50' },
             { label: 'Pending Requests', val: stats.requests, icon: ClipboardCheck, color: 'text-red-600', bg: 'bg-red-50' },
             { label: 'Products Listed', val: stats.products, icon: ShoppingBag, color: 'text-purple-600', bg: 'bg-purple-50' },
           ].map((stat) => (
             <div key={stat.label} className="bg-white p-6 rounded-[32px] shadow-sm border border-gray-50 flex items-center gap-6">
                <div className={`w-14 h-14 rounded-2xl ${stat.bg} ${stat.color} flex items-center justify-center`}>
                   <stat.icon className="w-7 h-7" />
                </div>
                <div>
                   <p className="text-3xl font-black text-dark">{stat.val}</p>
                   <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">{stat.label}</p>
                </div>
             </div>
           ))}
        </div>

        {/* Dashboard Sections can be rendered here or conditionally */}
        <div className="grid grid-cols-3 gap-8">
           <div className="col-span-2 space-y-8">
              {/* Recent Pending Requests */}
              <div className="bg-white rounded-[40px] shadow-sm border border-gray-50 p-8">
                 <div className="flex items-center justify-between mb-8">
                    <h3 className="text-xl font-bold text-dark">Recent Requests</h3>
                    <Link to="/superadmin/requests" className="text-primary font-bold text-sm">View All Queue</Link>
                 </div>
                 
                 {loading ? (
                   <div className="space-y-4">
                     {[1,2,3].map(i => <div key={i} className="h-16 bg-gray-50 animate-pulse rounded-2xl"/>)}
                   </div>
                 ) : (
                   <div className="space-y-4">
                      {/* We'll implement BusinessRequests sub-page for more details */}
                      <p className="text-gray-400 text-sm italic">Navigate to Business Requests to approve new shops.</p>
                      <Link to="/superadmin/requests">
                         <div className="p-6 bg-red-50 rounded-3xl border border-red-100 flex items-center justify-between group cursor-pointer">
                            <div className="flex items-center gap-4">
                               <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-red-500 shadow-sm font-black text-xl">{stats.requests}</div>
                               <div>
                                  <h4 className="font-bold text-dark text-lg">Waitlist businesses</h4>
                                  <p className="text-red-400 text-sm font-medium">Click to review and verify identities.</p>
                               </div>
                            </div>
                            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-red-500 shadow-sm group-hover:translate-x-1 transition-transform">
                               <ChevronRight className="w-5 h-5" />
                            </div>
                         </div>
                      </Link>
                   </div>
                 )}
              </div>
           </div>

           <div className="space-y-8">
              <div className="bg-dark rounded-[40px] p-8 text-white relative overflow-hidden">
                 <h3 className="text-xl font-bold mb-4 relative z-10">System Health</h3>
                 <div className="space-y-6 relative z-10">
                    <div className="flex items-center justify-between">
                       <span className="text-white/60 text-sm font-medium">Core API</span>
                       <span className="flex items-center gap-2 text-emerald-400 font-bold text-xs">
                          <div className="w-2 h-2 bg-emerald-400 rounded-full animate-ping" />
                          Stable
                       </span>
                    </div>
                    <div className="flex items-center justify-between">
                       <span className="text-white/60 text-sm font-medium">Firestore DB</span>
                       <span className="flex items-center gap-2 text-emerald-400 font-bold text-xs text-nowrap">
                          Operational
                       </span>
                    </div>
                    <div className="flex items-center justify-between">
                       <span className="text-white/60 text-sm font-medium">Auth Service</span>
                       <span className="flex items-center gap-2 text-emerald-400 font-bold text-xs">
                          Functional
                       </span>
                    </div>
                 </div>
                 <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 blur-3xl rounded-full" />
              </div>
           </div>
        </div>
      </main>
    </div>
  );
}
