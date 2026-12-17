import React, { useState } from 'react';
import { X, Star, Clock, MapPin, Plus, Minus, Users } from 'lucide-react';
import { Cafe, CartItem, CollectiveOffer, MenuItem } from '../../types';
import { FoodImage } from './FoodImage';
import { VegIndicator } from './VegIndicator';

interface CafeMenuModalProps {
  cafe: Cafe;
  menuItems: MenuItem[];
  collectiveOffers: CollectiveOffer[];
  cart: CartItem[];
  onClose: () => void;
  onAddToCart: (item: MenuItem, collectiveOfferId?: string) => void;
  onUpdateQty: (menuItemId: string, delta: number) => void;
  onOpenCart: () => void;
}

export const CafeMenuModal: React.FC<CafeMenuModalProps> = ({
  cafe,
  menuItems,
  collectiveOffers,
  cart,
  onClose,
  onAddToCart,
  onUpdateQty,
  onOpenCart,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [vegOnly, setVegOnly] = useState(false);

  const activeOffer = collectiveOffers.find((o) => o.cafeId === cafe.id && o.active && !o.completed);

  const filteredItems = menuItems.filter((item) => {
    if (item.cafeId !== cafe.id) return false;
    if (vegOnly && !item.isVeg) return false;
    if (categoryFilter !== 'All' && item.category !== categoryFilter) return false;
    return true;
  });

  const cartForCafeCount = cart
    .filter((c) => c.cafeId === cafe.id)
    .reduce((acc, c) => acc + c.quantity, 0);
  const cartForCafeSubtotal = cart
    .filter((c) => c.cafeId === cafe.id)
    .reduce((acc, c) => acc + c.price * c.quantity, 0);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`${cafe.name} menu`}
    >
      <div className="bg-white border border-[#E8E5DF] rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden shadow-xl">
        {/* Top Banner */}
        <div className="relative h-48 shrink-0 bg-[#1C1917]">
          <FoodImage src={cafe.bannerImage} alt={cafe.name} className="w-full h-full" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/95 text-[#1C1917] flex items-center justify-center hover:bg-white transition-colors"
            aria-label="Close cafe menu"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="absolute bottom-4 left-6 right-6 text-white">
            <h2 className="text-2xl font-bold tracking-tight">{cafe.name}</h2>
            <p className="text-sm text-white/85 mt-0.5">{cafe.cuisine}</p>
            <div className="flex flex-wrap items-center gap-3 text-xs text-white/90 mt-2">
              <span className="inline-flex items-center gap-1 font-medium">
                <Star className="w-3.5 h-3.5 fill-[#FC8019] text-[#FC8019]" />
                {cafe.rating.toFixed(1)} (Demo)
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {cafe.prepEstimate} prep · ~{cafe.estimatedWalkMinutes} min walk
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                {cafe.campusLocation}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {[
                  cafe.supportsPickup ? 'Pickup' : null,
                  cafe.supportsDelivery ? 'Campus Delivery' : null,
                  cafe.supportsDineIn ? 'Dine-in' : null,
                ]
                  .filter(Boolean)
                  .join(' / ')}
              </span>
            </div>
          </div>
        </div>

        {/* Collective Deal Callout */}
        {activeOffer && (
          <div className="px-6 py-3.5 bg-[#FFF4EB] border-b border-[#FC8019]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <Users className="w-5 h-5 text-[#FC8019] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-[#1C1917]">
                  {activeOffer.title} — Unlock ₹{activeOffer.rewardAmount} simulated reward at {activeOffer.thresholdOrders} eligible orders
                </p>
                <p className="text-xs text-[#57534E]">
                  Eligible: <strong className="text-[#1C1917]">{activeOffer.itemOrCategory}</strong>
                  {activeOffer.minOrderValue ? ` (min ₹${activeOffer.minOrderValue})` : ''} · Progress:{' '}
                  <span className="font-semibold tabular-nums text-[#1C1917]">
                    {activeOffer.currentOrders}/{activeOffer.thresholdOrders}
                  </span>{' '}
                  · All eligible participants receive the reward without delaying your order
                </p>
              </div>
            </div>
            <div className="w-full sm:w-40">
              <div className="h-2 rounded-full bg-white overflow-hidden border border-[#FC8019]/20">
                <div
                  className="h-full bg-[#FC8019] transition-all duration-300"
                  style={{
                    width: `${Math.min(100, Math.round((activeOffer.currentOrders / activeOffer.thresholdOrders) * 100))}%`,
                  }}
                />
              </div>
            </div>
          </div>
        )}

        {/* Filter Bar */}
        <div className="px-6 py-3 border-b border-[#E8E5DF] bg-[#FAF9F6] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-1 p-1 bg-white border border-[#E8E5DF] rounded-lg overflow-x-auto">
            {['All', 'Snacks', 'Full meals', 'Beverages'].map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
                  categoryFilter === cat
                    ? 'bg-[#1C1917] text-white'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <button
            onClick={() => setVegOnly((v) => !v)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg border whitespace-nowrap shrink-0 transition-colors ${
              vegOnly
                ? 'bg-[#F0FDF4] border-[#15803D] text-[#15803D]'
                : 'bg-white border-[#E8E5DF] text-[#57534E] hover:text-[#1C1917]'
            }`}
          >
            Veg Only {vegOnly ? 'On' : 'Off'}
          </button>
        </div>

        {/* Menu List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {filteredItems.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm font-medium text-[#1C1917]">No menu items match this filter.</p>
              <button
                onClick={() => {
                  setCategoryFilter('All');
                  setVegOnly(false);
                }}
                className="mt-3 px-4 py-2 text-xs font-medium bg-[#1C1917] text-white rounded-lg"
              >
                Reset menu filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredItems.map((item) => {
                const inCart = cart.find((c) => c.menuItemId === item.id);
                return (
                  <div
                    key={item.id}
                    className={`flex gap-4 p-4 rounded-xl border ${
                      item.available
                        ? 'bg-white border-[#E8E5DF]'
                        : 'bg-[#FAF9F6] border-[#E8E5DF] opacity-70'
                    }`}
                  >
                    <FoodImage
                      src={item.image}
                      alt={item.name}
                      className="w-24 h-24 rounded-lg shrink-0"
                    />
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <VegIndicator isVeg={item.isVeg} />
                          <h3 className="text-sm font-semibold text-[#1C1917] truncate">
                            {item.name}
                          </h3>
                        </div>
                        <p className="text-xs text-[#57534E] mt-1 line-clamp-2">
                          {item.description}
                        </p>
                        <div className="flex items-center gap-2 text-xs text-[#78716C] mt-1.5">
                          <span>{item.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{item.prepMinutes} mins prep</span>
                          {!item.available && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-[#B91C1C] font-medium">Unavailable</span>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between mt-3">
                        <span className="text-sm font-bold text-[#1C1917] tabular-nums">
                          ₹{item.price}
                        </span>

                        {!item.available ? (
                          <span className="text-xs text-[#78716C]">Out of stock</span>
                        ) : inCart ? (
                          <div className="inline-flex items-center border border-[#FC8019] rounded-lg overflow-hidden">
                            <button
                              onClick={() => onUpdateQty(item.id, -1)}
                              className="px-2.5 py-1.5 text-[#FC8019] hover:bg-[#FFF4EB] transition-colors"
                              aria-label={`Decrease quantity of ${item.name}`}
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="px-2.5 text-xs font-semibold tabular-nums text-[#1C1917]">
                              {inCart.quantity}
                            </span>
                            <button
                              onClick={() => onUpdateQty(item.id, 1)}
                              className="px-2.5 py-1.5 text-[#FC8019] hover:bg-[#FFF4EB] transition-colors"
                              aria-label={`Increase quantity of ${item.name}`}
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => onAddToCart(item, activeOffer?.id)}
                            className="px-3.5 py-1.5 text-xs font-semibold bg-[#FC8019] text-white rounded-lg hover:bg-[#E86F0C] transition-colors whitespace-nowrap shrink-0"
                          >
                            Add
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer Cart Bar */}
        {cartForCafeCount > 0 && (
          <div className="px-6 py-4 bg-[#1C1917] text-white flex items-center justify-between gap-4 shrink-0">
            <div>
              <p className="text-sm font-semibold tabular-nums">
                {cartForCafeCount} {cartForCafeCount === 1 ? 'item' : 'items'} in cart · ₹{cartForCafeSubtotal}
              </p>
              <p className="text-xs text-white/75">
                Ready for individual break checkout
              </p>
            </div>
            <button
              onClick={() => {
                onClose();
                onOpenCart();
              }}
              className="px-5 py-2.5 text-sm font-semibold bg-[#FC8019] text-white rounded-lg hover:bg-[#E86F0C] transition-colors whitespace-nowrap shrink-0"
            >
              View Cart & Checkout
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
