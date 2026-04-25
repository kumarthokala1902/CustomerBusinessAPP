import { Star, MapPin, Clock, Heart } from 'lucide-react';
import { cn } from '../../lib/utils';

export default function BusinessCard() {
  return (
    <div className="bg-white rounded-[32px] overflow-hidden shadow-sm border border-gray-50 flex flex-col group cursor-pointer active:scale-[0.98] transition-transform">
      <div className="h-[180px] relative">
        <img 
          src="https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&q=80&w=600" 
          alt="Business" 
          className="w-full h-full object-cover"
        />
        <button className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm p-3 rounded-2xl shadow-sm hover:bg-white transition-colors">
          <Heart className="w-5 h-5 text-gray-300 group-hover:text-red-500 transition-colors" />
        </button>
      </div>
      
      <div className="p-6">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-lg font-bold text-dark group-hover:text-primary transition-colors">Elite Fitness Studio</h3>
          <div className="flex items-center gap-1 bg-amber-50 px-2 py-1 rounded-lg">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span className="text-xs font-bold text-amber-700">4.8</span>
          </div>
        </div>
        
        <div className="flex items-center gap-3 text-gray-500 text-sm mb-4">
          <div className="flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-primary" />
            <span>2.4 km away</span>
          </div>
          <div className="w-1 h-1 bg-gray-300 rounded-full"></div>
          <div className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-secondary" />
            <span>Open: 9 AM</span>
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          <span className="bg-[#F8F9FF] border border-gray-100 px-3 py-1.5 rounded-xl text-xs font-semibold text-gray-600 whitespace-nowrap">Personal Training</span>
          <span className="bg-[#F8F9FF] border border-gray-100 px-3 py-1.5 rounded-xl text-xs font-semibold text-gray-600 whitespace-nowrap">Yoga</span>
          <span className="bg-[#F8F9FF] border border-gray-100 px-3 py-1.5 rounded-xl text-xs font-semibold text-gray-600 whitespace-nowrap">Pilates</span>
        </div>
      </div>
    </div>
  );
}
