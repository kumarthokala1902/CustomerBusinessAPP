import React, { useState } from 'react';
import { cn } from '../../lib/utils';
import StoryModal from './StoryModal';

export default function StoryRing() {
  const [isOpen, setIsOpen] = useState(false);
  const mockupImage = "https://images.unsplash.com/photo-1595152772835-219674b2a8a6?auto=format&fit=crop&q=80&w=150";

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="flex flex-col items-center gap-2 transition-transform active:scale-95"
      >
        <div className="w-[72px] h-[72px] rounded-full p-[3px] bg-gradient-to-tr from-[#3B6BF5] to-[#00C896]">
          <div className="w-full h-full rounded-full border-2 border-white overflow-hidden bg-gray-100">
            <img 
              src={mockupImage}
              alt="Business" 
              className="w-full h-full object-cover"
            />
          </div>
        </div>
        <span className="text-xs text-gray-700 font-medium truncate w-[72px] text-center">StylePro</span>
      </button>

      <StoryModal 
        isOpen={isOpen} 
        onClose={() => setIsOpen(false)}
        image={mockupImage}
        businessName="StylePro"
      />
    </>
  );
}
