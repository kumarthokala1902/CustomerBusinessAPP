import React, { useState, useEffect } from 'react';
import { db, auth } from '../../lib/firebase';
import { collection, query, onSnapshot, addDoc, deleteDoc, doc, Timestamp } from 'firebase/firestore';
import { 
  Scissors, 
  Plus, 
  Trash2, 
  Edit3, 
  Clock, 
  ChevronLeft,
  AlertCircle,
  X
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { useNavigate } from 'react-router-dom';

export default function ServiceManagement() {
  const [services, setServices] = useState<any[]>([]);
  const [business, setBusiness] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    price: '',
    duration: '60',
    description: ''
  });

  useEffect(() => {
    if (!auth.currentUser) return;

    const bizRef = doc(db, 'businesses', auth.currentUser.uid);
    const unsubBiz = onSnapshot(bizRef, (doc) => {
      if (doc.exists()) setBusiness(doc.data());
    });

    const q = query(collection(db, `businesses/${auth.currentUser.uid}/services`));
    const unsubServices = onSnapshot(q, (snapshot) => {
      setServices(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    });

    return () => {
      unsubBiz();
      unsubServices();
    };
  }, []);

  const handleAddService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser || business?.status !== 'active') return;

    setIsSaving(true);
    try {
      await addDoc(collection(db, `businesses/${auth.currentUser.uid}/services`), {
        name: formData.name,
        price: parseFloat(formData.price),
        duration_mins: parseInt(formData.duration),
        description: formData.description,
        is_active: true,
        created_at: Timestamp.now()
      });
      setIsModalOpen(false);
      setFormData({ name: '', price: '', duration: '60', description: '' });
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this service?')) return;
    try {
      await deleteDoc(doc(db, `businesses/${auth.currentUser.uid}/services`, id));
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return null;

  return (
    <div className="min-h-screen bg-background pb-32">
       <header className="px-6 pt-10 pb-6 bg-white border-b border-gray-100 flex items-center justify-between sticky top-0 z-30">
          <button onClick={() => navigate(-1)} className="w-10 h-10 bg-gray-50 rounded-2xl flex items-center justify-center text-dark">
             <ChevronLeft className="w-6 h-6" />
          </button>
          <h1 className="text-lg font-bold">Service Menu</h1>
          <div className="w-10"></div>
       </header>

       <main className="p-6">
          {business?.status !== 'active' && (
             <div className="mb-8 p-6 bg-amber-50 rounded-[32px] border border-amber-100 flex items-center gap-4">
                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-amber-500 shadow-sm">
                   <AlertCircle className="w-6 h-6" />
                </div>
                <div>
                   <p className="font-bold text-amber-900">Account Pending Approval</p>
                   <p className="text-amber-700/70 text-sm">Services cannot be managed until approved.</p>
                </div>
             </div>
          )}

          <div className="flex items-center justify-between mb-8">
             <h2 className="text-gray-400 font-bold text-xs uppercase tracking-widest">{services.length} Services Listed</h2>
             <Button 
               disabled={business?.status !== 'active'}
               onClick={() => setIsModalOpen(true)} 
               className="rounded-2xl h-12 px-6 flex items-center gap-2"
             >
                <Plus className="w-5 h-5" />
                New Service
             </Button>
          </div>

          <div className="space-y-4">
             {services.map(service => (
               <div key={service.id} className="bg-white p-6 rounded-[32px] border border-gray-100 shadow-sm group">
                  <div className="flex items-start justify-between">
                     <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-primary/5 flex items-center justify-center text-primary">
                           <Scissors className="w-7 h-7" />
                        </div>
                        <div>
                           <h4 className="font-bold text-dark text-lg">{service.name}</h4>
                           <div className="flex items-center gap-2 mt-1">
                              <span className="flex items-center gap-1 text-[10px] font-black uppercase text-gray-400">
                                 <Clock className="w-3 h-3" />
                                 {service.duration_mins} MINS
                              </span>
                              <span className="w-1 h-1 bg-gray-200 rounded-full" />
                              <span className="text-[10px] font-black uppercase text-emerald-500">Active</span>
                           </div>
                        </div>
                     </div>
                     <div className="flex gap-2">
                        <button className="p-2 text-gray-300 hover:text-primary transition-colors"><Edit3 className="w-5 h-5"/></button>
                        <button onClick={() => handleDelete(service.id)} className="p-2 text-gray-300 hover:text-red-500 transition-colors"><Trash2 className="w-5 h-5"/></button>
                     </div>
                  </div>
                  <div className="mt-6 flex items-center justify-between pt-6 border-t border-gray-50">
                     <span className="text-2xl font-black text-primary">${service.price}</span>
                     <button className="text-xs font-bold text-gray-400 uppercase tracking-widest hover:text-dark">Edit Capacity</button>
                  </div>
               </div>
             ))}
          </div>
       </main>

       {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center bg-dark/20 backdrop-blur-sm">
             <div className="w-full max-w-xl bg-white rounded-[40px] shadow-2xl p-8 animate-in slide-in-from-bottom-8 duration-300">
                <div className="flex items-center justify-between mb-8">
                   <h3 className="text-2xl font-black text-dark">Add Service</h3>
                   <button onClick={() => setIsModalOpen(false)} className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400">
                      <X className="w-6 h-6" />
                   </button>
                </div>

                <form onSubmit={handleAddService} className="space-y-6">
                   <div className="space-y-2">
                      <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-2">Service Name</label>
                      <input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-gray-50 border-none rounded-2xl p-4 font-semibold" />
                   </div>

                   <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-2">
                         <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-2">Price ($)</label>
                         <input required type="number" step="0.01" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} className="w-full bg-gray-50 border-none rounded-2xl p-4 font-semibold" />
                      </div>
                      <div className="space-y-2">
                         <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-2">Duration (mins)</label>
                         <select value={formData.duration} onChange={e => setFormData({...formData, duration: e.target.value})} className="w-full bg-gray-50 border-none rounded-2xl p-4 font-semibold">
                            <option value="15">15 Mins</option>
                            <option value="30">30 Mins</option>
                            <option value="45">45 Mins</option>
                            <option value="60">1 Hour</option>
                            <option value="90">1.5 Hours</option>
                            <option value="120">2 Hours</option>
                         </select>
                      </div>
                   </div>

                   <div className="space-y-2">
                      <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-2">Description</label>
                      <textarea required value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full bg-gray-50 border-none rounded-2xl p-4 font-semibold" rows={3} />
                   </div>

                   <Button isLoading={isSaving} type="submit" className="w-full h-16 rounded-[24px] font-black text-lg shadow-xl shadow-primary/20">
                      Publish Service
                   </Button>
                </form>
             </div>
          </div>
       )}
    </div>
  );
}
