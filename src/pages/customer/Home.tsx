import React, { useState, useEffect } from 'react';
import { Search, Bell, MapPin, Scissors, HeartPulse, Dumbbell, Coffee, ShoppingBag, Palette } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { Button } from '../../components/ui/Button';
import BottomNav from '../../components/layout/BottomNav';
import CategoryPill from '../../components/customer/CategoryPill';
import StoryRing from '../../components/customer/StoryRing';
import BannerAd from '../../components/ads/BannerAd';
import BusinessCard from '../../components/business/BusinessCard';
import { useNavigate } from 'react-router-dom';

interface Category {
  id: string;
  label: string;
  icon: React.ComponentType<any>;
  color: string;
  bg: string;
}

const CATEGORIES: Category[] = [
  { id: 'salon', label: 'Salon', icon: Scissors, color: 'text-pink-500', bg: 'bg-pink-50' },
  { id: 'clinic', label: 'Clinic', icon: HeartPulse, color: 'text-red-500', bg: 'bg-red-50' },
  { id: 'gym', label: 'Gym', icon: Dumbbell, color: 'text-blue-500', bg: 'bg-blue-50' },
  { id: 'studio', label: 'Studio', icon: Palette, color: 'text-purple-500', bg: 'bg-purple-50' },
  { id: 'restaurant', label: 'Food', icon: Coffee, color: 'text-orange-500', bg: 'bg-orange-50' },
  { id: 'retail', label: 'Retail', icon: ShoppingBag, color: 'text-emerald-500', bg: 'bg-emerald-50' },
];

export default function Home() {
  const { profile, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [location, setLocation] = useState('Fetching location...');

  useEffect(() => {
    if (authLoading) return;
    if (profile?.role === 'business' && !profile.onboarded) {
      navigate('/onboarding', { replace: true });
    }
  }, [profile, authLoading, navigate]);

  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition((position) => {
        setLocation(`Lat: ${position.coords.latitude.toFixed(2)}, Lng: ${position.coords.longitude.toFixed(2)}`);
      }, () => {
        setLocation('Location Access Denied');
      });
    }
  }, []);

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Top Header */}
      <header className="px-6 pt-8 pb-4 flex items-center justify-between bg-white sticky top-0 z-30">
        <div className="flex flex-col">
          <div className="flex items-center gap-1 text-gray-500 text-sm">
            <MapPin className="w-4 h-4 text-primary" />
            <span>{location}</span>
          </div>
          <h1 className="text-xl font-bold mt-1">Hello, {profile?.full_name?.split(' ')[0] || 'there'}!</h1>
        </div>
        <button className="relative w-12 h-12 bg-white rounded-2xl border border-gray-100 flex items-center justify-center shadow-sm">
          <Bell className="w-6 h-6 text-dark" />
          <span className="absolute top-3 right-3 w-2.5 h-2.5 bg-red-500 border-2 border-white rounded-full"></span>
        </button>
      </header>

      {/* Search Bar */}
      <div className="px-6 mt-4">
        <div 
          onClick={() => navigate('/discover')}
          className="relative group cursor-pointer"
        >
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-primary transition-colors" />
          <input
            type="text"
            readOnly
            placeholder="Search salon, gym, services..."
            className="w-full pl-12 pr-4 py-4 bg-white rounded-2xl shadow-sm border border-transparent hover:border-gray-100 focus:outline-none transition-all font-sans cursor-pointer"
          />
        </div>
      </div>

      {/* Categories Horizontal Scroll */}
      <div className="mt-8">
        <div className="flex items-center justify-between px-6 mb-4">
          <h2 className="text-lg font-bold">Categories</h2>
          <button className="text-primary text-sm font-semibold">See All</button>
        </div>
        <div className="flex gap-4 overflow-x-auto px-6 pb-2 no-scrollbar">
          {CATEGORIES.map((cat) => (
            <CategoryPill 
              key={cat.id}
              label={cat.label}
              icon={cat.icon}
              color={cat.color}
              bg={cat.bg}
            />
          ))}
        </div>
      </div>

      {/* Stories / Activity */}
      <div className="mt-8 px-6">
        <div className="flex gap-4 overflow-x-auto pb-2 no-scrollbar">
          <div className="flex flex-col items-center gap-2">
            <div className="w-[72px] h-[72px] rounded-full border-2 border-dashed border-gray-300 flex items-center justify-center bg-white">
              <span className="text-2xl text-gray-400">+</span>
            </div>
            <span className="text-xs text-gray-500 font-medium">Your Story</span>
          </div>
          {[1,2,3,4,5].map((i) => (
            <StoryRing key={i} />
          ))}
        </div>
      </div>

      {/* Trending Banner */}
      <div className="mt-8 px-6">
         <BannerAd />
      </div>

      {/* Recommended Section */}
      <div className="mt-10 px-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold">Recommended for You</h2>
          <button className="text-primary text-sm font-semibold">View map</button>
        </div>
        <div className="space-y-6">
          <BusinessCard />
          <BusinessCard />
          <BusinessCard />
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
