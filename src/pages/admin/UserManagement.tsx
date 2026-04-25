import { useState, useEffect } from 'react';
import { db } from '../../lib/firebase';
import { collection, getDocs, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { 
  Users, 
  Search, 
  Shield, 
  Trash2, 
  Mail, 
  Calendar,
  ChevronRight,
  TrendingUp,
  ClipboardCheck,
  Store,
  ShoppingBag,
  Bell,
  LogOut
} from 'lucide-react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { auth } from '../../lib/firebase';

export default function SuperAdminUsers() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    async function fetchUsers() {
      try {
        const snap = await getDocs(collection(db, 'profiles'));
        setUsers(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchUsers();
  }, []);

  const handleDeleteUser = async (userId: string) => {
    if (!window.confirm('Are you sure you want to delete this user? This cannot be undone.')) return;
    try {
      await deleteDoc(doc(db, 'profiles', userId));
      setUsers(prev => prev.filter(u => u.id !== userId));
    } catch (err) {
      console.error(err);
    }
  };

  const navItems = [
    { label: 'Overview', icon: TrendingUp, path: '/superadmin/dashboard' },
    { label: 'Users', icon: Users, path: '/superadmin/users' },
    { label: 'Business Requests', icon: ClipboardCheck, path: '/superadmin/requests' },
    { label: 'All Businesses', icon: Store, path: '/superadmin/businesses' },
    { label: 'Product Catalog', icon: ShoppingBag, path: '/superadmin/products' },
  ];

  const filteredUsers = users.filter(u => 
    u.full_name?.toLowerCase().includes(search.toLowerCase()) ||
    u.role?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex min-h-screen bg-[#F8F9FF] font-sans">
      <aside className="w-80 bg-white border-r border-gray-100 flex flex-col p-8 fixed h-full z-50">
        <div className="flex items-center gap-3 mb-12 px-2">
          <div className="w-10 h-10 bg-dark rounded-xl flex items-center justify-center text-white">
            <Shield className="w-6 h-6" />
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
              <ChevronRight className="w-4 h-4 opacity-30" />
            </Link>
          ))}
        </nav>
        <div className="pt-8 mt-8 border-t border-gray-100 italic opacity-50">
           <button onClick={() => { auth.signOut(); navigate('/superadmin'); }} className="flex items-center gap-3 text-red-500 font-bold px-4">
              <LogOut className="w-5 h-5" />
              <span>Sign Out</span>
           </button>
        </div>
      </aside>

      <main className="flex-1 ml-80 p-12">
        <header className="flex items-center justify-between mb-12">
           <div>
              <h1 className="text-4xl font-black text-dark tracking-tight">User Management</h1>
              <p className="text-gray-400 font-medium mt-1">Manage global user base and permissions.</p>
           </div>
           <div className="w-96 relative">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input 
                type="text" 
                placeholder="Search by name or role..." 
                className="w-full bg-white border-none rounded-2xl py-4 pl-14 pr-6 shadow-sm font-semibold"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
           </div>
        </header>

        <div className="bg-white rounded-[40px] shadow-sm border border-gray-50 overflow-hidden">
           <table className="w-full text-left border-collapse">
              <thead>
                 <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="px-8 py-6 text-xs font-black text-gray-400 uppercase tracking-widest text-nowrap">User</th>
                    <th className="px-8 py-6 text-xs font-black text-gray-400 uppercase tracking-widest text-nowrap">Role</th>
                    <th className="px-8 py-6 text-xs font-black text-gray-400 uppercase tracking-widest text-nowrap">Status</th>
                    <th className="px-8 py-6 text-xs font-black text-gray-400 uppercase tracking-widest text-nowrap">Joined</th>
                    <th className="px-8 py-6 text-xs font-black text-gray-400 uppercase tracking-widest text-nowrap">Actions</th>
                 </tr>
              </thead>
              <tbody>
                 {loading ? (
                    <tr>
                       <td colSpan={5} className="p-20 text-center">
                          <div className="w-10 h-10 border-4 border-dark border-t-transparent rounded-full animate-spin mx-auto" />
                       </td>
                    </tr>
                 ) : filteredUsers.map((user) => (
                    <tr key={user.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                       <td className="px-8 py-6">
                          <div className="flex items-center gap-4">
                             <div className="w-12 h-12 bg-gray-100 rounded-2xl flex items-center justify-center font-bold text-gray-400 text-lg">
                                {user.full_name?.charAt(0)}
                             </div>
                             <div>
                                <p className="font-bold text-dark">{user.full_name}</p>
                                <p className="text-xs text-gray-400 font-medium">UID: {user.id.substring(0, 8)}...</p>
                             </div>
                          </div>
                       </td>
                       <td className="px-8 py-6">
                          <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest ${
                             user.role === 'super_admin' ? 'bg-dark text-white' :
                             user.role === 'business' ? 'bg-blue-50 text-blue-600' : 'bg-gray-100 text-gray-500'
                          }`}>
                             {user.role}
                          </span>
                       </td>
                       <td className="px-8 py-6">
                          <div className="flex items-center gap-2">
                             <div className={`w-2 h-2 rounded-full ${user.onboarded ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                             <span className="text-xs font-bold text-dark opacity-60">{user.onboarded ? 'Active' : 'Onboarding'}</span>
                          </div>
                       </td>
                       <td className="px-8 py-6">
                          <p className="text-sm font-medium text-dark">{user.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}</p>
                       </td>
                       <td className="px-8 py-6">
                          <div className="flex items-center gap-2">
                             <button onClick={() => handleDeleteUser(user.id)} className="p-3 bg-red-50 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-all shadow-sm">
                                <Trash2 className="w-5 h-5" />
                             </button>
                          </div>
                       </td>
                    </tr>
                 ))}
              </tbody>
           </table>
        </div>
      </main>
    </div>
  );
}
