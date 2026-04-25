import { useState, useEffect } from 'react';
import { db } from '../../lib/firebase';
import { collection, query, where, getDocs, doc, updateDoc, Timestamp, writeBatch } from 'firebase/firestore';
import { 
  ClipboardCheck, 
  Search, 
  CheckCircle2, 
  XCircle, 
  ExternalLink, 
  MapPin, 
  Store,
  ChevronRight,
  TrendingUp,
  Users,
  ShoppingBag,
  Bell,
  LogOut
} from 'lucide-react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { auth } from '../../lib/firebase';

export default function BusinessRequests() {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const q = query(collection(db, 'businesses'), where('status', '==', 'pending'));
      const snap = await getDocs(q);
      const data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setRequests(data);
    } catch (err) {
      console.error("Error fetching requests:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleApprove = async (businessId: string) => {
    try {
      const docRef = doc(db, 'businesses', businessId);
      await updateDoc(docRef, {
        status: 'active',
        approved_at: Timestamp.now()
      });
      setRequests(prev => prev.filter(r => r.id !== businessId));
      alert('Business Approved Successfully!');
    } catch (err) {
      console.error("Error approving business:", err);
      alert('Failed to approve business.');
    }
  };

  const handleReject = async (businessId: string) => {
    const reason = prompt("Enter rejection reason:");
    if (!reason) return;
    
    try {
      const docRef = doc(db, 'businesses', businessId);
      await updateDoc(docRef, {
        status: 'suspended',
        rejection_reason: reason
      });
      setRequests(prev => prev.filter(r => r.id !== businessId));
      alert('Business Rejected.');
    } catch (err) {
      console.error("Error rejecting business:", err);
    }
  };

  const navItems = [
    { label: 'Overview', icon: TrendingUp, path: '/superadmin/dashboard' },
    { label: 'Users', icon: Users, path: '/superadmin/users' },
    { label: 'Business Requests', icon: ClipboardCheck, path: '/superadmin/requests', badge: requests.length },
    { label: 'All Businesses', icon: Store, path: '/superadmin/businesses' },
    { label: 'Product Catalog', icon: ShoppingBag, path: '/superadmin/products' },
  ];

  return (
    <div className="flex min-h-screen bg-[#F8F9FF] font-sans">
      {/* Sidebar - Reusing styles from dashboard */}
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

        <div className="pt-8 mt-8 border-t border-gray-100">
           <button onClick={() => { auth.signOut(); navigate('/superadmin'); }} className="flex items-center gap-3 text-red-500 font-bold px-4 hover:translate-x-1 transition-transform italic opacity-50">
              <LogOut className="w-5 h-5" />
              <span>Sign Out</span>
           </button>
        </div>
      </aside>

      <main className="flex-1 ml-80 p-12">
        <header className="flex items-center justify-between mb-12">
           <div>
              <h1 className="text-4xl font-black text-dark tracking-tight">Business Requests</h1>
              <p className="text-gray-400 font-medium mt-1">Review and approve new platform partners.</p>
           </div>
           <div className="w-96 relative">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input 
                type="text" 
                placeholder="Search requests..." 
                className="w-full bg-white border-none rounded-2xl py-4 pl-14 pr-6 shadow-sm font-semibold"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
           </div>
        </header>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
             <div className="w-12 h-12 border-4 border-dark border-t-transparent rounded-full animate-spin" />
             <p className="text-gray-400 font-bold mt-4 uppercase text-xs tracking-widest">Scanning Waitlist...</p>
          </div>
        ) : requests.length > 0 ? (
          <div className="space-y-6">
            {requests.map((request) => (
              <div key={request.id} className="bg-white rounded-[32px] p-8 border border-gray-50 shadow-sm flex items-start justify-between group hover:shadow-md transition-shadow">
                 <div className="flex gap-8">
                    <div className="w-24 h-24 rounded-3xl bg-gray-50 overflow-hidden flex-shrink-0 relative">
                       {request.logo_url ? <img src={request.logo_url} className="w-full h-full object-cover" alt="Logo" /> : <Store className="w-full h-full p-6 text-gray-200" />}
                       <div className="absolute top-2 right-2 flex gap-1">
                          <span className="bg-white/90 backdrop-blur-sm px-2 py-0.5 rounded-lg text-[8px] font-black uppercase text-dark">{request.type}</span>
                       </div>
                    </div>
                    <div>
                       <div className="flex items-center gap-3">
                          <h3 className="text-2xl font-black text-dark">{request.name}</h3>
                          <span className="bg-blue-50 text-blue-600 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest leading-none mt-1">{request.category}</span>
                       </div>
                       <p className="text-gray-500 text-sm mt-2 max-w-lg leading-relaxed">{request.description}</p>
                       <div className="flex items-center gap-6 mt-6">
                          <div className="flex items-center gap-2 text-gray-400 font-bold text-xs">
                             <MapPin className="w-4 h-4 text-primary" />
                             {request.address || 'Global / Online'}
                          </div>
                          <div className="flex items-center gap-2 text-gray-400 font-bold text-xs uppercase tracking-widest">
                             <Users className="w-4 h-4" />
                             UID: {request.owner_id.substring(0, 8)}...
                          </div>
                       </div>
                    </div>
                 </div>

                 <div className="flex flex-col gap-3">
                    <Button 
                      onClick={() => handleApprove(request.id)}
                      className="bg-emerald-500 text-white rounded-2xl h-12 px-6 flex items-center gap-2 hover:bg-emerald-600 transition-colors shadow-lg shadow-emerald-500/20"
                    >
                       <CheckCircle2 className="w-5 h-5" />
                       Approve Launch
                    </Button>
                    <button 
                      onClick={() => handleReject(request.id)}
                      className="h-12 px-6 rounded-2xl border border-gray-100 text-gray-400 font-bold flex items-center gap-2 hover:bg-red-50 hover:text-red-500 hover:border-red-100 transition-all"
                    >
                       <XCircle className="w-5 h-5" />
                       Reject
                    </button>
                    <button className="text-[10px] font-black uppercase tracking-widest text-primary text-center mt-2 flex items-center justify-center gap-1">
                       Full Details <ExternalLink className="w-3 h-3" />
                    </button>
                 </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-32 bg-white rounded-[48px] border border-dashed border-gray-200">
             <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6">
                <ClipboardCheck className="w-10 h-10 text-gray-200" />
             </div>
             <h3 className="text-2xl font-black text-dark">Queue is empty</h3>
             <p className="text-gray-400 font-medium mt-1">No new business requests at the moment.</p>
          </div>
        )}
      </main>
    </div>
  );
}
