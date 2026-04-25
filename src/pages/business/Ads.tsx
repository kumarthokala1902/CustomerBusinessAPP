import React, { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../../lib/firebase';
import { Button } from '../../components/ui/Button';
import { Plus, Megaphone, BarChart3, Eye, MousePointer2, Clock, CheckCircle2, AlertCircle } from 'lucide-react';
import { cn } from '../../lib/utils';

export default function AdCampaignManager() {
  const [ads, setAds] = useState<any[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // Form State
  const [campaignName, setCampaignName] = useState('');
  const [type, setType] = useState<'banner' | 'story'>('banner');
  const [headline, setHeadline] = useState('');
  const [ctaText, setCtaText] = useState('');

  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(
      collection(db, 'ad_campaigns'),
      where('business_id', '==', auth.currentUser.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setAds(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => unsubscribe();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;
    setLoading(true);
    try {
      await addDoc(collection(db, 'ad_campaigns'), {
        business_id: auth.currentUser.uid,
        name: campaignName,
        type,
        headline,
        cta_text: ctaText,
        status: 'pending',
        created_at: new Date().toISOString()
      });
      setShowCreate(false);
      setCampaignName('');
      setHeadline('');
      setCtaText('');
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background p-6 space-y-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Ad Campaigns</h1>
          <p className="text-gray-400 text-sm">Boost your local visibility</p>
        </div>
        <Button onClick={() => setShowCreate(true)} className="rounded-2xl gap-2 h-14 px-6 bg-dark">
          <Plus className="w-5 h-5" />
          Create Ad
        </Button>
      </header>

      {/* Metrics Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
         <div className="bg-white p-6 rounded-[32px] border border-gray-50 flex items-center gap-4 shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600">
               <Eye className="w-6 h-6" />
            </div>
            <div>
              <p className="text-gray-400 text-xs font-bold uppercase">Impressions</p>
              <h3 className="text-xl font-black">12.4K</h3>
            </div>
         </div>
         <div className="bg-white p-6 rounded-[32px] border border-gray-50 flex items-center gap-4 shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-secondary/10 flex items-center justify-center text-secondary">
               <MousePointer2 className="w-6 h-6" />
            </div>
            <div>
              <p className="text-gray-400 text-xs font-bold uppercase">Clicks</p>
              <h3 className="text-xl font-black">842</h3>
            </div>
         </div>
         <div className="bg-white p-6 rounded-[32px] border border-gray-50 flex items-center gap-4 shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-purple-50 flex items-center justify-center text-purple-600">
               <BarChart3 className="w-6 h-6" />
            </div>
            <div>
              <p className="text-gray-400 text-xs font-bold uppercase">Avg CTR</p>
              <h3 className="text-xl font-black">6.8%</h3>
            </div>
         </div>
      </div>

      {ads.length > 0 ? (
        <div className="space-y-4">
          {ads.map((ad) => (
            <div key={ad.id} className="bg-white p-6 rounded-[32px] border border-gray-50 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-sm group hover:shadow-md transition-shadow">
              <div className="flex items-center gap-4">
                <div className={cn(
                  "w-16 h-16 rounded-2xl flex items-center justify-center",
                  ad.type === 'banner' ? "bg-blue-50 text-blue-600" : "bg-secondary/10 text-secondary"
                )}>
                  <Megaphone className="w-8 h-8" />
                </div>
                <div>
                  <h4 className="font-bold text-dark">{ad.name}</h4>
                  <p className="text-xs text-gray-400 font-medium">Type: {ad.type} • Created {new Date(ad.created_at).toLocaleDateString()}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-8">
                 <div className="text-center">
                   <p className="text-[10px] text-gray-400 font-bold uppercase">Status</p>
                   {ad.status === 'pending' ? (
                     <div className="flex items-center gap-1 text-amber-500 text-sm font-bold mt-1">
                        <Clock className="w-3.5 h-3.5" />
                        Pending
                     </div>
                   ) : ad.status === 'active' ? (
                     <div className="flex items-center gap-1 text-emerald-500 text-sm font-bold mt-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Active
                     </div>
                   ) : (
                    <div className="flex items-center gap-1 text-red-500 text-sm font-bold mt-1">
                        <AlertCircle className="w-3.5 h-3.5" />
                        Rejected
                    </div>
                   )}
                 </div>

                 <div className="text-center">
                   <p className="text-[10px] text-gray-400 font-bold uppercase">Budget</p>
                   <p className="text-sm font-bold mt-1">$20/day</p>
                 </div>

                 <button className="p-3 rounded-xl bg-gray-50 text-gray-400 group-hover:text-primary transition-colors">
                    <BarChart3 className="w-5 h-5" />
                 </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-[40px] p-12 text-center border-2 border-dashed border-gray-100">
           <Megaphone className="w-16 h-16 text-gray-200 mx-auto mb-4" />
           <h3 className="text-lg font-bold text-gray-400">No campaigns yet</h3>
           <p className="text-gray-400 text-sm mt-1 max-w-[200px] mx-auto">Start reaching more local customers today.</p>
        </div>
      )}

      {/* Create Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 backdrop-blur-sm bg-dark/20">
          <div className="bg-white w-full max-w-xl rounded-[40px] p-8 lg:p-12 shadow-2xl relative animate-in zoom-in-95 duration-200">
            <h2 className="text-2xl font-bold mb-2">New Ad Campaign</h2>
            <p className="text-gray-400 text-sm mb-8">Design your promotion in minutes</p>

            <form onSubmit={handleCreate} className="space-y-6">
              <div>
                <label className="block text-sm font-bold mb-2">Campaign Name</label>
                <input 
                  value={campaignName}
                  onChange={(e) => setCampaignName(e.target.value)}
                  className="w-full px-5 py-4 bg-background rounded-2xl border border-gray-100 focus:outline-none focus:ring-2 focus:ring-primary/20" 
                  placeholder="e.g. Summer Blowout"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setType('banner')}
                  className={cn(
                    "p-4 rounded-2xl border-2 transition-all text-center",
                    type === 'banner' ? "border-primary bg-primary/5 text-primary" : "border-gray-50 text-gray-400"
                  )}
                >
                  <h4 className="font-bold">Banner</h4>
                  <p className="text-[10px] opacity-70">Home screen hero</p>
                </button>
                <button
                  type="button"
                  onClick={() => setType('story')}
                  className={cn(
                    "p-4 rounded-2xl border-2 transition-all text-center",
                    type === 'story' ? "border-primary bg-primary/5 text-primary" : "border-gray-50 text-gray-400"
                  )}
                >
                  <h4 className="font-bold">Story</h4>
                  <p className="text-[10px] opacity-70">WhatsApp-style</p>
                </button>
              </div>

              {type === 'banner' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold mb-2">Headline</label>
                    <input 
                      value={headline}
                      onChange={(e) => setHeadline(e.target.value)}
                      className="w-full px-5 py-4 bg-background rounded-2xl border border-gray-100 focus:outline-none focus:ring-2 focus:ring-primary/20" 
                      placeholder="e.g. Get 20% off all services"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold mb-2">CTA Button Text</label>
                    <input 
                      value={ctaText}
                      onChange={(e) => setCtaText(e.target.value)}
                      className="w-full px-5 py-4 bg-background rounded-2xl border border-gray-100 focus:outline-none focus:ring-2 focus:ring-primary/20" 
                      placeholder="e.g. Book Now"
                      required
                    />
                  </div>
                </div>
              )}

              <div className="flex gap-4 pt-4">
                <Button type="button" variant="outline" className="flex-1 rounded-2xl" onClick={() => setShowCreate(false)}>Cancel</Button>
                <Button type="submit" disabled={loading} className="flex-[2] rounded-2xl bg-dark text-white">
                  {loading ? 'Submitting...' : 'Submit Review'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
