import React, { useState } from 'react';
import { createUserWithEmailAndPassword, signInWithPopup } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db, googleProvider } from '../../lib/firebase';
import { Button } from '../../components/ui/Button';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { UserPlus, User, Store } from 'lucide-react';
import { cn } from '../../lib/utils';
import { UserRole } from '../../types';
import { useAuthStore } from '../../stores/authStore';

export default function Signup() {
  const [searchParams] = useSearchParams();
  const initialRole = (searchParams.get('role') as UserRole) || 'customer';
  const [role, setRole] = useState<UserRole>(initialRole);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { setProfile } = useAuthStore();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { user } = await createUserWithEmailAndPassword(auth, email, password);
      const profileData = {
        id: user.uid,
        role,
        full_name: fullName,
        email: user.email || email,
        onboarded: role === 'customer',
        created_at: new Date().toISOString()
      };
      await setDoc(doc(db, 'profiles', user.uid), profileData);
      setProfile(profileData);
      
      // Navigate based on role
      if (role === 'business') {
        navigate('/onboarding');
      } else {
        navigate('/');
      }
    } catch (err: any) {
      if (err.code === 'auth/email-already-in-use') {
        setError('This email is already registered. Please try logging in instead.');
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    try {
      const { user } = await signInWithPopup(auth, googleProvider);
      const profileData = {
        id: user.uid,
        role,
        full_name: user.displayName || fullName || 'New User',
        email: user.email || '',
        onboarded: role === 'customer',
        created_at: new Date().toISOString()
      };
      // For Google, check if profile exists, if not create with selected role
      await setDoc(doc(db, 'profiles', user.uid), profileData, { merge: true });
      setProfile(profileData);

      if (role === 'business') {
        navigate('/onboarding');
      } else {
        navigate('/');
      }
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md bg-white p-8 rounded-[32px] shadow-sm">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <UserPlus className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-2xl font-bold">Join NearBiz</h1>
          <p className="text-gray-500">Create your account to get started</p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-500 p-4 rounded-xl mb-6 text-sm">
            {error}
          </div>
        )}

        <div className="flex gap-4 mb-8">
          <button
            type="button"
            onClick={() => setRole('customer')}
            className={cn(
              "flex-1 p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-2",
              role === 'customer' ? "border-primary bg-primary/5 text-primary" : "border-gray-100 text-gray-400"
            )}
          >
            <User className="w-6 h-6" />
            <span className="font-semibold text-sm">Customer</span>
          </button>
          <button
            type="button"
            onClick={() => setRole('business')}
            className={cn(
              "flex-1 p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-2",
              role === 'business' ? "border-primary bg-primary/5 text-primary" : "border-gray-100 text-gray-400"
            )}
          >
            <Store className="w-6 h-6" />
            <span className="font-semibold text-sm">Business</span>
          </button>
        </div>

        <form onSubmit={handleSignup} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-4 py-3 bg-background rounded-xl border border-gray-100 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-sans"
              placeholder="John Doe"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 bg-background rounded-xl border border-gray-100 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-sans"
              placeholder="name@example.com"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 bg-background rounded-xl border border-gray-100 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-sans"
              placeholder="••••••••"
              required
            />
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Creating Account...' : 'Sign Up'}
          </Button>
        </form>

        <div className="mt-6">
          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-100"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500 uppercase">Or</span>
            </div>
          </div>

          <Button 
            type="button" 
            variant="outline" 
            className="w-full flex items-center justify-center gap-2"
            onClick={handleGoogleSignup}
          >
            <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-5 h-5" />
            Sign Up with Google
          </Button>
        </div>

        <p className="mt-8 text-center text-sm text-gray-500">
          {role === 'customer' ? (
            <>
              Registering a business?{' '}
              <button 
                type="button" 
                onClick={() => setRole('business')} 
                className="text-primary font-semibold hover:underline"
              >
                Business Signup
              </button>
            </>
          ) : (
            <>
              Looking for services?{' '}
              <button 
                type="button" 
                onClick={() => setRole('customer')} 
                className="text-primary font-semibold hover:underline"
              >
                Customer Signup
              </button>
            </>
          )}
        </p>

        <p className="mt-2 text-center text-sm text-gray-500">
          Already have an account?{' '}
          <Link to={`/login?role=${role}`} className="text-primary font-semibold">Log In</Link>
        </p>
      </div>
    </div>
  );
}
