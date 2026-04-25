import React, { useState, useEffect } from 'react';
import { db, auth } from '../../lib/firebase';
import { collection, query, onSnapshot, addDoc, deleteDoc, doc, Timestamp } from 'firebase/firestore';
import { 
  Users, 
  Plus, 
  Trash2, 
  User,
  ChevronLeft,
  X,
  Mail,
  Briefcase
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { useNavigate } from 'react-router-dom';

export default function TeamManagement() {
  const [members, setMembers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    role: '',
    email: ''
  });

  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(collection(db, `businesses/${auth.currentUser.uid}/team_members`));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setMembers(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;

    setIsSaving(true);
    try {
      await addDoc(collection(db, `businesses/${auth.currentUser.uid}/team_members`), {
        name: formData.name,
        role: formData.role,
        email: formData.email,
        created_at: Timestamp.now()
      });
      setIsModalOpen(false);
      setFormData({ name: '', role: '', email: '' });
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Remove this team member?')) return;
    try {
      await deleteDoc(doc(db, `businesses/${auth.currentUser.uid}/team_members`, id));
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return null;

  return (
    <div className="min-h-screen bg-[#F8F9FF] pb-32">
       <header className="px-6 pt-10 pb-6 bg-white border-b border-gray-100 flex items-center justify-between sticky top-0 z-30">
          <button onClick={() => navigate(-1)} className="w-10 h-10 bg-gray-50 rounded-2xl flex items-center justify-center text-dark">
             <ChevronLeft className="w-6 h-6" />
          </button>
          <h1 className="text-lg font-bold">Team Management</h1>
          <div className="w-10"></div>
       </header>

       <main className="p-6">
          <div className="flex items-center justify-between mb-8">
             <h2 className="text-gray-400 font-bold text-xs uppercase tracking-widest">{members.length} Members</h2>
             <Button 
               onClick={() => setIsModalOpen(true)} 
               className="rounded-2xl h-12 px-6 flex items-center gap-2"
             >
                <Plus className="w-5 h-5" />
                Add Member
             </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             {members.map(member => (
               <div key={member.id} className="bg-white p-6 rounded-[32px] border border-gray-100 shadow-sm flex items-center justify-between">
                  <div className="flex items-center gap-4">
                     <div className="w-14 h-14 rounded-2xl bg-amber-50 flex items-center justify-center text-amber-600">
                        <User className="w-7 h-7" />
                     </div>
                     <div>
                        <h4 className="font-bold text-dark text-lg">{member.name}</h4>
                        <p className="text-gray-400 text-xs font-bold uppercase tracking-widest">{member.role}</p>
                     </div>
                  </div>
                  <button onClick={() => handleDelete(member.id)} className="p-2 text-gray-300 hover:text-red-500 transition-colors">
                    <Trash2 className="w-5 h-5"/>
                  </button>
               </div>
             ))}
          </div>

          {members.length === 0 && (
            <div className="py-20 flex flex-col items-center text-center opacity-40">
              <Users className="w-16 h-16 mb-4" />
              <p className="font-bold">No team members added yet</p>
            </div>
          )}
       </main>

       {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center bg-dark/20 backdrop-blur-sm">
             <div className="w-full max-w-xl bg-white rounded-[40px] shadow-2xl p-8">
                <div className="flex items-center justify-between mb-8">
                   <h3 className="text-2xl font-black text-dark">Add Team Member</h3>
                   <button onClick={() => setIsModalOpen(false)} className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400">
                      <X className="w-6 h-6" />
                   </button>
                </div>

                <form onSubmit={handleAddMember} className="space-y-6">
                   <div className="space-y-2">
                      <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-2">Full Name</label>
                      <input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-gray-50 border-none rounded-2xl p-4 font-semibold" placeholder="e.g. John Doe" />
                   </div>

                   <div className="space-y-2">
                      <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-2">Role / Title</label>
                      <input required value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})} className="w-full bg-gray-50 border-none rounded-2xl p-4 font-semibold" placeholder="e.g. Senior Stylist" />
                   </div>

                   <div className="space-y-2">
                      <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-2">Email (Optional)</label>
                      <input type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full bg-gray-50 border-none rounded-2xl p-4 font-semibold" placeholder="john@example.com" />
                   </div>

                   <Button isLoading={isSaving} type="submit" className="w-full h-16 rounded-[24px] font-black text-lg shadow-xl shadow-primary/20">
                      Save Member
                   </Button>
                </form>
             </div>
          </div>
       )}
    </div>
  );
}
