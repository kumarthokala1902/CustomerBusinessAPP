import React, { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { auth, db, storage, handleFirestoreError } from '../../lib/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { Button } from '../../components/ui/Button';
import { LogOut, User, Settings, Shield, ShoppingBag, Calendar, Heart, ChevronRight, Camera, Save, X, Phone, Loader2, ArrowLeft, LayoutDashboard } from 'lucide-react';
import BottomNav from '../../components/layout/BottomNav';
import { useNavigate } from 'react-router-dom';
import { cn } from '../../lib/utils';

export default function Profile() {
  const { profile, user } = useAuth();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    full_name: '',
    phone: '',
  });
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);

  useEffect(() => {
    if (profile) {
      setFormData({
        full_name: profile.full_name || '',
        phone: profile.phone || '',
      });
      setAvatarPreview(profile.avatar_url || null);
    }
  }, [profile]);

  const handleLogout = async () => {
    await auth.signOut();
    navigate('/login');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAvatarFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    try {
      let avatarUrl = profile?.avatar_url;

      if (avatarFile) {
        const storageRef = ref(storage, `avatars/${user.uid}`);
        await uploadBytes(storageRef, avatarFile);
        avatarUrl = await getDownloadURL(storageRef);
      }

      const profileRef = doc(db, 'profiles', user.uid);
      const updateData = {
        full_name: formData.full_name,
        phone: formData.phone,
        avatar_url: avatarUrl,
      };

      await updateDoc(profileRef, updateData);
      setIsEditing(false);
    } catch (error) {
      handleFirestoreError(error, 'update', `profiles/${user.uid}`);
    } finally {
      setLoading(false);
    }
  };

  const cancelEdit = () => {
    if (profile) {
      setFormData({
        full_name: profile.full_name || '',
        phone: profile.phone || '',
      });
      setAvatarPreview(profile.avatar_url || null);
    }
    setAvatarFile(null);
    setIsEditing(false);
  };

  const getBackPath = () => {
    if (profile?.role === 'business') return '/business/dashboard';
    if (profile?.role === 'super_admin') return '/superadmin/dashboard';
    return '/';
  };

  return (
    <div className="min-h-screen bg-background pb-32">
       <header className="px-6 pt-12 pb-10 bg-white rounded-b-[48px] shadow-sm border-b border-gray-50 flex flex-col items-center relative">
          <button 
            onClick={() => navigate(getBackPath())}
            className="absolute top-8 left-6 w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-dark hover:bg-white hover:shadow-md transition-all active:scale-95"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div className="relative group">
            <div className="w-24 h-24 rounded-[32px] bg-primary/10 flex items-center justify-center border-4 border-white shadow-xl overflow-hidden mb-4">
               {avatarPreview ? (
                 <img src={avatarPreview} className="w-full h-full object-cover" alt="Profile" />
               ) : (
                 <User className="w-10 h-10 text-primary" />
               )}
               {isEditing && (
                 <label className="absolute inset-0 bg-black/40 flex items-center justify-center cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity">
                    <Camera className="w-8 h-8 text-white" />
                    <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                 </label>
               )}
            </div>
            {!isEditing && (
              <button 
                onClick={() => setIsEditing(true)}
                className="absolute bottom-6 -right-2 w-8 h-8 bg-dark text-white rounded-xl border-4 border-white flex items-center justify-center shadow-lg transition-transform hover:scale-110"
              >
                 <Settings className="w-4 h-4" />
              </button>
            )}
          </div>
          
          {isEditing ? (
            <form onSubmit={handleSubmit} className="w-full max-w-xs space-y-4 mt-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Full Name</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    value={formData.full_name}
                    onChange={(e) => setFormData(prev => ({ ...prev, full_name: e.target.value }))}
                    className="w-full h-14 pl-12 pr-4 bg-gray-50 border-none rounded-2xl font-bold text-dark focus:ring-2 focus:ring-primary/20 transition-all"
                    placeholder="Enter your name"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Phone Number</label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                    className="w-full h-14 pl-12 pr-4 bg-gray-50 border-none rounded-2xl font-bold text-dark focus:ring-2 focus:ring-primary/20 transition-all"
                    placeholder="Enter phone number"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={cancelEdit}
                  className="flex-1 rounded-2xl h-12"
                  disabled={loading}
                >
                  <X className="w-4 h-4 mr-2" />
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  className="flex-1 rounded-2xl h-12"
                  disabled={loading}
                >
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      Save
                    </>
                  )}
                </Button>
              </div>
            </form>
          ) : (
            <div className="text-center">
              <h1 className="text-2xl font-black text-dark">{profile?.full_name || 'User Name'}</h1>
              <div className="flex items-center justify-center gap-2 mt-1">
                <p className="text-gray-400 text-sm font-bold uppercase tracking-widest">{profile?.role} Account</p>
                {profile?.phone && (
                  <>
                    <span className="text-gray-200">•</span>
                    <p className="text-gray-400 text-sm font-bold">{profile.phone}</p>
                  </>
                )}
              </div>
            </div>
          )}
       </header>

       <main className="p-6 space-y-6 mt-4">
          <div className="bg-white rounded-[32px] border border-gray-50 shadow-sm overflow-hidden divide-y divide-gray-50">
             {profile?.role === 'business' && (
               <button className="w-full p-6 flex items-center justify-between group" onClick={() => navigate('/business/dashboard')}>
                  <div className="flex items-center gap-4">
                     <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">
                        <LayoutDashboard className="w-5 h-5" />
                     </div>
                     <span className="font-bold text-dark group-hover:text-primary transition-colors">Business Dashboard</span>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-300" />
               </button>
             )}
             <button className="w-full p-6 flex items-center justify-between group" onClick={() => navigate('/bookings')}>
                <div className="flex items-center gap-4">
                   <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                      <Calendar className="w-5 h-5" />
                   </div>
                   <span className="font-bold text-dark group-hover:text-primary transition-colors">My Bookings</span>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-300" />
             </button>
             <button className="w-full p-6 flex items-center justify-between group">
                <div className="flex items-center gap-4">
                   <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                      <ShoppingBag className="w-5 h-5" />
                   </div>
                   <span className="font-bold text-dark group-hover:text-primary transition-colors">Order History</span>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-300" />
             </button>
             <button className="w-full p-6 flex items-center justify-between group">
                <div className="flex items-center gap-4">
                   <div className="w-10 h-10 rounded-xl bg-pink-50 text-pink-600 flex items-center justify-center">
                      <Heart className="w-5 h-5" />
                   </div>
                   <span className="font-bold text-dark group-hover:text-primary transition-colors">Wishlist</span>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-300" />
             </button>
          </div>

          <div className="bg-white rounded-[32px] border border-gray-50 shadow-sm overflow-hidden divide-y divide-gray-50">
             <button className="w-full p-6 flex items-center justify-between group text-red-500" onClick={handleLogout}>
                <div className="flex items-center gap-4">
                   <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
                      <LogOut className="w-5 h-5" />
                   </div>
                   <span className="font-bold group-hover:translate-x-1 transition-transform">Log Out</span>
                </div>
             </button>
          </div>

          <div className="flex items-center justify-center gap-2 pt-8">
             <Shield className="w-4 h-4 text-gray-300" />
             <span className="text-[10px] text-gray-300 font-bold uppercase tracking-widest leading-none">Secured by NearBiz Inc.</span>
          </div>
       </main>

       <BottomNav />
    </div>
  );
}
