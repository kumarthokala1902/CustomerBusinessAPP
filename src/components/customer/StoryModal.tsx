import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ChevronRight, ChevronLeft } from 'lucide-react';
import { useAdEvents } from '../../hooks/useAdEvents';

interface StoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  campaignId?: string;
  image: string;
  businessName: string;
}

export default function StoryModal({ isOpen, onClose, campaignId, image, businessName }: StoryModalProps) {
  const [progress, setProgress] = useState(0);
  const { trackView, trackClick } = useAdEvents(campaignId);

  useEffect(() => {
    if (isOpen) {
      setProgress(0);
      trackView();
      const interval = setInterval(() => {
        setProgress(p => {
          if (p >= 100) {
            onClose();
            return 100;
          }
          return p + 1;
        });
      }, 50); // 5 seconds total (100 * 50ms)
      return () => clearInterval(interval);
    }
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className="fixed inset-0 z-[100] bg-black flex items-center justify-center sm:p-4"
        >
          <div className="relative w-full h-full max-w-md bg-dark overflow-hidden sm:rounded-[40px] shadow-2xl">
            {/* Progress Bar */}
            <div className="absolute top-6 left-6 right-6 h-1 bg-white/20 rounded-full z-20 flex overflow-hidden">
               <div 
                 className="h-full bg-white transition-all duration-75 ease-linear" 
                 style={{ width: `${progress}%` }}
               />
            </div>

            {/* Header */}
            <div className="absolute top-10 left-6 right-6 flex items-center justify-between z-20">
               <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full border-2 border-white overflow-hidden">
                     <img src={image} className="w-full h-full object-cover" alt="Profile" />
                  </div>
                  <span className="text-white font-bold">{businessName}</span>
                  <span className="text-white/40 text-xs font-medium">2h</span>
               </div>
               <button onClick={onClose} className="p-2 text-white/60 hover:text-white transition-colors">
                  <X className="w-6 h-6" />
               </button>
            </div>

            <img src={image} className="w-full h-full object-cover" alt="Story" />

            {/* Footer CTA */}
            <div className="absolute bottom-12 left-6 right-6 z-20">
                <button 
                  onClick={trackClick}
                  className="w-full h-14 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 text-white font-bold flex items-center justify-center gap-2 hover:bg-white/20 transition-all active:scale-95"
                >
                  Visit Profile
                  <ChevronRight className="w-5 h-5" />
                </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
