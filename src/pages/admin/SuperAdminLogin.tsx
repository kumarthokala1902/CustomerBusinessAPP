import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth, db } from '../../lib/firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { Button } from '../../components/ui/Button';
import { Shield, Lock, Mail, AlertCircle } from 'lucide-react';

export default function SuperAdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // For the first time, if the superadmin doesn't exist, we might need to handle it.
      // But we'll try standard login first.
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Check role
      const docRef = doc(db, 'profiles', user.uid);
      let docSnap = await getDoc(docRef);

      // Bootstrap super admin if it's the specific email and role is missing
      const admins = ['superadmin@gmail.com', 'kumarreddythokala13@gmail.com'];
      if (admins.includes(email) && (!docSnap.exists() || docSnap.data().role !== 'super_admin')) {
        await setDoc(docRef, {
          role: 'super_admin',
          full_name: 'Super Admin',
          onboarded: true,
          created_at: new Date().toISOString()
        }, { merge: true });
        docSnap = await getDoc(docRef);
      }

      if (docSnap.exists()) {
        const profile = docSnap.data();
        if (profile.role === 'super_admin') {
          navigate('/superadmin/dashboard');
        } else {
          setError('Access denied. You do not have super admin privileges.');
          await auth.signOut();
        }
      } else {
        // Handle case where profile doc doesn't exist yet
        setError('Super admin profile not found.');
        await auth.signOut();
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to login as Super Admin');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FF] flex items-center justify-center p-6 font-sans">
      <div className="w-full max-w-md bg-white rounded-[40px] shadow-2xl p-10 border border-gray-100">
        <div className="flex flex-col items-center mb-10">
          <div className="w-20 h-20 bg-gradient-to-br from-dark to-gray-700 rounded-[28px] flex items-center justify-center shadow-xl mb-6">
            <Shield className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-black text-dark tracking-tight">Super Admin</h1>
          <p className="text-gray-400 mt-2 font-medium">Enterprise Management Portal</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-2xl flex items-center gap-3 text-sm font-bold border border-red-100">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-4">Admin Email</label>
            <div className="relative">
              <Mail className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="superadmin@gmail.com"
                className="w-full bg-gray-50 border-none rounded-[20px] py-4 pl-14 pr-6 focus:ring-2 focus:ring-dark/10 transition-all font-semibold"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-4">Passcode</label>
            <div className="relative">
              <Lock className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-gray-50 border-none rounded-[20px] py-4 pl-14 pr-6 focus:ring-2 focus:ring-dark/10 transition-all font-semibold"
                required
              />
            </div>
          </div>

          <Button 
            type="submit" 
            isLoading={loading}
            className="w-full h-16 bg-dark text-white rounded-[24px] font-black text-lg hover:shadow-xl active:scale-95 transition-all mt-4"
          >
            Authenticate Access
          </Button>
        </form>

        <p className="mt-10 text-center text-[10px] text-gray-300 font-bold uppercase tracking-widest">
          Secure Terminal v2.4.0 • Encrypted Connection
        </p>
      </div>
    </div>
  );
}
