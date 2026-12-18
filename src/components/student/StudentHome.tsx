import React, { useMemo, useState } from 'react';
import {
  Search,
  Clock,
  ArrowRight,
  Users,
  Sparkles,
  Bell,
  Star,
  MapPin,
  RotateCcw,
  Ticket,
  CalendarDays,
} from 'lucide-react';
import {
  AppState,
  Cafe,
  MenuItem,
  Order,
  StudentTab,
  Weekday,
} from '../../types';
import { FOOD_IMAGES } from '../../data/seedData';
import {
  NextBreakSummary,
  formatMinutes12h,
  formatTime24to12,
  getGreeting,
} from '../../utils/breakSchedule';
import { FoodImage } from '../common/FoodImage';
import { MenuItemCard } from '../common/MenuItemCard';

interface StudentHomeProps {
  state: AppState;
  breakSummary: NextBreakSummary;
  effectiveDay: Weekday;
  effectiveMinutes: number;
  liveSecondsOffset: number;
  onNavigate: (tab: StudentTab) => void;
  onAddToCart: (item: MenuItem, collectiveOfferId?: string) => void;
  onUpdateQty: (menuItemId: string, delta: number) => void;
  onOpenCafe: (cafeId: string) => void;
  onReorder: (order: Order) => void;
  onDismissReminder: () => void;
}

export const StudentHome: React.FC<StudentHomeProps> = ({
  state,
  breakSummary,
  effectiveDay,
  effectiveMinutes,
  liveSecondsOffset,
  onNavigate,
  onAddToCart,
  onUpdateQty,
  onOpenCafe,
  onReorder,
  onDismissReminder,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const cafeMap = useMemo(
    () => new Map(state.cafes.map((c) => [c.id, c])),
    [state.cafes]
  );

  const unreadCount = state.notifications.filter((n) => !n.read).length;

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return state.menuItems.filter((item) => {
      const cafeName = cafeMap.get(item.cafeId)?.name.toLowerCase() || '';
      return (
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        cafeName.includes(q)
      );
    });
  }, [searchQuery, state.menuItems, cafeMap]);

  const under70Items = useMemo(
    () => state.menuItems.filter((m) => m.available && m.price <= 70).slice(0, 6),
    [state.menuItems]
  );

  const quickSnacks = useMemo(
    () => state.menuItems.filter((m) => m.available && m.prepMinutes <= 6).slice(0, 3),
    [state.menuItems]
  );

  const activeCollectiveOffers = state.collectiveOffers.filter((o) => o.active && !o.completed);
  const recentOrders = state.orders.filter((o) => o.studentDemoId === state.profile.studentDemoId).slice(0, 2);

  // Format dynamic countdown mm:ss
  const displayMins = Math.max(0, breakSummary.minutesUntilBreak - (liveSecondsOffset > 0 ? 1 : 0));
  const displaySecs = liveSecondsOffset === 0 ? 0 : 60 - liveSecondsOffset;

  const getCartItem = (menuItemId: string) =>
    state.cart.find((c) => c.menuItemId === menuItemId);

  return (
    <div className="space-y-10 pb-12">
      {/* Top Personalized Header Row */}
      <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pt-2">
        <div>
          <p className="text-xs font-medium text-[#78716C]">
            {state.profile.campusShortName} · {state.profile.campusName} ·{' '}
            {state.clockMode === 'demo' ? 'Demo Clock' : 'Live Clock'}: {effectiveDay},{' '}
            {formatMinutes12h(effectiveMinutes)}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1C1917] tracking-tight mt-0.5">
            {getGreeting(effectiveMinutes)} {state.profile.name.split(' ')[0]}
          </h1>
        </div>

        <div className="flex items-center gap-3 w-full lg:w-auto">
          <div className="relative flex-1 lg:w-80">
            <Search className="w-4 h-4 text-[#78716C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="What are you craving?"
              aria-label="Search campus food or cafes"
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-[#E8E5DF] rounded-xl text-[#1C1917] placeholder:text-[#78716C] focus:outline-none focus:border-[#FC8019]"
            />
          </div>
          <button
            type="button"
            onClick={() => onNavigate('profile')}
            className="relative p-2.5 rounded-xl bg-white border border-[#E8E5DF] text-[#1C1917] hover:border-[#FC8019] transition-colors shrink-0"
            aria-label={`Notifications (${unreadCount} unread)`}
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#FC8019] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                {unreadCount}
              </span>
            )}
          </button>
        </div>
      </section>

      {/* Instant Search Results */}
      {searchQuery.trim() !== '' && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#1C1917]">
              Results for &ldquo;{searchQuery}&rdquo; ({searchResults.length})
            </h2>
            <button
              onClick={() => setSearchQuery('')}
              className="text-xs font-medium text-[#FC8019] hover:underline"
            >
              Clear search
            </button>
          </div>
          {searchResults.length === 0 ? (
            <div className="p-8 bg-white border border-[#E8E5DF] rounded-2xl text-center">
              <p className="text-sm font-medium text-[#1C1917]">
                No matching campus dishes found for &ldquo;{searchQuery}&rdquo;.
              </p>
              <button
                onClick={() => onNavigate('smartpick')}
                className="mt-3 px-4 py-2 text-xs font-semibold bg-[#FC8019] text-white rounded-lg"
              >
                Try SmartPick Decision Engine
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {searchResults.map((item) => (
                <MenuItemCard
                  key={item.id}
                  item={item}
                  cafe={cafeMap.get(item.cafeId)}
                  cartItem={getCartItem(item.id)}
                  onAdd={(m) => onAddToCart(m)}
                  onUpdateQty={onUpdateQty}
                  onOpenCafe={onOpenCafe}
                />
              ))}
            </div>
          )}
        </section>
      )}

      {/* Smart Break Reminder Notification Banner */}
      {breakSummary.shouldShowReminder && breakSummary.upcomingBreak && (
        <section
          aria-label="Smart Break Reminder"
          className="p-5 rounded-2xl bg-[#FFF4EB] border border-[#FC8019]/30 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#FC8019] text-white flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-[#9A3412]">
                Smart Break Reminder · Voluntary Timetable
              </p>
              <h2 className="text-base font-bold text-[#1C1917] mt-0.5">
                Your break starts in {breakSummary.minutesUntilBreak} minutes. Want to plan your food?
              </h2>
              <p className="text-xs text-[#57534E] mt-1">
                {breakSummary.upcomingBreak.label} at{' '}
                {formatTime24to12(breakSummary.upcomingBreak.startTime)} ({breakSummary.breakDurationMinutes} mins available). We never auto-order.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={() => onNavigate('smartpick')}
              className="px-4 py-2 text-xs font-semibold bg-[#FC8019] text-white rounded-lg hover:bg-[#E86F0C] transition-colors whitespace-nowrap"
            >
              Open SmartPick
            </button>
            <button
              onClick={() => onNavigate('cafes')}
              className="px-3.5 py-2 text-xs font-semibold bg-white border border-[#E8E5DF] text-[#1C1917] rounded-lg hover:border-[#FC8019] transition-colors whitespace-nowrap"
            >
              Explore food
            </button>
            <button
              onClick={() => onNavigate('collective')}
              className="px-3.5 py-2 text-xs font-semibold bg-white border border-[#E8E5DF] text-[#1C1917] rounded-lg hover:border-[#FC8019] transition-colors whitespace-nowrap"
            >
              View campus deals
            </button>
            <button
              onClick={onDismissReminder}
              className="px-3 py-2 text-xs font-medium text-[#57534E] hover:text-[#1C1917] whitespace-nowrap"
            >
              Remind me later
            </button>
          </div>
        </section>
      )}

      {/* Main Hero Card: Your Next Break */}
      <section className="bg-white border border-[#E8E5DF] rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div>
            <p className="text-xs font-semibold text-[#FC8019] tracking-wide">
              Your Next Break · Smart Schedule Sync
            </p>
            <h2 className="text-2xl sm:text-4xl font-bold text-[#1C1917] tracking-tight text-balance mt-2">
              {breakSummary.upcomingBreak
                ? `${breakSummary.upcomingBreak.label} at ${formatTime24to12(
                    breakSummary.upcomingBreak.startTime
                  )}`
                : 'No break scheduled today'}
            </h2>
            <p className="text-sm text-[#57534E] mt-2.5 max-w-xl leading-relaxed">
              {breakSummary.currentClass
                ? `Currently in ${breakSummary.currentClass.label} (ends ${formatTime24to12(
                    breakSummary.currentClass.endTime
                  )}).`
                : 'Plan ahead so your meal is ready the minute your lecture ends.'}
              {breakSummary.nextClassAfterBreak &&
                ` Next class: ${breakSummary.nextClassAfterBreak.label} at ${formatTime24to12(
                  breakSummary.nextClassAfterBreak.startTime
                )}.`}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4 py-4 border-y border-[#F2EFE9]">
            <div>
              <p className="text-xs text-[#78716C]">Next Break</p>
              <p className="text-lg sm:text-xl font-bold text-[#1C1917] tabular-nums mt-0.5">
                {breakSummary.upcomingBreak
                  ? formatTime24to12(breakSummary.upcomingBreak.startTime)
                  : '—'}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#78716C]">Available Time</p>
              <p className="text-lg sm:text-xl font-bold text-[#1C1917] tabular-nums mt-0.5">
                {breakSummary.upcomingBreak ? `${breakSummary.breakDurationMinutes} mins` : '—'}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#78716C]">Countdown</p>
              <p className="text-lg sm:text-xl font-bold text-[#FC8019] tabular-nums mt-0.5">
                {breakSummary.upcomingBreak
                  ? `${displayMins}m ${displaySecs.toString().padStart(2, '0')}s`
                  : '—'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => onNavigate('smartpick')}
              className="px-6 py-3 text-sm font-bold bg-[#FC8019] text-white rounded-xl hover:bg-[#E86F0C] transition-colors inline-flex items-center gap-2 whitespace-nowrap"
            >
              Plan My Break
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => onNavigate('smart-breaks')}
              className="px-5 py-3 text-sm font-semibold bg-[#FAF9F6] border border-[#E8E5DF] text-[#1C1917] rounded-xl hover:border-[#1C1917] transition-colors whitespace-nowrap"
            >
              Edit Timetable
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 relative min-h-[240px] lg:min-h-full">
          <FoodImage
            src={FOOD_IMAGES.hero}
            alt="Fresh wraps, sandwiches, snacks, and juices at PERI Campus cafes"
            className="w-full h-full lg:absolute lg:inset-0"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
          <div className="absolute bottom-5 left-5 right-5 text-white">
            <p className="text-xs text-white/85">Making Every College Break Count (Concept Prototype)</p>
            <p className="text-base font-bold mt-0.5">
              5 campus cafes ready for 7–16 min prep + walk pickup
            </p>
          </div>
        </div>
      </section>

      {/* Section 2: SmartPick Quick Launch + Campus Collective Live Deals */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#78716C]">
              Zero group coordination · Independent orders · Simulated campus participation
            </p>
            <h2 className="text-xl font-bold text-[#1C1917] mt-0.5">
              Campus Collective Live Deals
            </h2>
          </div>
          <button
            onClick={() => onNavigate('collective')}
            className="text-sm font-semibold text-[#FC8019] hover:underline inline-flex items-center gap-1 whitespace-nowrap"
          >
            All collective deals
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {activeCollectiveOffers.map((offer) => {
            const cafe = cafeMap.get(offer.cafeId);
            const pct = Math.min(
              100,
              Math.round((offer.currentOrders / offer.thresholdOrders) * 100)
            );
            const ordersLeft = Math.max(0, offer.thresholdOrders - offer.currentOrders);
            return (
              <div
                key={offer.id}
                className="bg-white border border-[#E8E5DF] rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-[#78716C]">
                    <span className="font-semibold text-[#1C1917]">
                      {cafe?.name || 'Campus Cafe'}
                    </span>
                    <span>{offer.expiresAtLabel}</span>
                  </div>
                  <h3 className="text-base font-bold text-[#1C1917] mt-1.5">
                    {offer.title}
                  </h3>
                  <p className="text-xs text-[#57534E] mt-1">
                    Eligible: <strong className="text-[#1C1917]">{offer.itemOrCategory}</strong> · Unlock{' '}
                    <span className="font-semibold text-[#15803D]">
                      ₹{offer.rewardAmount} reward
                    </span>{' '}
                    for all eligible participants at {offer.thresholdOrders} orders
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#1C1917] tabular-nums">
                      {offer.currentOrders} / {offer.thresholdOrders} orders
                    </span>
                    <span className="text-[#FC8019] font-medium tabular-nums">
                      {ordersLeft === 1 ? '1 order left to unlock!' : `${ordersLeft} left`}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#FAF9F6] border border-[#E8E5DF] overflow-hidden">
                    <div
                      className="h-full bg-[#FC8019] transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[#F2EFE9]">
                  <div className="text-xs">
                    <span className="text-[#78716C] line-through tabular-nums mr-1.5">
                      ₹{offer.originalPrice}
                    </span>
                    <span className="text-sm font-bold text-[#1C1917] tabular-nums">
                      ₹{offer.offerPrice}
                    </span>
                    <span className="text-[#78716C] ml-1">on unlock</span>
                  </div>
                  <button
                    onClick={() => onOpenCafe(offer.cafeId)}
                    className="px-3.5 py-2 text-xs font-semibold bg-[#1C1917] text-white rounded-lg hover:bg-[#FC8019] transition-colors whitespace-nowrap"
                  >
                    Order Individually
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 3: SmartPick Callout Strip */}
      <section className="p-6 rounded-2xl bg-[#1C1917] text-white flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex items-start gap-4">
          <div className="w-11 h-11 rounded-xl bg-[#FC8019] text-white flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold">
              Not sure what fits your ₹50–₹70 budget and 15-minute break?
            </h2>
            <p className="text-sm text-white/75 mt-1">
              SmartPick uses transparent rules to rank the fastest, cheapest, and best-value campus options right now.
            </p>
          </div>
        </div>
        <button
          onClick={() => onNavigate('smartpick')}
          className="px-5 py-3 text-sm font-bold bg-[#FC8019] text-white rounded-xl hover:bg-[#E86F0C] transition-colors whitespace-nowrap shrink-0"
        >
          Launch SmartPick
        </button>
      </section>

      {/* Section 4: Affordable Meals Under ₹70 */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#78716C]">Student-friendly pricing</p>
            <h2 className="text-xl font-bold text-[#1C1917] mt-0.5">
              Affordable Meals Under ₹70
            </h2>
          </div>
          <button
            onClick={() => onNavigate('smartpick')}
            className="text-sm font-semibold text-[#FC8019] hover:underline whitespace-nowrap"
          >
            Filter by budget
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {under70Items.map((item) => (
            <MenuItemCard
              key={item.id}
              item={item}
              cafe={cafeMap.get(item.cafeId)}
              cartItem={getCartItem(item.id)}
              onAdd={(m) => onAddToCart(m)}
              onUpdateQty={onUpdateQty}
              onOpenCafe={onOpenCafe}
            />
          ))}
        </div>
      </section>

      {/* Section 5: Popular Near Your Campus (Cafes) + Quick Snacks */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-xs font-medium text-[#78716C]">PERI Campus Partner Cafes</p>
              <h2 className="text-xl font-bold text-[#1C1917] mt-0.5">
                Popular Near Your Campus
              </h2>
            </div>
            <button
              onClick={() => onNavigate('cafes')}
              className="text-sm font-semibold text-[#FC8019] hover:underline whitespace-nowrap"
            >
              Explore all 5
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {state.cafes.slice(0, 4).map((cafe: Cafe) => (
              <button
                key={cafe.id}
                type="button"
                onClick={() => onOpenCafe(cafe.id)}
                className="text-left bg-white border border-[#E8E5DF] rounded-xl overflow-hidden hover:border-[#FC8019] transition-colors flex flex-col"
              >
                <div className="h-32 w-full bg-[#FAF9F6]">
                  <FoodImage
                    src={cafe.bannerImage}
                    alt={cafe.name}
                    className="w-full h-full"
                  />
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-base font-bold text-[#1C1917] truncate">
                        {cafe.name}
                      </h3>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1C1917] shrink-0">
                        <Star className="w-3.5 h-3.5 fill-[#FC8019] text-[#FC8019]" />
                        {cafe.rating.toFixed(1)}
                      </span>
                    </div>
                    <p className="text-xs text-[#57534E] mt-0.5 truncate">{cafe.cuisine}</p>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-[#78716C] mt-3 pt-2 border-t border-[#F2EFE9]">
                    <span>{cafe.prepEstimate}</span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{cafe.priceRange}</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-xs font-medium text-[#78716C]">Ready in 6 mins or less</p>
              <h2 className="text-xl font-bold text-[#1C1917] mt-0.5">Quick Snacks</h2>
            </div>
          </div>

          <div className="space-y-3">
            {quickSnacks.map((item) => {
              const cafe = cafeMap.get(item.cafeId);
              const inCart = getCartItem(item.id);
              return (
                <div
                  key={item.id}
                  className="bg-white border border-[#E8E5DF] rounded-xl p-3.5 flex items-center gap-3.5"
                >
                  <FoodImage
                    src={item.image}
                    alt={item.name}
                    className="w-16 h-16 rounded-lg shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-semibold text-[#1C1917] truncate">
                      {item.name}
                    </h3>
                    <p className="text-xs text-[#57534E] truncate">
                      {cafe?.name} · {item.prepMinutes} mins
                    </p>
                    <p className="text-sm font-bold text-[#1C1917] tabular-nums mt-1">
                      ₹{item.price}
                    </p>
                  </div>
                  <button
                    onClick={() => onAddToCart(item)}
                    className="px-3.5 py-2 text-xs font-semibold bg-[#FFF4EB] text-[#FC8019] border border-[#FC8019]/30 rounded-lg hover:bg-[#FC8019] hover:text-white transition-colors whitespace-nowrap shrink-0"
                  >
                    {inCart ? `In Cart (${inCart.quantity})` : 'Add'}
                  </button>
                </div>
              );
            })}
          </div>

          {/* Your Recent Orders */}
          <div className="pt-2 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#1C1917]">Your Recent Orders</h3>
              <button
                onClick={() => onNavigate('orders')}
                className="text-xs font-semibold text-[#FC8019] hover:underline"
              >
                Track all
              </button>
            </div>
            {recentOrders.length === 0 ? (
              <p className="text-xs text-[#78716C] bg-white border border-[#E8E5DF] rounded-xl p-4">
                No orders yet. Place your first simulated break order!
              </p>
            ) : (
              recentOrders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white border border-[#E8E5DF] rounded-xl p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#1C1917] truncate">
                      {order.cafeName} · #{order.id}
                    </p>
                    <p className="text-xs text-[#57534E] truncate mt-0.5">
                      {order.items.map((i) => `${i.quantity}× ${i.name}`).join(', ')} ·{' '}
                      <span className="font-medium text-[#15803D]">{order.status}</span>
                    </p>
                  </div>
                  <button
                    onClick={() => onReorder(order)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-[#E8E5DF] rounded-lg hover:border-[#FC8019] text-[#1C1917] whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reorder
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Section 6: Future Expansion Cards */}
      <section className="space-y-4 pt-2">
        <div>
          <p className="text-xs font-medium text-[#78716C]">
            Future Product Roadmap · Prototype Scope
          </p>
          <h2 className="text-xl font-bold text-[#1C1917] mt-0.5">
            Expanding Swiggy Campus
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white border border-[#E8E5DF] rounded-2xl p-6 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#FC8019]">
                  <Ticket className="w-4 h-4" />
                  Future Scope
                </span>
                <span className="text-xs font-medium text-[#78716C]">Concept Preview</span>
              </div>
              <h3 className="text-lg font-bold text-[#1C1917] mt-2">
                Campus Cafe Pass — Coming Soon
              </h3>
              <p className="text-sm text-[#57534E] mt-1.5 leading-relaxed">
                A curated collection of participating campus cafes offering repeat-order benefits, cafe-specific loyalty rewards, and student-exclusive meal upgrades.
              </p>
              <ul className="mt-3 space-y-1 text-xs text-[#57534E]">
                <li>· Cafe-specific loyalty stamps & student meal upgrades</li>
                <li>· Repeat-order perks across Campus Bites & Green Bowl</li>
                <li>· Simple discovery of top-rated campus food counters</li>
              </ul>
            </div>
            <p className="text-xs text-[#78716C] pt-3 border-t border-[#F2EFE9]">
              Marked as future expansion — no subscription billing enabled in prototype.
            </p>
          </div>

          <div className="bg-white border border-[#E8E5DF] rounded-2xl p-6 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#FC8019]">
                  <CalendarDays className="w-4 h-4" />
                  Future Scope
                </span>
                <span className="text-xs font-medium text-[#78716C]">Concept Preview</span>
              </div>
              <h3 className="text-lg font-bold text-[#1C1917] mt-2">
                Campus Event Food Network — Coming Soon
              </h3>
              <p className="text-sm text-[#57534E] mt-1.5 leading-relaxed">
                Connect college fests, hackathons, and sports tournaments with participating food stalls for queue-free pre-ordering and event-exclusive menus.
              </p>
              <ul className="mt-3 space-y-1 text-xs text-[#57534E]">
                <li>· Event-specific pop-up stall discovery & pickup slots</li>
                <li>· Pre-ordering for symposium & fest breaks</li>
                <li>· Student-friendly event combo offers</li>
              </ul>
            </div>
            <p className="text-xs text-[#78716C] pt-3 border-t border-[#F2EFE9]">
              Marked as future expansion — illustrative roadmap for PERI Campus events.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
