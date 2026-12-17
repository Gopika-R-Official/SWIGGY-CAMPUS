import React from 'react';
import { Minus, Plus, Clock } from 'lucide-react';
import { Cafe, CartItem, MenuItem } from '../../types';
import { FoodImage } from './FoodImage';
import { VegIndicator } from './VegIndicator';

interface MenuItemCardProps {
  item: MenuItem;
  cafe?: Cafe;
  cartItem?: CartItem;
  collectiveBadgeText?: string;
  onAdd: (item: MenuItem) => void;
  onUpdateQty: (menuItemId: string, delta: number) => void;
  onOpenCafe?: (cafeId: string) => void;
}

export const MenuItemCard: React.FC<MenuItemCardProps> = ({
  item,
  cafe,
  cartItem,
  collectiveBadgeText,
  onAdd,
  onUpdateQty,
  onOpenCafe,
}) => {
  return (
    <article className="bg-white border border-[#E8E5DF] rounded-xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-sm">
      <div className="relative aspect-[4/3] bg-[#FAF9F6] overflow-hidden">
        <FoodImage src={item.image} alt={item.name} className="w-full h-full" />
        {!item.available && (
          <div className="absolute inset-0 bg-black/55 flex items-center justify-center">
            <span className="text-xs font-semibold text-white tracking-wide">
              Currently Unavailable
            </span>
          </div>
        )}
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-[#78716C] mb-1">
            <button
              type="button"
              onClick={() => cafe && onOpenCafe?.(cafe.id)}
              className="hover:text-[#FC8019] transition-colors truncate text-left font-medium"
            >
              {cafe?.name || 'Campus Cafe'}
            </button>
            <span className="inline-flex items-center gap-1 shrink-0 tabular-nums">
              <Clock className="w-3 h-3" />
              {item.prepMinutes} mins
            </span>
          </div>

          <div className="flex items-start gap-2">
            <div className="mt-0.5">
              <VegIndicator isVeg={item.isVeg} />
            </div>
            <h3 className="text-base font-semibold text-[#1C1917] leading-snug line-clamp-1">
              {item.name}
            </h3>
          </div>

          <p className="text-xs text-[#57534E] mt-1.5 line-clamp-2 leading-relaxed">
            {item.description}
          </p>

          {collectiveBadgeText && (
            <p className="text-xs font-medium text-[#15803D] mt-2">
              {collectiveBadgeText}
            </p>
          )}
        </div>

        <div className="pt-2 border-t border-[#F2EFE9] flex items-center justify-between gap-2">
          <div>
            <span className="text-base font-bold text-[#1C1917] tabular-nums">
              ₹{item.price}
            </span>
            <span className="text-xs text-[#78716C] ml-1.5">
              · {item.category}
            </span>
          </div>

          {!item.available ? (
            <span className="text-xs font-medium text-[#78716C]">Sold out</span>
          ) : cartItem ? (
            <div className="inline-flex items-center border border-[#FC8019] rounded-lg overflow-hidden bg-white">
              <button
                type="button"
                onClick={() => onUpdateQty(item.id, -1)}
                className="px-2.5 py-1.5 text-[#FC8019] hover:bg-[#FFF4EB] transition-colors"
                aria-label={`Remove one ${item.name}`}
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="px-2.5 text-xs font-bold tabular-nums text-[#1C1917]">
                {cartItem.quantity}
              </span>
              <button
                type="button"
                onClick={() => onUpdateQty(item.id, 1)}
                className="px-2.5 py-1.5 text-[#FC8019] hover:bg-[#FFF4EB] transition-colors"
                aria-label={`Add one ${item.name}`}
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onAdd(item)}
              className="px-4 py-2 text-xs font-semibold bg-[#FC8019] text-white rounded-lg hover:bg-[#E86F0C] transition-colors whitespace-nowrap shrink-0"
            >
              Add
            </button>
          )}
        </div>
      </div>
    </article>
  );
};
