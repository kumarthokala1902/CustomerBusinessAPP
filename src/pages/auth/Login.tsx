import React, { useState } from 'react';
import { signInWithPopup, signInWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError } from '../../lib/firebase';
import { Button } from '../../components/ui/Button';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { LogIn, User, Store } from 'lucide-react';
import { cn } from '../../lib/utils';
import { UserRole } from '../../types';

export default function Login() {
  const [searchParams] = useSearchParams();
  const initialRole = (searchParams.get('role') as UserRole) || 'customer';
  const [role, setRole] = useState<UserRole>(initialRole);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Verify profile role immediately if possible to provide feedback
      try {
        const path = `profiles/${user.uid}`;
        const profileSnap = await getDoc(doc(db, 'profiles', user.uid));
        if (profileSnap.exists()) {
          const profileData = profileSnap.data();
          if (profileData.role !== role) {
            setError(`This account is registered as a ${profileData.role}. Please log in using the correct portal.`);
            await auth.signOut();
            return;
          }
        }
      } catch (profErr: any) {
        console.error("Profile check failed during login:", profErr);
        if (profErr.message?.toLowerCase().includes('permission')) {
          console.error("Permission denied for profiles/" + user.uid);
        }
        // We'll let it pass and the useAuth hook will handle the redirect
      }
    } catch (err: any) {
      if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        setError('Invalid email or password.');
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError('');
    try {
      const userCredential = await signInWithPopup(auth, googleProvider);
      const user = userCredential.user;

      // For Google login, check profile and ensure role matches OR create if new
      try {
        const profileSnap = await getDoc(doc(db, 'profiles', user.uid));
        if (profileSnap.exists()) {
          const profileData = profileSnap.data();
          if (profileData.role !== role) {
            setError(`This account is registered as a ${profileData.role}. Please log in using the correct portal.`);
            await auth.signOut();
            return;
          }
        } else {
          // New user from Google
          setError('No account found. Please sign up first.');
          await auth.signOut();
        }
      } catch (profErr: any) {
        console.error("Profile check failed during Google login:", profErr);
        if (profErr.message?.toLowerCase().includes('permission')) {
          console.error("Permission denied for profiles/" + user.uid);
        }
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
            <LogIn className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-2xl font-bold">Welcome Back</h1>
          <p className="text-gray-500">Log in to your NearBiz account</p>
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

        <form onSubmit={handleEmailLogin} className="space-y-4">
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
            {loading ? 'Logging in...' : 'Log In'}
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
            onClick={handleGoogleLogin}
          >
            <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-5 h-5" />
            Continue with Google
          </Button>
        </div>

        <p className="mt-8 text-center text-sm text-gray-500">
          {role === 'customer' ? (
            <>
              Are you a business?{' '}
              <button 
                type="button" 
                onClick={() => setRole('business')} 
                className="text-primary font-semibold hover:underline"
              >
                Go to Business Hub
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
                Go to Customer Login
              </button>
            </>
          )}
        </p>

        <p className="mt-2 text-center text-sm text-gray-500">
          Don't have an account?{' '}
          <Link to={`/signup?role=${role}`} className="text-primary font-semibold">Sign Up</Link>
        </p>
      </div>
    </div>
  );
}
