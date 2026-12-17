import React from 'react';

interface VegIndicatorProps {
  isVeg: boolean;
}

export const VegIndicator: React.FC<VegIndicatorProps> = ({ isVeg }) => {
  return (
    <span
      className={`inline-flex items-center justify-center w-4 h-4 rounded-[3px] border shrink-0 ${
        isVeg ? 'border-[#15803D]' : 'border-[#B91C1C]'
      }`}
      title={isVeg ? 'Vegetarian' : 'Non-vegetarian'}
      aria-label={isVeg ? 'Vegetarian' : 'Non-vegetarian'}
    >
      <span
        className={`w-2 h-2 rounded-full ${isVeg ? 'bg-[#15803D]' : 'bg-[#B91C1C]'}`}
      />
    </span>
  );
};
