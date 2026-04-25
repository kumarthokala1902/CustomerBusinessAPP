import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useBusiness } from '../../hooks/useBusinesses';
import { Button } from '../../components/ui/Button';
import { ChevronLeft, Share2, Heart, Star, Clock, MapPin, CheckCircle2 } from 'lucide-react';
import { cn } from '../../lib/utils';

export default function BusinessProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: business, isLoading } = useBusiness(id!);
  const [selectedService, setSelectedService] = useState<string | null>(null);

  if (isLoading) return <div>Loading...</div>;
  if (!business) return <div>Business not found</div>;

  return (
    <div className="min-h-screen bg-background pb-32">
      {/* Hero Section */}
      <div className="relative h-[300px] lg:h-[400px]">
        <img 
          src={business.cover_url || "https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&q=80&w=1200"} 
          className="w-full h-full object-cover" 
          alt={business.name} 
        />
        <div className="absolute inset-0 bg-black/30"></div>
        
        <div className="absolute top-8 left-6 right-6 flex items-center justify-between">
          <button onClick={() => navigate(-1)} className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center text-white">
            <ChevronLeft className="w-6 h-6" />
          </button>
          <div className="flex gap-2">
            <button className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center text-white">
              <Share2 className="w-5 h-5" />
            </button>
            <button className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center text-white">
              <Heart className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="absolute -bottom-16 left-6 right-6 bg-white p-6 rounded-[32px] shadow-lg border border-gray-50">
          <div className="flex items-start justify-between mb-2">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="bg-primary/10 text-primary text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">{business.category}</span>
                <div className="flex items-center gap-1 text-amber-500 text-xs font-bold">
                  <Star className="w-3.5 h-3.5 fill-amber-500" />
                  <span>4.8 (124 reviews)</span>
                </div>
              </div>
              <h1 className="text-2xl font-extrabold text-dark">{business.name}</h1>
            </div>
            <div className="w-16 h-16 rounded-2xl border-4 border-white shadow-sm overflow-hidden">
               <img src={business.logo_url} className="w-full h-full object-cover shadow-inner" alt="Logo" />
            </div>
          </div>
          <div className="flex items-center gap-4 text-gray-500 text-sm">
            <div className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-primary" />
              <span className="font-medium">2.4 km away</span>
            </div>
            <div className="w-1 h-1 bg-gray-300 rounded-full"></div>
            <div className="flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-secondary" />
              <span className="font-medium text-secondary">Open until 8:00 PM</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-24 px-6 space-y-10">
        {/* Services List */}
        <section>
          <h2 className="text-xl font-bold mb-6">Select a Service</h2>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div 
                key={i}
                onClick={() => setSelectedService(i.toString())}
                className={cn(
                  "p-5 rounded-3xl border-2 transition-all cursor-pointer flex items-center justify-between group",
                  selectedService === i.toString() ? "border-primary bg-primary/5 shadow-md" : "border-gray-50 bg-white hover:border-gray-100"
                )}
              >
                <div className="flex gap-4">
                  <div className="w-14 h-14 bg-gray-100 rounded-2xl overflow-hidden flex-shrink-0">
                    <img src={`https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&q=80&w=150`} alt="service" className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <h4 className="font-bold text-dark group-hover:text-primary transition-colors">Haircut & Styling</h4>
                    <p className="text-xs text-gray-400 mt-0.5">45 mins • Includes wash & dry</p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-primary font-extrabold">$45</span>
                      <span className="text-gray-300 line-through text-[10px] font-bold">$60</span>
                    </div>
                  </div>
                </div>
                {selectedService === i.toString() ? (
                  <CheckCircle2 className="w-6 h-6 text-primary" />
                ) : (
                  <div className="w-6 h-6 rounded-full border-2 border-gray-100"></div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* About Info */}
        <section>
          <h2 className="text-xl font-bold mb-4">About</h2>
          <p className="text-gray-500 leading-relaxed text-sm">
            {business.description}
          </p>
        </section>
      </div>

      {/* Booking Bar */}
      <div className="fixed bottom-0 left-0 right-0 p-6 bg-white border-t border-gray-100 z-50 flex items-center justify-between gap-6 pb-9 shadow-2xl">
        <div className="flex flex-col">
          <span className="text-gray-400 text-xs font-bold uppercase tracking-wider">Total Price</span>
          <span className="text-xl font-extrabold text-dark">$45.00</span>
        </div>
        <Button 
          disabled={!selectedService}
          onClick={() => navigate(`/book/${id}/${selectedService}`)}
          className="flex-1 rounded-2xl h-14 bg-dark text-white hover:bg-black font-bold text-lg"
        >
          Book Now
        </Button>
      </div>
    </div>
  );
}
