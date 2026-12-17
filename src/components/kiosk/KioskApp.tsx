import React, { useMemo, useState } from 'react';
import {
  LogOut,
  ShoppingBag,
  Plus,
  Minus,
  CheckCircle2,
  Smartphone,
  Sparkles,
  Users,
  ArrowLeft,
  Store,
} from 'lucide-react';
import {
  AppState,
  Cafe,
  CartItem,
  FulfilmentMethod,
  MenuItem,
  Order,
  PaymentMethodDemo,
} from '../../types';
import { FoodImage } from '../common/FoodImage';
import { VegIndicator } from '../common/VegIndicator';

interface KioskAppProps {
  state: AppState;
  onExitKiosk: () => void;
  onPlaceKioskOrder: (
    kioskCart: CartItem[],
    fulfilmentMethod: FulfilmentMethod,
    paymentMethod: PaymentMethodDemo
  ) => Order | null;
}

type KioskScreen = 'home' | 'browse' | 'cart' | 'payment' | 'confirmed';
type KioskFilter = 'all' | 'deals' | 'under70' | 'smartpick' | 'collective';

export const KioskApp: React.FC<KioskAppProps> = ({
  state,
  onExitKiosk,
  onPlaceKioskOrder,
}) => {
  const [screen, setScreen] = useState<KioskScreen>('home');
  const [selectedCafe, setSelectedCafe] = useState<Cafe | null>(null);
  const [kioskFilter, setKioskFilter] = useState<KioskFilter>('all');
  const [kioskCart, setKioskCart] = useState<CartItem[]>([]);
  const [fulfilmentMethod, setFulfilmentMethod] = useState<FulfilmentMethod>('Pickup');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodDemo>('UPI Demo');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [sentToPhone, setSentToPhone] = useState(false);

  const cafeMap = useMemo(
    () => new Map(state.cafes.map((c) => [c.id, c])),
    [state.cafes]
  );

  const addKioskItem = (item: MenuItem) => {
    setKioskCart((prev) => {
      // Keep single cafe for clean kiosk pickup
      const base = prev.length > 0 && prev[0].cafeId !== item.cafeId ? [] : prev;
      const existing = base.find((c) => c.menuItemId === item.id);
      if (existing) {
        return base.map((c) =>
          c.menuItemId === item.id ? { ...c, quantity: c.quantity + 1 } : c
        );
      }
      return [
        ...base,
        {
          menuItemId: item.id,
          cafeId: item.cafeId,
          name: item.name,
          price: item.price,
          quantity: 1,
          isVeg: item.isVeg,
          prepMinutes: item.prepMinutes,
          image: item.image,
        },
      ];
    });
  };

  const updateKioskQty = (menuItemId: string, delta: number) => {
    setKioskCart((prev) =>
      prev
        .map((c) =>
          c.menuItemId === menuItemId ? { ...c, quantity: c.quantity + delta } : c
        )
        .filter((c) => c.quantity > 0)
    );
  };

  const displayedMenu = useMemo(() => {
    const activeOffers = state.collectiveOffers.filter((o) => o.active && !o.completed);
    return state.menuItems.filter((item) => {
      if (!item.available) return false;
      if (selectedCafe && item.cafeId !== selectedCafe.id) return false;
      if (kioskFilter === 'under70') return item.price <= 70;
      if (kioskFilter === 'smartpick') {
        const cafe = cafeMap.get(item.cafeId);
        const totalMins = item.prepMinutes + (cafe?.estimatedWalkMinutes ?? 3);
        return item.price <= 80 && totalMins <= 12;
      }
      if (kioskFilter === 'collective' || kioskFilter === 'deals') {
        return activeOffers.some((offer) => {
          if (offer.cafeId !== item.cafeId) return false;
          if (offer.eligibleMenuItemIds && offer.eligibleMenuItemIds.length > 0) {
            return offer.eligibleMenuItemIds.includes(item.id);
          }
          if (offer.eligibleCategories && offer.eligibleCategories.length > 0) {
            return offer.eligibleCategories.includes(item.category);
          }
          return true;
        });
      }
      return true;
    });
  }, [state.menuItems, state.collectiveOffers, cafeMap, selectedCafe, kioskFilter]);

  const featuredOffer = useMemo(
    () => state.collectiveOffers.find((o) => o.active && !o.completed) || null,
    [state.collectiveOffers]
  );

  const cartCount = kioskCart.reduce((sum, i) => sum + i.quantity, 0);
  const cartSubtotal = kioskCart.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const cartCafe = kioskCart.length > 0 ? cafeMap.get(kioskCart[0].cafeId) : null;

  const openSection = (filter: KioskFilter, cafe: Cafe | null = null) => {
    setKioskFilter(filter);
    setSelectedCafe(cafe);
    setScreen('browse');
  };

  const handleConfirmPayment = () => {
    const order = onPlaceKioskOrder(kioskCart, fulfilmentMethod, paymentMethod);
    if (order) {
      setConfirmedOrder(order);
      setKioskCart([]);
      setSentToPhone(false);
      setScreen('confirmed');
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#1C1917] flex flex-col">
      {/* Kiosk Top Bar */}
      <header className="bg-[#1C1917] text-white px-6 py-4 flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-4">
          {screen !== 'home' && (
            <button
              onClick={() => {
                if (screen === 'confirmed') {
                  setScreen('home');
                } else if (screen === 'payment') {
                  setScreen('cart');
                } else if (screen === 'cart') {
                  setScreen('browse');
                } else {
                  setScreen('home');
                }
              }}
              className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-sm font-semibold inline-flex items-center gap-2 min-h-[44px]"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>
          )}
          <div>
            <p className="text-xs text-[#FC8019] font-semibold">
              INDEPENDENT STUDENT CONCEPT PROTOTYPE · SIMULATED KIOSK DEMO
            </p>
            <h1 className="text-xl font-bold tracking-tight">
              Swiggy Campus — PERI Common Area Kiosk (Not an Official Product)
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {cartCount > 0 && screen !== 'confirmed' && (
            <button
              onClick={() => setScreen('cart')}
              className="px-5 py-3 rounded-xl bg-[#FC8019] hover:bg-[#E86F0C] text-white text-sm font-bold inline-flex items-center gap-2 min-h-[48px]"
            >
              <ShoppingBag className="w-5 h-5" />
              <span className="tabular-nums">
                Review Order ({cartCount}) · ₹{cartSubtotal}
              </span>
            </button>
          )}
          <button
            onClick={onExitKiosk}
            className="px-5 py-3 rounded-xl border border-white/25 hover:bg-white hover:text-[#1C1917] text-sm font-semibold inline-flex items-center gap-2 transition-colors min-h-[48px]"
          >
            <LogOut className="w-4 h-4" />
            Exit Kiosk Mode
          </button>
        </div>
      </header>

      {/* Main Touch Viewport */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-6 sm:p-8">
        {screen === 'home' && (
          <div className="space-y-8">
            <div className="bg-white border border-[#E8E5DF] rounded-3xl p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <p className="text-sm font-semibold text-[#FC8019]">
                  Touchscreen Self-Ordering Prototype
                </p>
                <h2 className="text-3xl sm:text-4xl font-bold text-[#1C1917] mt-1">
                  Welcome to PERI Campus
                </h2>
                <p className="text-base text-[#57534E] mt-2 max-w-xl">
                  Order food for quick counter pickup without downloading an app, or transfer your ticket to your phone via QR.
                </p>
              </div>
              <button
                onClick={() => openSection('all')}
                className="px-8 py-5 text-lg font-bold bg-[#FC8019] text-white rounded-2xl hover:bg-[#E86F0C] transition-colors shrink-0 min-h-[64px]"
              >
                Start Touch Order
              </button>
            </div>

            {/* Large Touch Quick Tiles */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              <button
                onClick={() => openSection('all')}
                className="p-7 bg-white border border-[#E8E5DF] hover:border-[#FC8019] rounded-2xl text-left space-y-2 transition-colors min-h-[140px]"
              >
                <Store className="w-8 h-8 text-[#FC8019]" />
                <h3 className="text-xl font-bold text-[#1C1917]">Browse Cafes</h3>
                <p className="text-sm text-[#57534E]">
                  Explore all 5 PERI Campus food counters & menus
                </p>
              </button>

              <button
                onClick={() => openSection('deals')}
                className="p-7 bg-white border border-[#E8E5DF] hover:border-[#FC8019] rounded-2xl text-left space-y-2 transition-colors min-h-[140px]"
              >
                <Users className="w-8 h-8 text-[#FC8019]" />
                <h3 className="text-xl font-bold text-[#1C1917]">Campus Collective Offers</h3>
                <p className="text-sm text-[#57534E]">
                  Join active campus deals with zero waiting
                </p>
              </button>

              <button
                onClick={() => openSection('under70')}
                className="p-7 bg-white border border-[#E8E5DF] hover:border-[#FC8019] rounded-2xl text-left space-y-2 transition-colors min-h-[140px]"
              >
                <ShoppingBag className="w-8 h-8 text-[#15803D]" />
                <h3 className="text-xl font-bold text-[#1C1917]">Affordable Under ₹70</h3>
                <p className="text-sm text-[#57534E]">
                  Samosas, sandwiches, idli combos & rolls
                </p>
              </button>

              <button
                onClick={() => openSection('smartpick')}
                className="p-7 bg-[#1C1917] text-white rounded-2xl text-left space-y-2 min-h-[140px]"
              >
                <Sparkles className="w-8 h-8 text-[#FC8019]" />
                <h3 className="text-xl font-bold">SmartPick Quick</h3>
                <p className="text-sm text-white/75">
                  Fastest picks ready in 9 mins or less
                </p>
              </button>

              {featuredOffer ? (
                <button
                  onClick={() => openSection('deals', cafeMap.get(featuredOffer.cafeId) || null)}
                  className="p-7 bg-[#FFF4EB] border border-[#FC8019]/30 rounded-2xl text-left space-y-2 min-h-[140px] sm:col-span-2"
                >
                  <p className="text-xs font-bold text-[#FC8019]">
                    SIMULATED CAMPUS DEAL ({featuredOffer.currentOrders}/{featuredOffer.thresholdOrders} ELIGIBLE ORDERS)
                  </p>
                  <h3 className="text-xl font-bold text-[#1C1917]">
                    {featuredOffer.title} ·{' '}
                    {Math.max(0, featuredOffer.thresholdOrders - featuredOffer.currentOrders)} order(s) away from ₹
                    {featuredOffer.rewardAmount} reward
                  </h3>
                  <p className="text-sm text-[#57534E]">
                    Eligible: {featuredOffer.itemOrCategory}. Tap to browse qualifying items and get your simulated pickup QR reference.
                  </p>
                </button>
              ) : (
                <button
                  onClick={() => openSection('all')}
                  className="p-7 bg-[#F0FDF4] border border-[#15803D]/25 rounded-2xl text-left space-y-2 min-h-[140px] sm:col-span-2"
                >
                  <p className="text-xs font-bold text-[#15803D]">CAMPUS COLLECTIVE REWARDS UNLOCKED</p>
                  <h3 className="text-xl font-bold text-[#1C1917]">
                    All active collective goals completed — browse all 5 cafes
                  </h3>
                  <p className="text-sm text-[#57534E]">
                    Tap to order fresh campus snacks and meals for quick counter pickup.
                  </p>
                </button>
              )}
            </div>
          </div>
        )}

        {screen === 'browse' && (
          <div className="space-y-6">
            {/* Cafe Selector Strip */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2">
              <button
                onClick={() => setSelectedCafe(null)}
                className={`px-5 py-3 text-sm font-bold rounded-xl border whitespace-nowrap min-h-[48px] ${
                  selectedCafe === null
                    ? 'bg-[#1C1917] text-white border-[#1C1917]'
                    : 'bg-white text-[#57534E] border-[#E8E5DF]'
                }`}
              >
                All Cafes
              </button>
              {state.cafes.map((cafe) => (
                <button
                  key={cafe.id}
                  onClick={() => setSelectedCafe(cafe)}
                  className={`px-5 py-3 text-sm font-bold rounded-xl border whitespace-nowrap min-h-[48px] ${
                    selectedCafe?.id === cafe.id
                      ? 'bg-[#FC8019] text-white border-[#FC8019]'
                      : 'bg-white text-[#1C1917] border-[#E8E5DF]'
                  }`}
                >
                  {cafe.name}
                </button>
              ))}
            </div>

            {/* Large Touch Menu Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {displayedMenu.map((item) => {
                const cafe = cafeMap.get(item.cafeId);
                const inCart = kioskCart.find((c) => c.menuItemId === item.id);
                return (
                  <div
                    key={item.id}
                    className="bg-white border border-[#E8E5DF] rounded-2xl overflow-hidden flex flex-col justify-between"
                  >
                    <div className="aspect-[4/3] bg-[#FAF9F6]">
                      <FoodImage src={item.image} alt={item.name} className="w-full h-full" />
                    </div>
                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div>
                        <p className="text-xs font-medium text-[#78716C]">
                          {cafe?.name} · {item.prepMinutes}m prep + {cafe?.estimatedWalkMinutes ?? 3}m walk
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <VegIndicator isVeg={item.isVeg} />
                          <h3 className="text-lg font-bold text-[#1C1917]">{item.name}</h3>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-3">
                        <span className="text-xl font-bold text-[#1C1917] tabular-nums">
                          ₹{item.price}
                        </span>

                        {inCart ? (
                          <div className="inline-flex items-center border-2 border-[#FC8019] rounded-xl overflow-hidden">
                            <button
                              onClick={() => updateKioskQty(item.id, -1)}
                              className="px-4 py-3 text-[#FC8019] hover:bg-[#FFF4EB]"
                              aria-label="Decrease"
                            >
                              <Minus className="w-4 h-4" />
                            </button>
                            <span className="px-4 text-base font-bold tabular-nums">
                              {inCart.quantity}
                            </span>
                            <button
                              onClick={() => updateKioskQty(item.id, 1)}
                              className="px-4 py-3 text-[#FC8019] hover:bg-[#FFF4EB]"
                              aria-label="Increase"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => addKioskItem(item)}
                            className="px-6 py-3 text-sm font-bold bg-[#FC8019] text-white rounded-xl hover:bg-[#E86F0C] min-h-[48px]"
                          >
                            Add +
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {screen === 'cart' && (
          <div className="max-w-2xl mx-auto bg-white border border-[#E8E5DF] rounded-3xl p-8 space-y-6">
            <h2 className="text-2xl font-bold text-[#1C1917]">
              Review Your Kiosk Order · {cartCafe?.name}
            </h2>

            <div className="divide-y divide-[#F2EFE9]">
              {kioskCart.map((item) => (
                <div key={item.menuItemId} className="py-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-base font-bold text-[#1C1917]">{item.name}</p>
                    <p className="text-sm text-[#57534E] tabular-nums">₹{item.price} each</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="inline-flex items-center border border-[#E8E5DF] rounded-xl">
                      <button
                        onClick={() => updateKioskQty(item.menuItemId, -1)}
                        className="p-3"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="px-3 font-bold tabular-nums">{item.quantity}</span>
                      <button
                        onClick={() => updateKioskQty(item.menuItemId, 1)}
                        className="p-3 text-[#FC8019]"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                    <span className="text-base font-bold tabular-nums w-16 text-right">
                      ₹{item.price * item.quantity}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-3">
              <p className="text-sm font-bold text-[#1C1917]">Choose Fulfilment</p>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setFulfilmentMethod('Pickup')}
                  className={`py-4 px-4 rounded-xl text-sm font-bold border min-h-[52px] ${
                    fulfilmentMethod === 'Pickup'
                      ? 'bg-[#1C1917] text-white border-[#1C1917]'
                      : 'bg-[#FAF9F6] text-[#1C1917] border-[#E8E5DF]'
                  }`}
                >
                  Counter Pickup
                </button>
                <button
                  disabled={!cartCafe?.supportsDineIn}
                  onClick={() => setFulfilmentMethod('Dine-in')}
                  className={`py-4 px-4 rounded-xl text-sm font-bold border min-h-[52px] ${
                    !cartCafe?.supportsDineIn
                      ? 'opacity-50 cursor-not-allowed bg-[#FAF9F6]'
                      : fulfilmentMethod === 'Dine-in'
                      ? 'bg-[#1C1917] text-white border-[#1C1917]'
                      : 'bg-[#FAF9F6] text-[#1C1917] border-[#E8E5DF]'
                  }`}
                >
                  {cartCafe?.supportsDineIn ? 'Cafe Dine-in' : 'Pickup Only'}
                </button>
              </div>
            </div>

            <button
              onClick={() => setScreen('payment')}
              className="w-full py-5 bg-[#FC8019] text-white text-lg font-bold rounded-2xl hover:bg-[#E86F0C] min-h-[60px]"
            >
              Proceed to Simulated Payment · ₹{cartSubtotal}
            </button>
          </div>
        )}

        {screen === 'payment' && (
          <div className="max-w-xl mx-auto bg-white border border-[#E8E5DF] rounded-3xl p-8 space-y-6">
            <div>
              <p className="text-xs font-bold text-[#FC8019]">SIMULATED KIOSK PAYMENT</p>
              <h2 className="text-2xl font-bold text-[#1C1917] mt-1">
                Select Demo Payment Method
              </h2>
              <p className="text-sm text-[#57534E] mt-1">
                No real financial credentials are collected in this prototype.
              </p>
            </div>

            <div className="space-y-3">
              {(['UPI Demo', 'Campus Wallet Demo', 'Cash on Delivery Demo'] as PaymentMethodDemo[]).map(
                (method) => (
                  <button
                    key={method}
                    onClick={() => setPaymentMethod(method)}
                    className={`w-full p-5 rounded-2xl border text-left flex items-center justify-between text-base font-bold min-h-[60px] ${
                      paymentMethod === method
                        ? 'border-[#FC8019] bg-[#FFF4EB] text-[#1C1917]'
                        : 'border-[#E8E5DF] bg-[#FAF9F6] text-[#57534E]'
                    }`}
                  >
                    <span>{method}</span>
                    {paymentMethod === method && (
                      <CheckCircle2 className="w-5 h-5 text-[#FC8019]" />
                    )}
                  </button>
                )
              )}
            </div>

            <button
              onClick={handleConfirmPayment}
              className="w-full py-5 bg-[#15803D] text-white text-lg font-bold rounded-2xl hover:bg-[#166534] min-h-[60px]"
            >
              Confirm Demo Order · ₹{cartSubtotal}
            </button>
          </div>
        )}

        {screen === 'confirmed' && confirmedOrder && (
          <div className="max-w-xl mx-auto bg-white border border-[#E8E5DF] rounded-3xl p-8 text-center space-y-6">
            <CheckCircle2 className="w-14 h-14 text-[#15803D] mx-auto" />
            <div>
              <p className="text-xs font-bold text-[#15803D]">
                KIOSK ORDER CONFIRMED (SIMULATED)
              </p>
              <h2 className="text-3xl font-bold text-[#1C1917] mt-1">
                Ref: {confirmedOrder.kioskReference || confirmedOrder.id}
              </h2>
              <p className="text-sm text-[#57534E] mt-1">
                {confirmedOrder.cafeName} · {confirmedOrder.fulfilmentMethod} · Est.{' '}
                {confirmedOrder.estimatedMinutes} mins
              </p>
            </div>

            {/* Demo SVG QR Code */}
            <div className="inline-flex flex-col items-center p-5 bg-[#FAF9F6] border border-[#E8E5DF] rounded-2xl">
              <svg
                width="136"
                height="136"
                viewBox="0 0 136 136"
                className="bg-white p-2 rounded-lg border border-[#E8E5DF]"
                aria-label="Simulated QR code for order pickup and phone transfer"
              >
                <rect x="8" y="8" width="32" height="32" fill="#1C1917" />
                <rect x="14" y="14" width="20" height="20" fill="#FFFFFF" />
                <rect x="18" y="18" width="12" height="12" fill="#1C1917" />
                <rect x="96" y="8" width="32" height="32" fill="#1C1917" />
                <rect x="102" y="14" width="20" height="20" fill="#FFFFFF" />
                <rect x="106" y="18" width="12" height="12" fill="#1C1917" />
                <rect x="8" y="96" width="32" height="32" fill="#1C1917" />
                <rect x="14" y="102" width="20" height="20" fill="#FFFFFF" />
                <rect x="18" y="106" width="12" height="12" fill="#1C1917" />
                <rect x="52" y="12" width="8" height="8" fill="#1C1917" />
                <rect x="68" y="12" width="16" height="8" fill="#FC8019" />
                <rect x="52" y="28" width="16" height="8" fill="#1C1917" />
                <rect x="52" y="52" width="24" height="24" fill="#1C1917" />
                <rect x="58" y="58" width="12" height="12" fill="#FC8019" />
                <rect x="12" y="52" width="16" height="8" fill="#1C1917" />
                <rect x="12" y="68" width="24" height="8" fill="#1C1917" />
                <rect x="88" y="52" width="16" height="8" fill="#1C1917" />
                <rect x="96" y="68" width="24" height="16" fill="#1C1917" />
                <rect x="52" y="96" width="16" height="16" fill="#1C1917" />
                <rect x="76" y="96" width="20" height="8" fill="#1C1917" />
                <rect x="84" y="112" width="36" height="12" fill="#1C1917" />
              </svg>
              <p className="text-xs font-mono font-semibold text-[#1C1917] mt-2">
                {confirmedOrder.kioskReference} · ₹{confirmedOrder.total}
              </p>
            </div>

            <div className="space-y-3">
              <button
                onClick={() => setSentToPhone(true)}
                className="w-full py-4 px-5 bg-[#1C1917] text-white text-sm font-bold rounded-xl hover:bg-[#FC8019] transition-colors inline-flex items-center justify-center gap-2 min-h-[52px]"
              >
                <Smartphone className="w-4 h-4" />
                {sentToPhone
                  ? 'Order Reference Transferred to Phone (Demo)'
                  : 'Transfer Order to Phone via QR / Reference'}
              </button>

              <button
                onClick={() => setScreen('home')}
                className="w-full py-4 px-5 border border-[#E8E5DF] text-sm font-bold text-[#1C1917] rounded-xl hover:bg-[#FAF9F6] min-h-[52px]"
              >
                Start Another Kiosk Order
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
