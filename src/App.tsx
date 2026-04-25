import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAuth } from './hooks/useAuth';
import Login from './pages/auth/Login';
import Signup from './pages/auth/Signup';
import Home from './pages/customer/Home';
import Discover from './pages/customer/Discover';
import Shop from './pages/customer/Shop';
import Cart from './pages/customer/Cart';
import Profile from './pages/customer/Profile';
import MyBookings from './pages/customer/MyBookings';
import BusinessProfile from './pages/customer/BusinessProfile';
import BookingFlow from './pages/customer/BookingFlow';
import Onboarding from './pages/business/Onboarding';
import SuperAdminLogin from './pages/admin/SuperAdminLogin';
import SuperAdminDashboard from './pages/admin/SuperAdminDashboard';
import BusinessRequests from './pages/admin/BusinessRequests';
import UserManagement from './pages/admin/UserManagement';
import BusinessDashboard from './pages/business/Dashboard';
import ProductManagement from './pages/business/ProductManagement';
import ServiceManagement from './pages/business/ServiceManagement';
import BusinessCalendar from './pages/business/Calendar';
import TeamManagement from './pages/business/TeamManagement';
import AdCampaignManager from './pages/business/Ads';
import RoleBasedRedirect from './components/auth/RoleBasedRedirect';
import { Check } from 'lucide-react';
import { Button } from './components/ui/Button';

const queryClient = new QueryClient();

function AppRoutes() {
  const { user, profile, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#F8F9FF]">
        <div className="w-12 h-12 border-4 border-[#3B6BF5] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <Routes>
      {/* Public/Auth Routes */}
      <Route path="/login" element={!user ? <Login /> : <RoleBasedRedirect />} />
      <Route path="/signup" element={!user ? <Signup /> : <RoleBasedRedirect />} />
      
      {/* Customer Routes */}
      <Route path="/" element={<Home />} />
      <Route path="/discover" element={<Discover />} />
      <Route path="/shop" element={<Shop />} />
      <Route path="/cart" element={<Cart />} />
      <Route path="/profile" element={user ? <Profile /> : <Navigate to="/login" />} />
      <Route path="/bookings" element={user ? <MyBookings /> : <Navigate to="/login" />} />
      <Route path="/business/:id" element={<BusinessProfile />} />
      <Route path="/book/:businessId/:serviceId" element={user ? <BookingFlow /> : <Navigate to="/login" />} />
      <Route path="/bookings/success" element={<div className="flex flex-col items-center justify-center min-h-screen bg-white p-6 text-center">
        <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mb-6">
          <Check className="w-10 h-10 text-emerald-600" />
        </div>
        <h1 className="text-2xl font-bold mb-2">Booking Success!</h1>
        <p className="text-gray-500 mb-8">Your appointment has been confirmed.</p>
        <div className="flex flex-col gap-3 w-full">
          <Button onClick={() => window.location.href = '/bookings'} className="w-full h-14 rounded-2xl bg-dark">View My Bookings</Button>
          <Button variant="outline" onClick={() => window.location.href = '/'} className="w-full h-14 rounded-2xl">Back to Home</Button>
        </div>
      </div>} />
      
      {/* Business Onboarding */}
      <Route path="/onboarding" element={user ? <Onboarding /> : <Navigate to="/login" />} />
      
      {/* Business Dashboard */}
      <Route path="/business/dashboard" element={user ? <BusinessDashboard /> : <Navigate to="/login" />} />
      <Route path="/business/products" element={user ? <ProductManagement /> : <Navigate to="/login" />} />
      <Route path="/business/services" element={user ? <ServiceManagement /> : <Navigate to="/login" />} />
      <Route path="/business/calendar" element={user ? <BusinessCalendar /> : <Navigate to="/login" />} />
      <Route path="/business/team" element={user ? <TeamManagement /> : <Navigate to="/login" />} />
      <Route path="/business/ads" element={user ? <AdCampaignManager /> : <Navigate to="/login" />} />
      
      {/* Super Admin Routes */}
      <Route path="/superadmin" element={<SuperAdminLogin />} />
      <Route path="/superadmin/dashboard" element={user ? <SuperAdminDashboard /> : <Navigate to="/login" />} />
      <Route path="/superadmin/requests" element={user ? <BusinessRequests /> : <Navigate to="/login" />} />
      <Route path="/superadmin/users" element={user ? <UserManagement /> : <Navigate to="/login" />} />
      
      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </QueryClientProvider>
  );
}
