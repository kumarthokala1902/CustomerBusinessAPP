import { Navigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { auth } from '../../lib/firebase';

export default function RoleBasedRedirect() {
  const { profile, loading, user } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#F8F9FF]">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!profile) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#F8F9FF] p-6 text-center">
        <div className="w-12 h-12 border-4 border-[#3B6BF5] border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-gray-900 font-bold text-xl mb-2">Almost there!</p>
        <p className="text-gray-500 mb-8 max-w-xs mx-auto">We're setting up your experience. This shouldn't take long.</p>
        
        <div className="space-y-4 w-full max-w-xs">
          <button 
            onClick={() => window.location.reload()}
            className="w-full py-4 bg-white border border-gray-200 rounded-2xl font-semibold shadow-sm hover:bg-gray-50 transition-colors"
          >
            Refresh Page
          </button>
          
          <button 
            onClick={() => auth.signOut()}
            className="w-full py-4 text-red-500 font-semibold hover:underline"
          >
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  if (profile.role === 'business') {
    if (!profile.onboarded) {
      return <Navigate to="/onboarding" replace />;
    }
    return <Navigate to="/business/dashboard" replace />;
  }

  if (profile.role === 'super_admin') {
    return <Navigate to="/superadmin/dashboard" replace />;
  }

  if (profile.role === 'admin') {
    return <Navigate to="/admin" replace />;
  }

  return <Navigate to="/" replace />;
}
