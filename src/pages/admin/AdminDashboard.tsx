import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, doc, updateDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { Button } from '../../components/ui/Button';
import { Store, Megaphone, Users, ShieldCheck, Check, X, Eye } from 'lucide-react';
import { cn } from '../../lib/utils';

export default function AdminDashboard() {
  const [pendingBusinesses, setPendingBusinesses] = useState<any[]>([]);
  const [pendingAds, setPendingAds] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const qBiz = query(collection(db, 'businesses'), where('status', '==', 'pending'));
    const unsubscribeBiz = onSnapshot(qBiz, (snapshot) => {
      setPendingBusinesses(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    const qAds = query(collection(db, 'ad_campaigns'), where('status', '==', 'pending'));
    const unsubscribeAds = onSnapshot(qAds, (snapshot) => {
      setPendingAds(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => {
      unsubscribeBiz();
      unsubscribeAds();
    };
  }, []);

  const handleApprove = async (collectionName: string, id: string) => {
    setLoading(true);
    try {
      await updateDoc(doc(db, collectionName, id), { 
        status: 'active',
        approved_at: new Date().toISOString()
      });
    } catch (error) {
       console.error(error);
    } finally {
       setLoading(false);
    }
  };

  const handleReject = async (collectionName: string, id: string) => {
    setLoading(true);
    try {
      await updateDoc(doc(db, collectionName, id), { 
        status: 'rejected'
      });
    } catch (error) {
       console.error(error);
    } finally {
       setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F0F2F5] p-6 lg:p-12">
      <header className="flex items-center justify-between mb-12">
        <div>
           <h1 className="text-3xl font-black text-dark flex items-center gap-3">
             <ShieldCheck className="w-10 h-10 text-primary" />
             NearBiz Admin
           </h1>
           <p className="text-gray-500 font-medium mt-1">Platform management console</p>
        </div>
        <div className="flex gap-4">
           <div className="bg-white px-6 py-3 rounded-2xl shadow-sm flex items-center gap-3 border border-gray-100">
             <div className="w-3 h-3 bg-emerald-500 rounded-full animate-pulse"></div>
             <span className="text-sm font-bold">System Online</span>
           </div>
        </div>
      </header>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-10">
        {/* Pending Businesses */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Store className="w-6 h-6 text-primary" />
              Pending Businesses ({pendingBusinesses.length})
            </h2>
            <button className="text-primary text-sm font-bold">View all</button>
          </div>
          <div className="space-y-4">
            {pendingBusinesses.length > 0 ? pendingBusinesses.map((biz) => (
              <div key={biz.id} className="bg-white p-6 rounded-[32px] shadow-sm border border-gray-100 flex items-center justify-between group hover:shadow-lg transition-all animate-in fade-in duration-300">
                <div className="flex items-center gap-4">
                   <div className="w-16 h-16 rounded-2xl bg-gray-50 overflow-hidden border border-gray-100">
                      <img src={biz.logo_url} className="w-full h-full object-cover" alt="Logo" />
                   </div>
                   <div>
                     <h3 className="font-bold text-dark">{biz.name}</h3>
                     <p className="text-xs text-gray-400 font-medium">{biz.category} • {biz.type}</p>
                     <p className="text-[10px] text-primary font-bold mt-1 uppercase tracking-tight">{biz.address}</p>
                   </div>
                </div>
                <div className="flex gap-2">
                   <button onClick={() => handleReject('businesses', biz.id)} className="w-12 h-12 rounded-2xl bg-red-50 text-red-500 flex items-center justify-center hover:bg-red-500 hover:text-white transition-all">
                      <X className="w-6 h-6" />
                   </button>
                   <button onClick={() => handleApprove('businesses', biz.id)} className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-500 flex items-center justify-center hover:bg-emerald-500 hover:text-white transition-all shadow-sm">
                      <Check className="w-6 h-6" />
                   </button>
                </div>
              </div>
            )) : (
              <div className="bg-white/50 rounded-[32px] p-12 text-center border-2 border-dashed border-gray-200">
                 <p className="text-gray-400 font-medium">No pending approval requests</p>
              </div>
            )}
          </div>
        </section>

        {/* Pending Ads */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Megaphone className="w-6 h-6 text-secondary" />
              Ad Review Queue ({pendingAds.length})
            </h2>
          </div>
          <div className="space-y-4">
             {pendingAds.length > 0 ? pendingAds.map((ad) => (
                <div key={ad.id} className="bg-white p-6 rounded-[32px] shadow-sm border border-gray-100 space-y-6 group hover:shadow-lg transition-all">
                   <div className="flex items-center justify-between">
                     <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600">
                           <Megaphone className="w-6 h-6" />
                        </div>
                        <div>
                          <h4 className="font-bold text-dark">{ad.name}</h4>
                          <p className="text-xs text-gray-400">Type: {ad.type} • Daily Cap: $20</p>
                        </div>
                     </div>
                     <span className="bg-amber-100 text-amber-600 text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest">Awaiting Review</span>
                   </div>

                   {ad.type === 'banner' && (
                     <div className="p-4 bg-[#F8F9FF] rounded-2xl border border-gray-100">
                        <p className="text-[10px] text-gray-400 font-bold uppercase mb-2">Preview</p>
                        <h5 className="font-black text-dark text-lg">{ad.headline}</h5>
                        <div className="inline-flex items-center gap-2 mt-4 bg-dark text-white px-4 py-2 rounded-xl text-xs font-bold">
                           {ad.cta_text}
                        </div>
                     </div>
                   )}

                   <div className="flex gap-4 pt-2">
                      <Button onClick={() => handleReject('ad_campaigns', ad.id)} variant="outline" className="flex-1 rounded-2xl border-gray-100 text-gray-400 hover:bg-red-50 hover:text-red-500 hover:border-red-100">Reject Campaign</Button>
                      <Button onClick={() => handleApprove('ad_campaigns', ad.id)} className="flex-1 rounded-2xl bg-dark text-white">Approve Strategy</Button>
                   </div>
                </div>
             )) : (
              <div className="bg-white/50 rounded-[32px] p-12 text-center border-2 border-dashed border-gray-200">
                 <p className="text-gray-400 font-medium">Clear ad queue</p>
              </div>
             )}
          </div>
        </section>
      </div>

      {/* Platform Analytics Card */}
      <section className="mt-12">
         <div className="bg-dark rounded-[48px] p-10 text-white relative overflow-hidden flex flex-col lg:flex-row items-center justify-between gap-12">
            <div className="relative z-10 lg:max-w-md">
               <h2 className="text-3xl font-black mb-4 leading-tight">Empower Growth in NearBiz</h2>
               <p className="text-white/60 font-medium text-lg mb-8">Oversee platform health, approve local gems, and manage ad revenue streams live.</p>
               <div className="grid grid-cols-2 gap-6">
                  <div className="bg-white/10 backdrop-blur-md p-6 rounded-3xl border border-white/10">
                     <Users className="w-8 h-8 text-secondary mb-3" />
                     <h4 className="text-2xl font-black">1.2K</h4>
                     <p className="text-xs font-bold text-white/50 uppercase tracking-widest mt-1">Total Users</p>
                  </div>
                  <div className="bg-white/10 backdrop-blur-md p-6 rounded-3xl border border-white/10">
                     <Megaphone className="w-8 h-8 text-primary mb-3" />
                     <h4 className="text-2xl font-black">84</h4>
                     <p className="text-xs font-bold text-white/50 uppercase tracking-widest mt-1">Active Ads</p>
                  </div>
               </div>
            </div>

            <div className="w-full lg:w-[400px] h-[300px] bg-white/5 rounded-[40px] border border-white/10 relative z-10 p-8">
               <div className="flex items-center justify-between mb-8">
                  <h4 className="font-bold">Growth Velocity</h4>
                  <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold">
                    <TrendingUp className="w-4 h-4" />
                    <span>+24.5%</span>
                  </div>
               </div>
               <div className="space-y-6">
                  {[1,2,3].map(i => (
                    <div key={i} className="h-2 w-full bg-white/5 rounded-full relative overflow-hidden">
                       <div className="absolute top-0 left-0 h-full bg-gradient-to-r from-primary to-secondary transition-all duration-1000" style={{ width: `${30 + i * 20}%` }}></div>
                    </div>
                  ))}
               </div>
            </div>

            {/* Decorative Gradients */}
            <div className="absolute -top-32 -right-32 w-96 h-96 bg-primary/20 rounded-full blur-[120px]"></div>
            <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-secondary/20 rounded-full blur-[120px]"></div>
         </div>
      </section>
    </div>
  );
}

function TrendingUp(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
      <polyline points="16 7 22 7 22 13" />
    </svg>
  );
}
