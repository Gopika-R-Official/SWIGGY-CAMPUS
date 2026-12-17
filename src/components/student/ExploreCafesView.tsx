import React, { useMemo, useState } from 'react';
import { Star, Clock, MapPin, Search, Heart } from 'lucide-react';
import { AppState, Cafe } from '../../types';
import { FoodImage } from '../common/FoodImage';

interface ExploreCafesViewProps {
  state: AppState;
  onOpenCafe: (cafeId: string) => void;
  onToggleSaveCafe: (cafeId: string) => void;
}

type CafeFilterKey =
  | 'all'
  | 'budget'
  | 'veg'
  | 'fastest'
  | 'best-rated'
  | 'pickup'
  | 'active-offers';

export const ExploreCafesView: React.FC<ExploreCafesViewProps> = ({
  state,
  onOpenCafe,
  onToggleSaveCafe,
}) => {
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState<CafeFilterKey>('all');
  const [cuisineFilter, setCuisineFilter] = useState<string>('All');

  const cuisines = useMemo(() => {
    const set = new Set<string>(['All']);
    state.cafes.forEach((c) => {
      c.cuisine.split(',').forEach((part) => set.add(part.trim()));
    });
    return Array.from(set);
  }, [state.cafes]);

  const filteredCafes = useMemo(() => {
    const activeOfferCafeIds = new Set(
      state.collectiveOffers.filter((o) => o.active && !o.completed).map((o) => o.cafeId)
    );
    const vegCafeIds = new Set(
      state.menuItems.filter((m) => m.isVeg && m.available).map((m) => m.cafeId)
    );
    const budgetCafeIds = new Set(
      state.menuItems.filter((m) => m.price <= 60 && m.available).map((m) => m.cafeId)
    );

    let list = state.cafes.filter((cafe) => {
      const q = search.trim().toLowerCase();
      if (
        q &&
        !cafe.name.toLowerCase().includes(q) &&
        !cafe.cuisine.toLowerCase().includes(q) &&
        !cafe.campusLocation.toLowerCase().includes(q)
      ) {
        return false;
      }

      if (cuisineFilter !== 'All' && !cafe.cuisine.toLowerCase().includes(cuisineFilter.toLowerCase())) {
        return false;
      }

      if (activeFilter === 'budget' && !budgetCafeIds.has(cafe.id)) return false;
      if (activeFilter === 'veg' && !vegCafeIds.has(cafe.id)) return false;
      if (activeFilter === 'pickup' && !cafe.supportsPickup) return false;
      if (activeFilter === 'active-offers' && !activeOfferCafeIds.has(cafe.id)) return false;

      return true;
    });

    if (activeFilter === 'fastest') {
      list = [...list].sort((a, b) => a.minFulfilmentMinutes - b.minFulfilmentMinutes);
    } else if (activeFilter === 'best-rated') {
      list = [...list].sort((a, b) => b.rating - a.rating);
    }

    return list;
  }, [state.cafes, state.collectiveOffers, state.menuItems, search, cuisineFilter, activeFilter]);

  return (
    <div className="space-y-8 pb-12">
      <div className="pt-2 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#FC8019]">
            Explore Cafes · Ordering & Dining Out
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1C1917] tracking-tight mt-0.5">
            Campus cafes around {state.profile.campusShortName}
          </h1>
          <p className="text-sm text-[#57534E] mt-1">
            Compare pickup speed, campus delivery support, dine-in seating, and active collective offers.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-[#78716C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search cafes or cuisines..."
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-[#E8E5DF] rounded-xl text-[#1C1917] focus:outline-none focus:border-[#FC8019]"
          />
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { key: 'all', label: 'All Cafes' },
              { key: 'budget', label: 'Budget Friendly' },
              { key: 'veg', label: 'Vegetarian Options' },
              { key: 'fastest', label: 'Fastest' },
              { key: 'best-rated', label: 'Best Rated' },
              { key: 'pickup', label: 'Pickup Available' },
              { key: 'active-offers', label: 'Active Offers' },
            ] as Array<{ key: CafeFilterKey; label: string }>
          ).map((f) => (
            <button
              key={f.key}
              onClick={() => setActiveFilter(f.key)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-xl border whitespace-nowrap transition-colors ${
                activeFilter === f.key
                  ? 'bg-[#1C1917] text-white border-[#1C1917]'
                  : 'bg-white text-[#57534E] border-[#E8E5DF] hover:text-[#1C1917]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <select
          value={cuisineFilter}
          onChange={(e) => setCuisineFilter(e.target.value)}
          aria-label="Filter by cuisine"
          className="px-3.5 py-2 text-xs font-semibold bg-white border border-[#E8E5DF] rounded-xl text-[#1C1917]"
        >
          {cuisines.map((c) => (
            <option key={c} value={c}>
              Cuisine: {c}
            </option>
          ))}
        </select>
      </div>

      {/* Cafe Grid */}
      {filteredCafes.length === 0 ? (
        <div className="bg-white border border-[#E8E5DF] rounded-2xl p-10 text-center">
          <p className="text-base font-semibold text-[#1C1917]">No cafes match these filters.</p>
          <button
            onClick={() => {
              setActiveFilter('all');
              setCuisineFilter('All');
              setSearch('');
            }}
            className="mt-4 px-4 py-2 text-xs font-semibold bg-[#FC8019] text-white rounded-lg"
          >
            Reset all filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCafes.map((cafe: Cafe) => {
            const activeOffer = state.collectiveOffers.find(
              (o) => o.cafeId === cafe.id && o.active && !o.completed
            );
            const isSaved = state.profile.savedCafeIds.includes(cafe.id);

            return (
              <article
                key={cafe.id}
                className="bg-white border border-[#E8E5DF] rounded-2xl overflow-hidden flex flex-col justify-between hover:border-[#FC8019]/60 transition-colors"
              >
                <div>
                  <div className="relative aspect-[16/10] bg-[#FAF9F6]">
                    <FoodImage
                      src={cafe.bannerImage}
                      alt={cafe.name}
                      className="w-full h-full"
                    />
                    <button
                      type="button"
                      onClick={() => onToggleSaveCafe(cafe.id)}
                      className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/95 flex items-center justify-center text-[#1C1917] hover:text-[#FC8019] transition-colors"
                      aria-label={isSaved ? `Remove ${cafe.name} from saved` : `Save ${cafe.name}`}
                    >
                      <Heart
                        className={`w-4 h-4 ${isSaved ? 'fill-[#FC8019] text-[#FC8019]' : ''}`}
                      />
                    </button>
                  </div>

                  <div className="p-5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-lg font-bold text-[#1C1917] truncate">
                        {cafe.name}
                      </h2>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1C1917] shrink-0">
                        <Star className="w-3.5 h-3.5 fill-[#FC8019] text-[#FC8019]" />
                        {cafe.rating.toFixed(1)}
                      </span>
                    </div>

                    <p className="text-xs text-[#57534E]">{cafe.cuisine}</p>
                    <p className="text-xs text-[#78716C] line-clamp-2 leading-relaxed">
                      {cafe.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E] pt-1">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-[#78716C]" />
                        {cafe.prepEstimate} prep · ~{cafe.estimatedWalkMinutes}m walk
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{cafe.priceRange}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#78716C]" />
                        {cafe.campusLocation}
                      </span>
                    </div>

                    {/* Clear distinction of fulfilment options */}
                    <p className="text-xs font-medium text-[#1C1917]">
                      Supports:{' '}
                      {[
                        cafe.supportsPickup ? 'Counter Pickup' : null,
                        cafe.supportsDelivery ? 'Campus Delivery' : null,
                        cafe.supportsDineIn ? 'Dine-in Seating' : null,
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>

                    {activeOffer && (
                      <div className="p-3 rounded-xl bg-[#FFF4EB] border border-[#FC8019]/25 text-xs">
                        <p className="font-semibold text-[#1C1917]">
                          Simulated Collective: Unlock ₹{activeOffer.rewardAmount} credit ({activeOffer.currentOrders}/{activeOffer.thresholdOrders} eligible orders)
                        </p>
                        <p className="text-[#57534E] mt-0.5">
                          Eligible: {activeOffer.itemOrCategory}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="px-5 pb-5 pt-2">
                  <button
                    onClick={() => onOpenCafe(cafe.id)}
                    className="w-full py-2.5 px-4 text-xs font-bold bg-[#1C1917] text-white rounded-xl hover:bg-[#FC8019] transition-colors"
                  >
                    View Menu & Order
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
