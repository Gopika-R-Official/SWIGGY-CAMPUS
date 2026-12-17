import React from 'react';
import { AppState } from '../../types';

interface CampusDemandSectionProps {
  state: AppState;
  cafeId: string;
}

export const CampusDemandSection: React.FC<CampusDemandSectionProps> = ({
  state,
  cafeId,
}) => {
  const cafe = state.cafes.find((c) => c.id === cafeId);
  const liveOrderCount = state.orders.filter((o) => o.cafeId === cafeId).length;
  const totalCampusOrders = state.orders.length;

  // Aggregated sample + live demand windows (no personal student data)
  const peakWindows = [
    { window: '8:30 – 9:30 AM (Pre-class)', orders: 18, pct: 42 },
    { window: '10:00 – 10:20 AM (Morning Break)', orders: 44 + liveOrderCount, pct: 88 },
    { window: '12:00 – 12:50 PM (Lunch Break)', orders: 56 + totalCampusOrders, pct: 100 },
    { window: '3:30 – 4:15 PM (Post-Lab)', orders: 31, pct: 62 },
  ];

  const categoryDemand = [
    { category: 'Snacks & Sandwiches', share: 41, orders: 62 },
    { category: 'Rolls & Full Meals', share: 36, orders: 54 },
    { category: 'Beverages & Juices', share: 23, orders: 35 },
  ];

  const popularItems = [
    { name: 'Veg Roll', orders: 38, avgPrep: '8 mins' },
    { name: 'Samosa (2 pcs)', orders: 34, avgPrep: '4 mins' },
    { name: 'Veg Sandwich', orders: 29, avgPrep: '6 mins' },
    { name: 'Mini Meals', orders: 26, avgPrep: '8 mins' },
    { name: 'Fresh Juice / Lemon Juice', orders: 24, avgPrep: '4 mins' },
  ];

  const activeCollective = state.collectiveOffers.filter((o) => o.active);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-bold text-[#1C1917]">
            Simulated Campus Demand Insights — PERI Campus
          </h2>
          <p className="text-xs text-[#57534E]">
            Simulated demo analytics + session demo orders · Aggregated campus demand only (no production Swiggy telemetry)
          </p>
        </div>
        <span className="text-xs font-semibold text-[#78716C] self-start sm:self-auto">
          SIMULATED DEMO DATA
        </span>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Peak Ordering Periods */}
        <div className="lg:col-span-7 bg-white border border-[#E8E5DF] rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-[#1C1917]">
              Demand by Break Window (Simulated Baseline + Demo Orders)
            </h3>
            <span className="text-xs text-[#78716C] tabular-nums">
              {totalCampusOrders} demo session orders logged
            </span>
          </div>

          <div className="space-y-3.5">
            {peakWindows.map((row) => (
              <div key={row.window} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#1C1917]">{row.window}</span>
                  <span className="font-bold text-[#1C1917] tabular-nums">
                    {row.orders} orders
                  </span>
                </div>
                <div className="h-3 rounded-full bg-[#FAF9F6] border border-[#E8E5DF] overflow-hidden">
                  <div
                    className="h-full bg-[#FC8019] rounded-full transition-all duration-300"
                    style={{ width: `${row.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Popular Categories */}
        <div className="lg:col-span-5 bg-white border border-[#E8E5DF] rounded-2xl p-6 space-y-4">
          <h3 className="text-base font-bold text-[#1C1917]">Popular Food Categories</h3>
          <div className="space-y-4">
            {categoryDemand.map((cat) => (
              <div
                key={cat.category}
                className="p-3.5 rounded-xl bg-[#FAF9F6] border border-[#E8E5DF] flex items-center justify-between"
              >
                <div>
                  <p className="text-sm font-semibold text-[#1C1917]">{cat.category}</p>
                  <p className="text-xs text-[#78716C] tabular-nums">
                    {cat.orders} sample campus orders
                  </p>
                </div>
                <span className="text-lg font-bold text-[#FC8019] tabular-nums">
                  {cat.share}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Popular Items + Collective Lift + Planning Value */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white border border-[#E8E5DF] rounded-2xl p-6 space-y-4">
          <h3 className="text-base font-bold text-[#1C1917]">Top Items Across Campus</h3>
          <div className="divide-y divide-[#F2EFE9]">
            {popularItems.map((item, idx) => (
              <div key={item.name} className="py-2.5 flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-[#78716C] tabular-nums">0{idx + 1}</span>
                  <span className="font-semibold text-[#1C1917]">{item.name}</span>
                </div>
                <div className="flex items-center gap-4 tabular-nums">
                  <span className="text-[#78716C]">Avg {item.avgPrep}</span>
                  <span className="font-bold text-[#1C1917]">{item.orders} orders</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 bg-white border border-[#E8E5DF] rounded-2xl p-6 space-y-4">
          <h3 className="text-base font-bold text-[#1C1917]">
            Collective Deal Performance ({activeCollective.length} Active)
          </h3>
          <div className="space-y-2.5">
            {state.collectiveOffers.map((offer) => (
              <div
                key={offer.id}
                className="p-3 rounded-xl bg-[#FAF9F6] border border-[#E8E5DF] flex items-center justify-between gap-2 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-[#1C1917] truncate">{offer.title}</p>
                  <p className="text-[#57534E]">
                    Funding: {offer.fundingModel} · Max budget ₹{offer.maxDiscountBudget}
                  </p>
                </div>
                <span className="font-bold text-[#FC8019] tabular-nums shrink-0">
                  {offer.currentOrders}/{offer.thresholdOrders}
                </span>
              </div>
            ))}
          </div>

          <div className="p-4 rounded-xl bg-[#FFF4EB] border border-[#FC8019]/25 text-xs text-[#1C1917] space-y-1">
            <p className="font-bold">How aggregated demand helps {cafe?.name || 'your cafe'}:</p>
            <p className="text-[#57534E] leading-relaxed">
              Knowing break peaks (10:00 AM & 12:00 PM) helps kitchen staff batch-prep rolls and sandwiches ahead of the bell, cut counter congestion, create targeted student offers, and grow incremental orders without exposing any personal student data.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
