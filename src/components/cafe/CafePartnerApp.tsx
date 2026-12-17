import React, { useState } from 'react';
import {
  LayoutDashboard,
  ClipboardList,
  BarChart3,
  UtensilsCrossed,
  Tag,
  TrendingUp,
} from 'lucide-react';
import {
  AppState,
  CafeTab,
  CollectiveOffer,
  MenuItem,
  OrderStatus,
} from '../../types';
import { IncomingOrdersSection } from './IncomingOrdersSection';
import { CampusDemandSection } from './CampusDemandSection';
import { ManageMenuSection } from './ManageMenuSection';
import { ManageOffersSection } from './ManageOffersSection';

interface CafePartnerAppProps {
  state: AppState;
  nowMs: number;
  onSelectCafe: (cafeId: string) => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onAddMenuItem: (item: Omit<MenuItem, 'id'>) => void;
  onUpdateMenuItem: (item: MenuItem) => void;
  onDeleteMenuItem: (itemId: string) => void;
  onCreateOffer: (offer: Omit<CollectiveOffer, 'id'>) => void;
  onToggleOfferActive: (offerId: string) => void;
}

const CAFE_NAV: Array<{ key: CafeTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { key: 'overview', label: 'Overview', icon: LayoutDashboard },
  { key: 'incoming', label: 'Incoming Orders', icon: ClipboardList },
  { key: 'demand', label: 'Campus Demand', icon: BarChart3 },
  { key: 'menu', label: 'Manage Menu', icon: UtensilsCrossed },
  { key: 'offers', label: 'Manage Offers', icon: Tag },
  { key: 'performance', label: 'Performance', icon: TrendingUp },
];

export const CafePartnerApp: React.FC<CafePartnerAppProps> = ({
  state,
  nowMs,
  onSelectCafe,
  onUpdateOrderStatus,
  onAddMenuItem,
  onUpdateMenuItem,
  onDeleteMenuItem,
  onCreateOffer,
  onToggleOfferActive,
}) => {
  const [activeTab, setActiveTab] = useState<CafeTab>('overview');

  const selectedCafe =
    state.cafes.find((c) => c.id === state.selectedCafeIdForPartner) || state.cafes[0];

  const cafeOrders = state.orders.filter((o) => o.cafeId === selectedCafe.id);
  const pendingOrdersCount = cafeOrders.filter(
    (o) => o.status !== 'Completed' && o.status !== 'Rejected'
  ).length;
  const completedOrdersCount = cafeOrders.filter((o) => o.status === 'Completed').length;
  const activeCafeOffers = state.collectiveOffers.filter(
    (o) => o.cafeId === selectedCafe.id && o.active && !o.completed
  );

  const liveRevenue = cafeOrders.reduce((sum, o) => sum + o.total, 0);
  const avgOrderValue =
    cafeOrders.length > 0 ? Math.round(liveRevenue / cafeOrders.length) : 68;
  const totalParticipatingStudents =
    24 +
    state.collectiveOffers
      .filter((o) => o.cafeId === selectedCafe.id)
      .reduce((sum, o) => sum + o.currentOrders, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Sidebar */}
      <aside className="lg:col-span-3 space-y-4">
        <div className="bg-white border border-[#E8E5DF] rounded-2xl p-4 space-y-3">
          <div>
            <p className="text-[11px] font-semibold text-[#78716C]">
              PARTNER WORKSPACE (DEMO)
            </p>
            <label htmlFor="partner-cafe-select" className="sr-only">
              Select Cafe
            </label>
            <select
              id="partner-cafe-select"
              value={selectedCafe.id}
              onChange={(e) => onSelectCafe(e.target.value)}
              className="mt-1.5 w-full px-3 py-2 text-sm font-bold bg-[#FAF9F6] border border-[#E8E5DF] rounded-xl text-[#1C1917]"
            >
              {state.cafes.map((cafe) => (
                <option key={cafe.id} value={cafe.id}>
                  {cafe.name}
                </option>
              ))}
            </select>
          </div>

          <nav className="space-y-1" aria-label="Cafe Partner Navigation">
            {CAFE_NAV.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.key;
              return (
                <button
                  key={item.key}
                  onClick={() => setActiveTab(item.key)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-[#1C1917] text-white'
                      : 'text-[#57534E] hover:bg-[#FAF9F6] hover:text-[#1C1917]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Icon className="w-4 h-4 shrink-0" />
                    {item.label}
                  </span>
                  {item.key === 'incoming' && pendingOrdersCount > 0 && (
                    <span
                      className={`px-1.5 py-0.5 text-[10px] rounded font-bold tabular-nums ${
                        isActive ? 'bg-[#FC8019] text-white' : 'bg-[#FFF4EB] text-[#FC8019]'
                      }`}
                    >
                      {pendingOrdersCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="bg-white border border-[#E8E5DF] rounded-2xl p-4 text-xs text-[#57534E] space-y-1">
          <p className="font-bold text-[#1C1917]">Simulated Partner Telemetry</p>
          <p>
            Independent student concept prototype. All cafe performance metrics, campus participation, and payouts are simulated demo figures combined with your session orders.
          </p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="lg:col-span-9 space-y-6">
        {(activeTab === 'overview' || activeTab === 'performance') && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <p className="text-xs font-medium text-[#FC8019]">
                  Cafe Partner Dashboard · SIMULATED DEMO PERFORMANCE DATA
                </p>
                <h1 className="text-2xl font-bold text-[#1C1917] mt-0.5">
                  {activeTab === 'overview'
                    ? `${selectedCafe.name} — Partner Overview (Demo)`
                    : `${selectedCafe.name} — Simulated Performance Summary`}
                </h1>
              </div>
              <span className="text-xs text-[#78716C]">{selectedCafe.campusLocation}</span>
            </div>

            {/* KPI Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              <div className="bg-white border border-[#E8E5DF] rounded-2xl p-4">
                <p className="text-xs text-[#78716C]">Today&apos;s Orders (Demo)</p>
                <p className="text-2xl font-bold text-[#1C1917] tabular-nums mt-1">
                  {18 + cafeOrders.length}
                </p>
                <p className="text-[11px] text-[#15803D] mt-1 tabular-nums">
                  {cafeOrders.length} live session orders
                </p>
              </div>
              <div className="bg-white border border-[#E8E5DF] rounded-2xl p-4">
                <p className="text-xs text-[#78716C]">Active Collective Offers</p>
                <p className="text-2xl font-bold text-[#FC8019] tabular-nums mt-1">
                  {activeCafeOffers.length}
                </p>
                <p className="text-[11px] text-[#57534E] mt-1">Driving break orders</p>
              </div>
              <div className="bg-white border border-[#E8E5DF] rounded-2xl p-4">
                <p className="text-xs text-[#78716C]">Participating Students</p>
                <p className="text-2xl font-bold text-[#1C1917] tabular-nums mt-1">
                  {totalParticipatingStudents}
                </p>
                <p className="text-[11px] text-[#57534E] mt-1">Anonymised campus IDs</p>
              </div>
              <div className="bg-white border border-[#E8E5DF] rounded-2xl p-4">
                <p className="text-xs text-[#78716C]">Avg Order Value (Demo)</p>
                <p className="text-2xl font-bold text-[#1C1917] tabular-nums mt-1">
                  ₹{avgOrderValue}
                </p>
                <p className="text-[11px] text-[#57534E] mt-1">
                  Completed: {14 + completedOrdersCount}
                </p>
              </div>
            </div>

            {activeTab === 'performance' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white border border-[#E8E5DF] rounded-2xl p-5">
                  <p className="text-xs text-[#78716C]">Completed Orders (Demo)</p>
                  <p className="text-2xl font-bold text-[#15803D] tabular-nums mt-1">
                    {14 + completedOrdersCount}
                  </p>
                  <p className="text-xs text-[#57534E] mt-1">96% on-time break handoff</p>
                </div>
                <div className="bg-white border border-[#E8E5DF] rounded-2xl p-5">
                  <p className="text-xs text-[#78716C]">Repeat Student Orders</p>
                  <p className="text-2xl font-bold text-[#1C1917] tabular-nums mt-1">42%</p>
                  <p className="text-xs text-[#57534E] mt-1">Sample weekly retention</p>
                </div>
                <div className="bg-white border border-[#E8E5DF] rounded-2xl p-5">
                  <p className="text-xs text-[#78716C]">Est. Incremental Sales (Demo)</p>
                  <p className="text-2xl font-bold text-[#FC8019] tabular-nums mt-1">
                    ₹{1480 + liveRevenue}
                  </p>
                  <p className="text-xs text-[#57534E] mt-1">From break pre-orders & collective</p>
                </div>
              </div>
            )}

            {/* Quick Queue Preview + Demand Preview */}
            <IncomingOrdersSection
              cafeId={selectedCafe.id}
              cafeName={selectedCafe.name}
              orders={state.orders}
              nowMs={nowMs}
              onUpdateOrderStatus={onUpdateOrderStatus}
            />

            {activeTab === 'overview' && (
              <div className="flex justify-end">
                <button
                  onClick={() => setActiveTab('demand')}
                  className="px-4 py-2 text-xs font-semibold bg-[#1C1917] text-white rounded-xl hover:bg-[#FC8019]"
                >
                  Open Full Campus Demand Insights
                </button>
              </div>
            )}
          </div>
        )}

        {activeTab === 'incoming' && (
          <IncomingOrdersSection
            cafeId={selectedCafe.id}
            cafeName={selectedCafe.name}
            orders={state.orders}
            nowMs={nowMs}
            onUpdateOrderStatus={onUpdateOrderStatus}
          />
        )}

        {activeTab === 'demand' && (
          <CampusDemandSection state={state} cafeId={selectedCafe.id} />
        )}

        {activeTab === 'menu' && (
          <ManageMenuSection
            cafeId={selectedCafe.id}
            cafeName={selectedCafe.name}
            menuItems={state.menuItems}
            onAddMenuItem={onAddMenuItem}
            onUpdateMenuItem={onUpdateMenuItem}
            onDeleteMenuItem={onDeleteMenuItem}
          />
        )}

        {activeTab === 'offers' && (
          <ManageOffersSection
            cafeId={selectedCafe.id}
            cafeName={selectedCafe.name}
            menuItems={state.menuItems}
            offers={state.collectiveOffers}
            onCreateOffer={onCreateOffer}
            onToggleOfferActive={onToggleOfferActive}
          />
        )}
      </main>
    </div>
  );
};
