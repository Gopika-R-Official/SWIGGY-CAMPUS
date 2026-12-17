import React, { useMemo, useState } from 'react';
import {
  X,
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  CheckCircle2,
  Sparkles,
  Users,
  ShieldCheck,
  ArrowRight,
} from 'lucide-react';
import {
  Cafe,
  CartItem,
  CollectiveOffer,
  FulfilmentMethod,
  MenuItem,
  Order,
  PaymentMethodDemo,
  RewardCredit,
} from '../../types';
import { findMatchingEligibleOffer } from '../../utils/collectiveEngine';
import { getTotalAvailableWalletBalance } from '../../utils/walletCredits';
import { FoodImage } from './FoodImage';
import { VegIndicator } from './VegIndicator';

interface CartDrawerProps {
  isOpen: boolean;
  cart: CartItem[];
  cafes: Cafe[];
  menuItems: MenuItem[];
  collectiveOffers: CollectiveOffer[];
  rewardCredits: RewardCredit[];
  studentDemoId: string;
  onClose: () => void;
  onUpdateQty: (menuItemId: string, delta: number) => void;
  onRemoveItem: (menuItemId: string) => void;
  onClearCart: () => void;
  onPlaceOrder: (payload: {
    fulfilmentMethod: FulfilmentMethod;
    fulfilmentSlot: string;
    paymentMethod: PaymentMethodDemo;
    useWalletCredit: boolean;
  }) => { order: Order; collectiveUnlocked: boolean; unlockedOfferTitle?: string } | null;
  onTrackOrders: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  cart,
  cafes,
  menuItems,
  collectiveOffers,
  rewardCredits,
  studentDemoId,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onPlaceOrder,
  onTrackOrders,
}) => {
  const activeCafe = useMemo(() => {
    if (cart.length === 0) return null;
    return cafes.find((c) => c.id === cart[0].cafeId) || null;
  }, [cart, cafes]);

  const [fulfilmentMethod, setFulfilmentMethod] = useState<FulfilmentMethod>('Pickup');
  const [fulfilmentSlot, setFulfilmentSlot] = useState<string>('Next Break (10:00 AM)');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodDemo>('UPI Demo');
  const [useWalletCredit, setUseWalletCredit] = useState<boolean>(true);
  const [confirmedResult, setConfirmedResult] = useState<{
    order: Order;
    collectiveUnlocked: boolean;
    unlockedOfferTitle?: string;
  } | null>(null);

  if (!isOpen) return null;

  const subtotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const effectiveMethod: FulfilmentMethod =
    activeCafe && !activeCafe.supportsDelivery && fulfilmentMethod === 'Delivery'
      ? 'Pickup'
      : fulfilmentMethod;

  const deliveryFee = effectiveMethod === 'Delivery' && cart.length > 0 ? 5 : 0;
  const taxes = cart.length > 0 ? Math.max(2, Math.round(subtotal * 0.05)) : 0;

  const cafeActiveOffer = activeCafe
    ? collectiveOffers.find((o) => o.cafeId === activeCafe.id && o.active && !o.completed)
    : undefined;

  const matchingOffer = activeCafe
    ? findMatchingEligibleOffer(collectiveOffers, activeCafe.id, cart, menuItems)
    : undefined;

  const alreadyRewarded = matchingOffer
    ? matchingOffer.rewardedStudentIds.includes(studentDemoId)
    : false;

  const willUnlockNow =
    matchingOffer !== undefined &&
    matchingOffer.currentOrders + 1 >= matchingOffer.thresholdOrders;
  const collectiveInstantDiscount =
    willUnlockNow && matchingOffer && !alreadyRewarded
      ? matchingOffer.rewardAmount
      : 0;

  const availableWalletCredit = getTotalAvailableWalletBalance(rewardCredits, studentDemoId);
  const appliedWalletCredit =
    useWalletCredit && availableWalletCredit > 0
      ? Math.min(availableWalletCredit, Math.max(0, subtotal - collectiveInstantDiscount))
      : 0;

  const maxPrepMinutes =
    cart.length > 0 ? Math.max(...cart.map((c) => c.prepMinutes)) : 0;
  const travelMinutes = activeCafe
    ? effectiveMethod === 'Delivery'
      ? activeCafe.estimatedDeliveryMinutes
      : effectiveMethod === 'Pickup'
      ? activeCafe.estimatedWalkMinutes
      : 0
    : 0;
  const estimatedTotalMinutes = maxPrepMinutes + travelMinutes;

  const finalTotal = Math.max(
    0,
    subtotal + deliveryFee + taxes - collectiveInstantDiscount - appliedWalletCredit
  );

  const handleCheckout = () => {
    const result = onPlaceOrder({
      fulfilmentMethod: effectiveMethod,
      fulfilmentSlot,
      paymentMethod,
      useWalletCredit,
    });
    if (result) {
      setConfirmedResult(result);
    }
  };

  const handleClose = () => {
    setConfirmedResult(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Your Swiggy Campus Cart"
    >
      <div className="bg-white w-full max-w-md h-full flex flex-col border-l border-[#E8E5DF] shadow-2xl">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E8E5DF] flex items-center justify-between bg-[#FAF9F6] shrink-0">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#FC8019]" />
            <h2 className="text-base font-bold text-[#1C1917]">
              {confirmedResult ? 'Order Confirmed' : 'Your Break Cart'}
            </h2>
          </div>
          <button
            onClick={handleClose}
            className="w-9 h-9 rounded-lg border border-[#E8E5DF] bg-white text-[#57534E] hover:text-[#1C1917] flex items-center justify-center transition-colors"
            aria-label="Close cart"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {confirmedResult ? (
            <div className="space-y-5">
              <div className="p-5 rounded-xl bg-[#F0FDF4] border border-[#15803D]/25 text-center">
                <CheckCircle2 className="w-10 h-10 text-[#15803D] mx-auto mb-2" />
                <p className="text-xs font-medium text-[#15803D]">
                  Simulated Order Placed · Instant Fulfilment
                </p>
                <h3 className="text-xl font-bold text-[#1C1917] mt-1">
                  Order #{confirmedResult.order.id}
                </h3>
                <p className="text-sm text-[#57534E] mt-1">
                  {confirmedResult.order.cafeName} · Est. {confirmedResult.order.estimatedMinutes} mins total (Simulated)
                </p>
              </div>

              {confirmedResult.collectiveUnlocked && (
                <div className="p-5 rounded-xl bg-[#FFF4EB] border border-[#FC8019]/35">
                  <div className="flex items-start gap-3">
                    <Sparkles className="w-5 h-5 text-[#FC8019] shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-sm font-bold text-[#1C1917]">
                        Collective goal unlocked!
                      </h4>
                      <p className="text-xs text-[#57534E] mt-1 leading-relaxed">
                        Campus reached the participation threshold for{' '}
                        <span className="font-semibold text-[#1C1917]">
                          {confirmedResult.unlockedOfferTitle}
                        </span>
                        . All eligible participants received the promised simulated reward (one per student ID).
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="border border-[#E8E5DF] rounded-xl p-4 space-y-3 bg-[#FAF9F6]">
                <div className="flex items-center justify-between text-xs text-[#57534E]">
                  <span>Fulfilment</span>
                  <span className="font-semibold text-[#1C1917]">
                    {confirmedResult.order.fulfilmentMethod} · {confirmedResult.order.fulfilmentSlot}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs text-[#57534E]">
                  <span>Payment (Demo)</span>
                  <span className="font-semibold text-[#1C1917]">
                    {confirmedResult.order.paymentMethod}
                  </span>
                </div>
                <div className="border-t border-[#E8E5DF] pt-2.5 space-y-1.5">
                  {confirmedResult.order.items.map((item) => (
                    <div key={item.menuItemId} className="flex justify-between text-sm">
                      <span className="text-[#1C1917]">
                        {item.quantity} × {item.name}
                      </span>
                      <span className="font-medium tabular-nums">
                        ₹{item.price * item.quantity}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="border-t border-[#E8E5DF] pt-2.5 flex justify-between text-sm font-bold text-[#1C1917]">
                  <span>Total Paid (Demo)</span>
                  <span className="tabular-nums">₹{confirmedResult.order.total}</span>
                </div>
              </div>

              <div className="space-y-2.5">
                <button
                  onClick={() => {
                    setConfirmedResult(null);
                    onClose();
                    onTrackOrders();
                  }}
                  className="w-full py-3 px-4 bg-[#FC8019] text-white text-sm font-semibold rounded-xl hover:bg-[#E86F0C] transition-colors flex items-center justify-center gap-2"
                >
                  Track Live Order Status
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={handleClose}
                  className="w-full py-2.5 px-4 border border-[#E8E5DF] text-[#1C1917] text-sm font-medium rounded-xl hover:bg-[#FAF9F6] transition-colors"
                >
                  Continue Browsing
                </button>
              </div>
            </div>
          ) : cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-12 h-12 text-[#D6D3CD] mb-3" />
              <h3 className="text-base font-semibold text-[#1C1917]">Your cart is empty</h3>
              <p className="text-sm text-[#57534E] mt-1 max-w-xs">
                Add snacks, mini meals, or Campus Collective deals to plan your upcoming break.
              </p>
              <button
                onClick={handleClose}
                className="mt-5 px-5 py-2.5 text-sm font-semibold bg-[#1C1917] text-white rounded-xl hover:bg-[#292524] transition-colors"
              >
                Explore Campus Food
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Active Cafe Header */}
              {activeCafe && (
                <div className="flex items-center justify-between pb-3 border-b border-[#E8E5DF]">
                  <div>
                    <p className="text-xs text-[#78716C]">Ordering individually from</p>
                    <h3 className="text-base font-bold text-[#1C1917]">{activeCafe.name}</h3>
                  </div>
                  <button
                    onClick={onClearCart}
                    className="text-xs font-medium text-[#78716C] hover:text-[#B91C1C] transition-colors"
                  >
                    Clear cart
                  </button>
                </div>
              )}

              {/* Cart Items */}
              <div className="space-y-3">
                {cart.map((item) => (
                  <div
                    key={item.menuItemId}
                    className="flex items-center gap-3 p-3 rounded-xl border border-[#E8E5DF] bg-[#FAF9F6]/60"
                  >
                    <FoodImage
                      src={item.image}
                      alt={item.name}
                      className="w-14 h-14 rounded-lg shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <VegIndicator isVeg={item.isVeg} />
                        <p className="text-sm font-semibold text-[#1C1917] truncate">
                          {item.name}
                        </p>
                      </div>
                      <p className="text-xs text-[#57534E] mt-0.5 tabular-nums">
                        ₹{item.price} each · {item.prepMinutes} mins prep
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="inline-flex items-center border border-[#E8E5DF] bg-white rounded-lg">
                        <button
                          onClick={() => onUpdateQty(item.menuItemId, -1)}
                          className="p-1.5 text-[#57534E] hover:text-[#1C1917]"
                          aria-label={`Decrease ${item.name}`}
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2 text-xs font-bold tabular-nums">{item.quantity}</span>
                        <button
                          onClick={() => onUpdateQty(item.menuItemId, 1)}
                          className="p-1.5 text-[#FC8019] hover:text-[#E86F0C]"
                          aria-label={`Increase ${item.name}`}
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <button
                        onClick={() => onRemoveItem(item.menuItemId)}
                        className="p-1.5 text-[#78716C] hover:text-[#B91C1C]"
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Collective Progress Banner */}
              {matchingOffer ? (
                <div className="p-4 rounded-xl bg-[#FFF4EB] border border-[#FC8019]/30 space-y-2">
                  <div className="flex items-start gap-2.5">
                    <Users className="w-4 h-4 text-[#FC8019] shrink-0 mt-0.5" />
                    <div className="text-xs">
                      <p className="font-semibold text-[#1C1917]">
                        {willUnlockNow
                          ? alreadyRewarded
                            ? `Unlocks ${matchingOffer.title}! (Already credited for ${studentDemoId})`
                            : `Your order unlocks ${matchingOffer.title}! (₹${matchingOffer.rewardAmount} off applied; all eligible participants rewarded)`
                          : `Eligible for ${matchingOffer.title} (${matchingOffer.currentOrders}/${matchingOffer.thresholdOrders} orders)`}
                      </p>
                      <p className="text-[#57534E] mt-1 leading-relaxed">
                        {matchingOffer.terms} {matchingOffer.fallbackTerms}
                      </p>
                    </div>
                  </div>
                </div>
              ) : cafeActiveOffer ? (
                <div className="p-4 rounded-xl bg-[#FAF9F6] border border-[#E8E5DF] space-y-1 text-xs">
                  <p className="font-semibold text-[#1C1917]">
                    Active offer at {activeCafe?.name}: {cafeActiveOffer.title}
                  </p>
                  <p className="text-[#57534E] leading-relaxed">
                    Your current cart does not meet the offer criteria (requires{' '}
                    <span className="font-semibold text-[#1C1917]">
                      {cafeActiveOffer.itemOrCategory}
                    </span>
                    {cafeActiveOffer.minOrderValue
                      ? ` · min ₹${cafeActiveOffer.minOrderValue}`
                      : ''}
                    ). Your order still proceeds normally.
                  </p>
                </div>
              ) : null}

              {/* Fulfilment & Slot */}
              <div className="space-y-3">
                <label className="block text-xs font-semibold text-[#1C1917]">
                  Fulfilment Method
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setFulfilmentMethod('Pickup')}
                    className={`py-2.5 px-3 rounded-lg text-xs font-semibold border transition-colors ${
                      effectiveMethod === 'Pickup'
                        ? 'bg-[#1C1917] text-white border-[#1C1917]'
                        : 'bg-white text-[#57534E] border-[#E8E5DF] hover:text-[#1C1917]'
                    }`}
                  >
                    Counter Pickup (Free)
                  </button>
                  <button
                    type="button"
                    disabled={!activeCafe?.supportsDelivery}
                    onClick={() => setFulfilmentMethod('Delivery')}
                    className={`py-2.5 px-3 rounded-lg text-xs font-semibold border transition-colors ${
                      !activeCafe?.supportsDelivery
                        ? 'bg-[#FAF9F6] text-[#A8A29E] border-[#E8E5DF] cursor-not-allowed'
                        : effectiveMethod === 'Delivery'
                        ? 'bg-[#1C1917] text-white border-[#1C1917]'
                        : 'bg-white text-[#57534E] border-[#E8E5DF] hover:text-[#1C1917]'
                    }`}
                  >
                    {activeCafe?.supportsDelivery ? 'Campus Delivery (₹5)' : 'Pickup Only Cafe'}
                  </button>
                </div>

                <div>
                  <label htmlFor="slot-select" className="block text-xs font-semibold text-[#1C1917] mb-1.5">
                    Demo Fulfilment Slot
                  </label>
                  <select
                    id="slot-select"
                    value={fulfilmentSlot}
                    onChange={(e) => setFulfilmentSlot(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-medium bg-white border border-[#E8E5DF] rounded-lg text-[#1C1917] focus:outline-none focus:border-[#FC8019]"
                  >
                    <option value="Next Break (10:00 AM)">Next Break (10:00 AM)</option>
                    <option value="ASAP (~8 mins)">ASAP (~8 mins)</option>
                    <option value="Lunch Break (12:00 PM)">Lunch Break (12:00 PM)</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="payment-select" className="block text-xs font-semibold text-[#1C1917] mb-1.5">
                    Simulated Payment Method (No real credentials)
                  </label>
                  <select
                    id="payment-select"
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as PaymentMethodDemo)}
                    className="w-full px-3 py-2 text-xs font-medium bg-white border border-[#E8E5DF] rounded-lg text-[#1C1917] focus:outline-none focus:border-[#FC8019]"
                  >
                    <option value="UPI Demo">UPI Demo (Simulated)</option>
                    <option value="Cash on Delivery Demo">Cash on Delivery Demo</option>
                    <option value="Campus Wallet Demo">Campus Wallet Demo</option>
                  </select>
                </div>
              </div>

              {/* Price & Fulfilment Estimate Breakdown */}
              <div className="p-4 rounded-xl border border-[#E8E5DF] bg-[#FAF9F6] space-y-2 text-xs">
                <div className="flex justify-between text-[#57534E]">
                  <span>Est. Fulfilment (Prep {maxPrepMinutes}m + {effectiveMethod === 'Delivery' ? 'Delivery' : 'Walk'} {travelMinutes}m)</span>
                  <span className="tabular-nums font-medium text-[#1C1917]">
                    ~{estimatedTotalMinutes} mins total
                  </span>
                </div>
                <div className="flex justify-between text-[#57534E]">
                  <span>Item Subtotal</span>
                  <span className="tabular-nums font-medium text-[#1C1917]">₹{subtotal}</span>
                </div>
                <div className="flex justify-between text-[#57534E]">
                  <span>{effectiveMethod === 'Delivery' ? 'Campus Delivery Fee (Demo)' : 'Pickup Handling'}</span>
                  <span className="tabular-nums font-medium text-[#1C1917]">
                    {deliveryFee === 0 ? 'Free' : `₹${deliveryFee}`}
                  </span>
                </div>
                <div className="flex justify-between text-[#57534E]">
                  <span>Platform &amp; GST (Simulated 5%)</span>
                  <span className="tabular-nums font-medium text-[#1C1917]">₹{taxes}</span>
                </div>
                {collectiveInstantDiscount > 0 && (
                  <div className="flex justify-between text-[#15803D] font-semibold">
                    <span>Collective Goal Unlocked Discount (Demo)</span>
                    <span className="tabular-nums">-₹{collectiveInstantDiscount}</span>
                  </div>
                )}
                {availableWalletCredit > 0 && (
                  <div className="flex items-center justify-between pt-1">
                    <label className="inline-flex items-center gap-2 text-[#15803D] font-medium cursor-pointer">
                      <input
                        type="checkbox"
                        checked={useWalletCredit}
                        onChange={(e) => setUseWalletCredit(e.target.checked)}
                        className="accent-[#15803D]"
                      />
                      Use Simulated Reward Balance (₹{availableWalletCredit} avail.)
                    </label>
                    <span className="tabular-nums font-semibold text-[#15803D]">
                      {appliedWalletCredit > 0 ? `-₹${appliedWalletCredit}` : '₹0'}
                    </span>
                  </div>
                )}
                <div className="pt-2 border-t border-[#E8E5DF] flex justify-between text-sm font-bold text-[#1C1917]">
                  <span>Total Payable (Simulated)</span>
                  <span className="tabular-nums">₹{finalTotal}</span>
                </div>
              </div>

              <p className="flex items-center gap-1.5 text-[11px] text-[#78716C]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#15803D] shrink-0" />
                Simulated demo payment &amp; credits. Unused reward balance stays in your wallet; individual orders proceed immediately.
              </p>
            </div>
          )}
        </div>

        {/* Footer CTA */}
        {!confirmedResult && cart.length > 0 && (
          <div className="p-6 border-t border-[#E8E5DF] bg-white shrink-0">
            <button
              onClick={handleCheckout}
              className="w-full py-3.5 px-5 bg-[#FC8019] hover:bg-[#E86F0C] text-white text-sm font-bold rounded-xl transition-colors flex items-center justify-between"
            >
              <span>Place Individual Order (Demo)</span>
              <span className="tabular-nums">₹{finalTotal}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
