import { useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import { Button } from '../ui/Button';
import { useAdEvents } from '../../hooks/useAdEvents';

interface BannerAdProps {
  campaignId?: string;
}

export default function BannerAd({ campaignId }: BannerAdProps) {
  const { trackView, trackClick } = useAdEvents(campaignId);

  useEffect(() => {
    if (campaignId) {
      trackView();
    }
  }, [campaignId]);

  return (
    <div 
      onClick={trackClick}
      className="relative w-full h-[180px] rounded-[32px] overflow-hidden bg-gradient-to-br from-[#3B6BF5] to-[#00C896] p-8 flex flex-col justify-between group cursor-pointer shadow-lg shadow-blue-500/20"
    >
      <div className="absolute top-4 right-4 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full border border-white/30">
        <span className="text-[10px] font-bold text-white tracking-widest">TRENDING</span>
      </div>
      
      <div className="max-w-[180px]">
        <h3 className="text-xl font-bold text-white leading-tight">Summer Glow Facial Special</h3>
        <p className="text-white/80 text-xs mt-2 font-medium">Book now and get 30% off your first visit.</p>
      </div>

      <div className="flex items-center">
        <Button variant="dark" size="sm" className="rounded-xl flex items-center gap-2 bg-[#1A1A2E] border-none text-white px-4 py-2">
          Book Now
          <ArrowRight className="w-4 h-4" />
        </Button>
      </div>

      {/* Decorative blobs */}
      <div className="absolute -bottom-8 -right-8 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
      <div className="absolute top-0 -right-4 w-20 h-20 bg-white/5 rounded-full blur-xl"></div>
    </div>
  );
}
