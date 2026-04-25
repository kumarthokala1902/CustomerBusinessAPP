import { cn } from '../../lib/utils';
import React from 'react';

interface CategoryPillProps extends React.HTMLAttributes<HTMLButtonElement> {
  label: string;
  icon: React.ComponentType<any>;
  color: string;
  bg: string;
}

const CategoryPill: React.FC<CategoryPillProps> = ({ label, icon: Icon, color, bg, ...props }) => {
  return (
    <button {...props} className="flex flex-col items-center gap-2 group min-w-[72px]">
      <div className={cn(
        "w-[64px] h-[64px] rounded-full flex items-center justify-center transition-all shadow-sm bg-white border border-gray-50 group-active:scale-95",
        bg
      )}>
        <Icon className={cn("w-7 h-7", color)} />
      </div>
      <span className="text-xs font-semibold text-gray-700">{label}</span>
    </button>
  );
};

export default CategoryPill;
