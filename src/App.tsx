import React, { useEffect, useMemo, useState } from 'react';
import { ShoppingBag, Menu, X } from 'lucide-react';
import {
  AppState,
  CartItem,
  ClockMode,
  CollectiveOffer,
  FulfilmentMethod,
  MenuItem,
  Order,
  OrderStatus,
  PaymentMethodDemo,
  RewardCredit,
  RoleMode,
  StudentProfile,
  StudentTab,
  TimetableSlot,
  Weekday,
} from './types';
import { INITIAL_TIMETABLE } from './data/seedData';
import { loadAppState, resetAppState, saveAppState } from './services/storage';
import {
  getNextBreakSummary,
  getRealMinutesFromMidnight,
  getTodayWeekday,
} from './utils/breakSchedule';
import { generateEntityId, generateOrderId } from './utils/idGenerator';
import { findMatchingEligibleOffer } from './utils/collectiveEngine';
import {
  consumeWalletCredits,
  getTotalAvailableWalletBalance,
} from './utils/walletCredits';
import { StudentHome } from './components/student/StudentHome';
import { SmartBreaksView } from './components/student/SmartBreaksView';
import { SmartPickView } from './components/student/SmartPickView';
import { CampusCollectiveView } from './components/student/CampusCollectiveView';
import { ExploreCafesView } from './components/student/ExploreCafesView';
import { OrdersView } from './components/student/OrdersView';
import { ProfileView } from './components/student/ProfileView';
import { CafePartnerApp } from './components/cafe/CafePartnerApp';
import { KioskApp } from './components/kiosk/KioskApp';
import { CartDrawer } from './components/common/CartDrawer';
import { CafeMenuModal } from './components/common/CafeMenuModal';

const STUDENT_NAV: Array<{ key: StudentTab; label: string }> = [
  { key: 'home', label: 'Home' },
  { key: 'smart-breaks', label: 'Smart Breaks' },
  { key: 'smartpick', label: 'SmartPick' },
  { key: 'collective', label: 'Collective' },
  { key: 'cafes', label: 'Cafes' },
  { key: 'orders', label: 'Orders' },
  { key: 'profile', label: 'Profile' },
];

export default function App() {
  const [state, setState] = useState<AppState>(() => loadAppState());
  const [roleMode, setRoleMode] = useState<RoleMode>('student');
  const [studentTab, setStudentTab] = useState<StudentTab>('home');
  const [activeDay, setActiveDay] = useState<Weekday>(() =>
    state.clockMode === 'demo' ? state.demoDay : getTodayWeekday()
  );
  const [cartOpen, setCartOpen] = useState(false);
  const [openCafeId, setOpenCafeId] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [liveSecondsOffset, setLiveSecondsOffset] = useState(0);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Persist every state change
  useEffect(() => {
    saveAppState(state);
  }, [state]);

  // Unified live clock ticker (handles simulated demo clock, real-time clock, and relative timestamp refresh)
  useEffect(() => {
    const interval = setInterval(() => {
      setNowMs(Date.now());
      if (state.clockMode === 'demo') {
        setLiveSecondsOffset((prev) => {
          if (prev >= 59) {
            setState((s) => ({
              ...s,
              demoClockMinutesFromMidnight: (s.demoClockMinutesFromMidnight + 1) % 1440,
            }));
            return 0;
          }
          return prev + 1;
        });
      } else {
        setLiveSecondsOffset(new Date().getSeconds());
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [state.clockMode]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((current) => (current === msg ? null : current));
    }, 3000);
  };

  const effectiveDay: Weekday =
    state.clockMode === 'demo' ? state.demoDay : getTodayWeekday(new Date(nowMs));
  const effectiveMinutes: number =
    state.clockMode === 'demo'
      ? state.demoClockMinutesFromMidnight
      : getRealMinutesFromMidnight(new Date(nowMs));

  const breakSummary = useMemo(
    () =>
      getNextBreakSummary(
        state.timetable,
        effectiveDay,
        effectiveMinutes,
        state.profile.remindersEnabled,
        state.profile.reminderLeadMinutes,
        state.reminderDismissedUntilMinutes
      ),
    [
      state.timetable,
      effectiveDay,
      effectiveMinutes,
      state.profile.remindersEnabled,
      state.profile.reminderLeadMinutes,
      state.reminderDismissedUntilMinutes,
    ]
  );

  // Cart Handlers
  const handleAddToCart = (item: MenuItem, collectiveOfferId?: string) => {
    setState((prev) => {
      const differentCafe = prev.cart.length > 0 && prev.cart[0].cafeId !== item.cafeId;
      const baseCart = differentCafe ? [] : prev.cart;
      const existing = baseCart.find((c) => c.menuItemId === item.id);
      const nextCart = existing
        ? baseCart.map((c) =>
            c.menuItemId === item.id ? { ...c, quantity: c.quantity + 1 } : c
          )
        : [
            ...baseCart,
            {
              menuItemId: item.id,
              cafeId: item.cafeId,
              name: item.name,
              price: item.price,
              quantity: 1,
              isVeg: item.isVeg,
              prepMinutes: item.prepMinutes,
              image: item.image,
              collectiveOfferId,
            },
          ];
      return { ...prev, cart: nextCart };
    });

    const cafeName = state.cafes.find((c) => c.id === item.cafeId)?.name || 'Cafe';
    showToast(`Added ${item.name} (${cafeName}) to cart`);
  };

  const handleUpdateCartQty = (menuItemId: string, delta: number) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart
        .map((c) =>
          c.menuItemId === menuItemId ? { ...c, quantity: c.quantity + delta } : c
        )
        .filter((c) => c.quantity > 0),
    }));
  };

  const handleRemoveCartItem = (menuItemId: string) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart.filter((c) => c.menuItemId !== menuItemId),
    }));
  };

  const handleClearCart = () => {
    setState((prev) => ({ ...prev, cart: [] }));
  };

  // Order Placement + Strict Collective Eligibility + Multi-Participant Rewards + Partial Wallet Deduction
  const handlePlaceOrder = (payload: {
    fulfilmentMethod: FulfilmentMethod;
    fulfilmentSlot: string;
    paymentMethod: PaymentMethodDemo;
    useWalletCredit: boolean;
  }) => {
    if (state.cart.length === 0) return null;

    const cafe = state.cafes.find((c) => c.id === state.cart[0].cafeId);
    if (!cafe) return null;

    const nowIso = new Date().toISOString();
    const studentId = state.profile.studentDemoId;
    const subtotal = state.cart.reduce((s, i) => s + i.price * i.quantity, 0);
    const deliveryFee = payload.fulfilmentMethod === 'Delivery' ? 5 : 0;
    const taxes = Math.max(2, Math.round(subtotal * 0.05));

    const orderItems = state.cart.map((c) => ({
      menuItemId: c.menuItemId,
      name: c.name,
      price: c.price,
      quantity: c.quantity,
    }));

    // Strict item/category/min-spend eligibility check
    const matchingOffer = findMatchingEligibleOffer(
      state.collectiveOffers,
      cafe.id,
      orderItems,
      state.menuItems
    );

    const alreadyRewardedForOffer = matchingOffer
      ? matchingOffer.rewardedStudentIds.includes(studentId)
      : false;

    let collectiveUnlocked = false;
    let unlockedOfferTitle: string | undefined;
    let discountApplied = 0;

    if (matchingOffer && matchingOffer.currentOrders + 1 >= matchingOffer.thresholdOrders) {
      collectiveUnlocked = true;
      unlockedOfferTitle = matchingOffer.title;
      if (!alreadyRewardedForOffer) {
        discountApplied = matchingOffer.rewardAmount;
      }
    }

    const availableCreditTotal = getTotalAvailableWalletBalance(
      state.rewardCredits,
      studentId
    );
    const walletCreditUsed =
      payload.useWalletCredit && availableCreditTotal > 0
        ? Math.min(availableCreditTotal, Math.max(0, subtotal - discountApplied))
        : 0;

    const total = Math.max(0, subtotal + deliveryFee + taxes - discountApplied - walletCreditUsed);
    const orderId = generateOrderId(
      'SC',
      state.orders.map((o) => o.id)
    );
    const maxPrep = Math.max(...state.cart.map((c) => c.prepMinutes));
    const travelMinutes =
      payload.fulfilmentMethod === 'Delivery'
        ? cafe.estimatedDeliveryMinutes
        : payload.fulfilmentMethod === 'Pickup'
        ? cafe.estimatedWalkMinutes
        : 0;

    const newOrder: Order = {
      id: orderId,
      cafeId: cafe.id,
      cafeName: cafe.name,
      studentDemoId: studentId,
      items: orderItems,
      subtotal,
      deliveryFee,
      taxes,
      discountApplied,
      walletCreditUsed,
      total,
      fulfilmentMethod: payload.fulfilmentMethod,
      fulfilmentSlot: payload.fulfilmentSlot,
      paymentMethod: payload.paymentMethod,
      status: 'Order placed',
      createdAt: nowIso,
      estimatedMinutes: maxPrep + travelMinutes,
      source: 'student',
      collectiveOfferId: matchingOffer?.id,
      collectiveUnlockedOnOrder: collectiveUnlocked,
    };

    setState((prev) => {
      const { updatedCredits } =
        walletCreditUsed > 0
          ? consumeWalletCredits(prev.rewardCredits, walletCreditUsed, studentId)
          : { updatedCredits: prev.rewardCredits };

      const newlyIssuedCredits: RewardCredit[] = [];

      const nextOffers = prev.collectiveOffers.map((o) => {
        if (!matchingOffer || o.id !== matchingOffer.id) return o;
        const nextCount = o.currentOrders + 1;
        const reached = nextCount >= o.thresholdOrders;
        const updatedParticipants = [
          ...o.eligibleParticipants,
          {
            studentDemoId: studentId,
            orderId,
            joinedAt: nowIso,
            rewarded: false,
          },
        ];

        if (!reached) {
          return {
            ...o,
            currentOrders: nextCount,
            eligibleParticipants: updatedParticipants,
          };
        }

        // Threshold reached: reward all unique unrewarded eligible participants without duplicates
        const rewardedSet = new Set(o.rewardedStudentIds);
        for (const participant of updatedParticipants) {
          if (rewardedSet.has(participant.studentDemoId)) continue;
          rewardedSet.add(participant.studentDemoId);

          if (participant.studentDemoId === studentId && discountApplied > 0) {
            // Instant discount was already applied at checkout for the unlocking student
            newlyIssuedCredits.push({
              id: generateEntityId('rew'),
              offerId: o.id,
              offerTitle: `${o.title} (Instant Checkout Discount)`,
              studentDemoId: studentId,
              amount: o.rewardAmount,
              remainingAmount: 0,
              earnedAt: nowIso,
              redeemed: true,
            });
          } else {
            newlyIssuedCredits.push({
              id: generateEntityId('rew'),
              offerId: o.id,
              offerTitle: o.title,
              studentDemoId: participant.studentDemoId,
              amount: o.rewardAmount,
              remainingAmount: o.rewardAmount,
              earnedAt: nowIso,
              redeemed: false,
            });
          }
        }

        return {
          ...o,
          currentOrders: nextCount,
          completed: true,
          active: false,
          eligibleParticipants: updatedParticipants.map((p) => ({
            ...p,
            rewarded: true,
          })),
          rewardedStudentIds: Array.from(rewardedSet),
        };
      });

      const nextCredits = [...newlyIssuedCredits, ...updatedCredits];

      const nextNotifs = [
        {
          id: generateEntityId('notif-ord'),
          title: `Order #${orderId} placed at ${cafe.name} (Simulated)`,
          message: `Your individual ${payload.fulfilmentMethod.toLowerCase()} order is proceeding immediately without waiting (${payload.fulfilmentSlot}).`,
          type: 'order' as const,
          createdAt: nowIso,
          read: false,
          actionTab: 'orders' as StudentTab,
        },
        ...prev.notifications,
      ];

      if (collectiveUnlocked && matchingOffer) {
        nextNotifs.unshift({
          id: generateEntityId('notif-col'),
          title: 'Campus Collective goal unlocked!',
          message: `Campus reached ${matchingOffer.thresholdOrders}/${matchingOffer.thresholdOrders} eligible orders for ${matchingOffer.title}. All eligible participants received a simulated ₹${matchingOffer.rewardAmount} reward (one per student ID).`,
          type: 'collective' as const,
          createdAt: nowIso,
          read: false,
          actionTab: 'collective' as StudentTab,
        });
      }

      return {
        ...prev,
        cart: [],
        orders: [newOrder, ...prev.orders],
        collectiveOffers: nextOffers,
        rewardCredits: nextCredits,
        notifications: nextNotifs,
      };
    });

    return { order: newOrder, collectiveUnlocked, unlockedOfferTitle };
  };

  // Kiosk Order Placement (Strict collective eligibility + all-participant rewards)
  const handlePlaceKioskOrder = (
    kioskCart: CartItem[],
    fulfilmentMethod: FulfilmentMethod,
    paymentMethod: PaymentMethodDemo
  ): Order | null => {
    if (kioskCart.length === 0) return null;
    const cafe = state.cafes.find((c) => c.id === kioskCart[0].cafeId);
    if (!cafe) return null;

    const nowIso = new Date().toISOString();
    const kioskStudentId = 'KIOSK-PERI';
    const subtotal = kioskCart.reduce((s, i) => s + i.price * i.quantity, 0);
    const taxes = Math.max(2, Math.round(subtotal * 0.05));
    const orderId = generateOrderId(
      'KIO',
      state.orders.map((o) => o.id)
    );
    const maxPrep = Math.max(...kioskCart.map((c) => c.prepMinutes));
    const travelMinutes =
      fulfilmentMethod === 'Pickup' ? cafe.estimatedWalkMinutes : 0;

    const orderItems = kioskCart.map((c) => ({
      menuItemId: c.menuItemId,
      name: c.name,
      price: c.price,
      quantity: c.quantity,
    }));

    const matchingOffer = findMatchingEligibleOffer(
      state.collectiveOffers,
      cafe.id,
      orderItems,
      state.menuItems
    );
    const collectiveUnlocked =
      matchingOffer !== undefined &&
      matchingOffer.currentOrders + 1 >= matchingOffer.thresholdOrders;

    const newOrder: Order = {
      id: orderId,
      kioskReference: orderId,
      cafeId: cafe.id,
      cafeName: cafe.name,
      studentDemoId: kioskStudentId,
      items: orderItems,
      subtotal,
      deliveryFee: 0,
      taxes,
      discountApplied: 0,
      walletCreditUsed: 0,
      total: subtotal + taxes,
      fulfilmentMethod,
      fulfilmentSlot: 'Kiosk Instant Pickup',
      paymentMethod,
      status: 'Order placed',
      createdAt: nowIso,
      estimatedMinutes: maxPrep + travelMinutes,
      source: 'kiosk',
      collectiveOfferId: matchingOffer?.id,
      collectiveUnlockedOnOrder: collectiveUnlocked,
    };

    setState((prev) => {
      const newlyIssuedCredits: RewardCredit[] = [];

      const nextOffers = prev.collectiveOffers.map((o) => {
        if (!matchingOffer || o.id !== matchingOffer.id) return o;
        const nextCount = o.currentOrders + 1;
        const reached = nextCount >= o.thresholdOrders;
        const updatedParticipants = [
          ...o.eligibleParticipants,
          {
            studentDemoId: kioskStudentId,
            orderId,
            joinedAt: nowIso,
            rewarded: false,
          },
        ];

        if (!reached) {
          return {
            ...o,
            currentOrders: nextCount,
            eligibleParticipants: updatedParticipants,
          };
        }

        const rewardedSet = new Set(o.rewardedStudentIds);
        for (const participant of updatedParticipants) {
          if (rewardedSet.has(participant.studentDemoId)) continue;
          rewardedSet.add(participant.studentDemoId);
          newlyIssuedCredits.push({
            id: generateEntityId('rew'),
            offerId: o.id,
            offerTitle: o.title,
            studentDemoId: participant.studentDemoId,
            amount: o.rewardAmount,
            remainingAmount: o.rewardAmount,
            earnedAt: nowIso,
            redeemed: false,
          });
        }

        return {
          ...o,
          currentOrders: nextCount,
          completed: true,
          active: false,
          eligibleParticipants: updatedParticipants.map((p) => ({
            ...p,
            rewarded: true,
          })),
          rewardedStudentIds: Array.from(rewardedSet),
        };
      });

      const nextNotifs = [...prev.notifications];
      if (collectiveUnlocked && matchingOffer) {
        nextNotifs.unshift({
          id: generateEntityId('notif-col'),
          title: 'Campus Collective goal unlocked!',
          message: `A campus kiosk order completed ${matchingOffer.thresholdOrders}/${matchingOffer.thresholdOrders} eligible orders for ${matchingOffer.title}. Eligible participants received a simulated ₹${matchingOffer.rewardAmount} reward credit.`,
          type: 'collective',
          createdAt: nowIso,
          read: false,
          actionTab: 'collective',
        });
      }

      return {
        ...prev,
        orders: [newOrder, ...prev.orders],
        collectiveOffers: nextOffers,
        rewardCredits: [...newlyIssuedCredits, ...prev.rewardCredits],
        notifications: nextNotifs,
      };
    });

    return newOrder;
  };

  // Reorder
  const handleReorder = (order: Order) => {
    const newCartItems: CartItem[] = [];
    for (const snap of order.items) {
      const menuItem = state.menuItems.find((m) => m.id === snap.menuItemId);
      if (menuItem && menuItem.available) {
        newCartItems.push({
          menuItemId: menuItem.id,
          cafeId: menuItem.cafeId,
          name: menuItem.name,
          price: menuItem.price,
          quantity: snap.quantity,
          isVeg: menuItem.isVeg,
          prepMinutes: menuItem.prepMinutes,
          image: menuItem.image,
        });
      }
    }
    if (newCartItems.length === 0) {
      showToast('Items from that order are currently unavailable.');
      return;
    }
    setState((prev) => ({ ...prev, cart: newCartItems }));
    setCartOpen(true);
  };

  // Order Status Progression (Student simulator + Cafe Partner)
  const handleUpdateOrderStatus = (orderId: string, status: OrderStatus) => {
    const nowIso = new Date().toISOString();
    setState((prev) => {
      const target = prev.orders.find((o) => o.id === orderId);
      return {
        ...prev,
        orders: prev.orders.map((o) => (o.id === orderId ? { ...o, status } : o)),
        notifications: target
          ? [
              {
                id: generateEntityId('notif-st'),
                title: `Order #${orderId} — ${status} (Simulated)`,
                message: `${target.cafeName} updated your simulated order status to "${status}".`,
                type: 'order',
                createdAt: nowIso,
                read: false,
                actionTab: 'orders',
              },
              ...prev.notifications,
            ]
          : prev.notifications,
      };
    });
    showToast(`Order #${orderId} updated to ${status}`);
  };

  const handleAdvanceOrderStatus = (orderId: string) => {
    const order = state.orders.find((o) => o.id === orderId);
    if (!order) return;
    const sequence: OrderStatus[] = [
      'Order placed',
      'Cafe accepted',
      'Preparing food',
      'Ready',
      'Completed',
    ];
    const idx = sequence.indexOf(order.status);
    if (idx >= 0 && idx < sequence.length - 1) {
      handleUpdateOrderStatus(orderId, sequence[idx + 1]);
    }
  };

  // Timetable Handlers
  const handleAddTimetableSlot = (slot: Omit<TimetableSlot, 'id'>) => {
    setState((prev) => ({
      ...prev,
      timetable: [...prev.timetable, { ...slot, id: generateEntityId('tt') }],
    }));
    showToast(`Added "${slot.label}" to ${slot.day}`);
  };

  const handleUpdateTimetableSlot = (updated: TimetableSlot) => {
    setState((prev) => ({
      ...prev,
      timetable: prev.timetable.map((s) => (s.id === updated.id ? updated : s)),
    }));
    showToast('Timetable entry updated');
  };

  const handleDeleteTimetableSlot = (slotId: string) => {
    setState((prev) => ({
      ...prev,
      timetable: prev.timetable.filter((s) => s.id !== slotId),
    }));
    showToast('Timetable entry removed');
  };

  const handleRestoreSampleTimetable = () => {
    setState((prev) => ({
      ...prev,
      timetable: INITIAL_TIMETABLE.map((t) => ({ ...t })),
    }));
    showToast('Sample PERI Campus timetable restored');
  };

  // Cafe Partner Menu & Offer Handlers
  const handleAddMenuItem = (item: Omit<MenuItem, 'id'>) => {
    setState((prev) => ({
      ...prev,
      menuItems: [{ ...item, id: generateEntityId('item') }, ...prev.menuItems],
    }));
    showToast(`Added ${item.name} to menu`);
  };

  const handleUpdateMenuItem = (item: MenuItem) => {
    setState((prev) => ({
      ...prev,
      menuItems: prev.menuItems.map((m) => (m.id === item.id ? item : m)),
    }));
    showToast(`Updated ${item.name}`);
  };

  const handleDeleteMenuItem = (itemId: string) => {
    setState((prev) => ({
      ...prev,
      menuItems: prev.menuItems.filter((m) => m.id !== itemId),
    }));
    showToast('Menu item deleted');
  };

  const handleCreateOffer = (offer: Omit<CollectiveOffer, 'id'>) => {
    const nowIso = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      collectiveOffers: [{ ...offer, id: generateEntityId('col') }, ...prev.collectiveOffers],
      notifications: [
        {
          id: generateEntityId('notif-deal'),
          title: `New Campus Collective: ${offer.title}`,
          message: `Eligible items (${offer.itemOrCategory}): unlock ₹${offer.rewardAmount} demo reward when ${offer.thresholdOrders} eligible campus orders are placed.`,
          type: 'deal',
          createdAt: nowIso,
          read: false,
          actionTab: 'collective',
        },
        ...prev.notifications,
      ],
    }));
    showToast(`Launched Collective Offer: ${offer.title}`);
  };

  const handleToggleOfferActive = (offerId: string) => {
    setState((prev) => ({
      ...prev,
      collectiveOffers: prev.collectiveOffers.map((o) =>
        o.id === offerId ? { ...o, active: !o.active } : o
      ),
    }));
  };

  const handleResetDemo = () => {
    const fresh = resetAppState();
    setState(fresh);
    setLiveSecondsOffset(0);
    showToast('Demo data reset to initial PERI Campus defaults');
  };

  const cartCount = state.cart.reduce((s, i) => s + i.quantity, 0);
  const openCafe = openCafeId ? state.cafes.find((c) => c.id === openCafeId) || null : null;

  // Dedicated Full-Screen Campus Kiosk Mode
  if (roleMode === 'kiosk') {
    return (
      <>
        <KioskApp
          state={state}
          onExitKiosk={() => setRoleMode('student')}
          onPlaceKioskOrder={handlePlaceKioskOrder}
        />
        {toastMessage && (
          <div className="fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl bg-[#1C1917] text-white text-xs font-semibold shadow-lg">
            {toastMessage}
          </div>
        )}
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#1C1917]">
      {/* Slim Demo Environment & Role Switcher Bar */}
      <div className="bg-[#1C1917] text-white px-4 sm:px-6 py-2">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <p className="text-[11px] font-medium text-white/85">
            INDEPENDENT STUDENT CONCEPT PROTOTYPE · Not an officially launched Swiggy product · Simulated demo data (PERI Campus)
          </p>

          <div className="flex items-center gap-1 p-0.5 bg-white/10 rounded-lg self-start sm:self-auto">
            {(
              [
                { key: 'student', label: 'Student' },
                { key: 'cafe', label: 'Cafe Partner' },
                { key: 'kiosk', label: 'Campus Kiosk' },
              ] as Array<{ key: RoleMode; label: string }>
            ).map((mode) => (
              <button
                key={mode.key}
                type="button"
                onClick={() => setRoleMode(mode.key)}
                className={`px-3 py-1 text-[11px] font-semibold rounded-md whitespace-nowrap shrink-0 transition-colors ${
                  roleMode === mode.key
                    ? 'bg-[#FC8019] text-white'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#E8E5DF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => {
              setRoleMode('student');
              setStudentTab('home');
            }}
            className="text-xl font-extrabold tracking-tight text-[#1C1917] whitespace-nowrap shrink-0"
          >
            Swiggy <span className="text-[#FC8019]">Campus</span>
          </button>

          {/* Zone 2: Concise Single-Line Nav Links */}
          {roleMode === 'student' ? (
            <nav
              className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#57534E]"
              aria-label="Student Navigation"
            >
              {STUDENT_NAV.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setStudentTab(item.key)}
                  className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                    studentTab === item.key
                      ? 'border-[#FC8019] text-[#1C1917] font-semibold'
                      : 'border-transparent hover:text-[#1C1917]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </nav>
          ) : (
            <p className="hidden md:block text-sm font-semibold text-[#57534E] whitespace-nowrap">
              Cafe Partner Operations Portal
            </p>
          )}

          {/* Zone 3: Primary Action */}
          <div className="flex items-center gap-2 shrink-0">
            {roleMode === 'student' ? (
              <>
                <button
                  type="button"
                  onClick={() => setCartOpen(true)}
                  className="px-4 py-2 text-xs font-bold bg-[#FC8019] text-white rounded-xl hover:bg-[#E86F0C] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span className="tabular-nums">
                    Cart{cartCount > 0 ? ` (${cartCount})` : ''}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen((o) => !o)}
                  className="lg:hidden p-2 rounded-xl border border-[#E8E5DF] text-[#1C1917]"
                  aria-label="Toggle navigation menu"
                >
                  {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setRoleMode('student')}
                className="px-4 py-2 text-xs font-bold bg-[#1C1917] text-white rounded-xl hover:bg-[#FC8019] transition-colors whitespace-nowrap shrink-0"
              >
                Switch to Student View
              </button>
            )}
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {roleMode === 'student' && mobileMenuOpen && (
          <nav
            className="lg:hidden border-t border-[#E8E5DF] bg-white px-4 py-3 grid grid-cols-2 sm:grid-cols-4 gap-2"
            aria-label="Mobile Student Navigation"
          >
            {STUDENT_NAV.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  setStudentTab(item.key);
                  setMobileMenuOpen(false);
                }}
                className={`px-3 py-2.5 text-xs font-semibold rounded-xl text-left ${
                  studentTab === item.key
                    ? 'bg-[#FFF4EB] text-[#FC8019]'
                    : 'bg-[#FAF9F6] text-[#1C1917]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>
        )}
      </header>

      {/* Main Content */}
      <div className="flex-1">
        {roleMode === 'student' ? (
          <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-6">
            {studentTab === 'home' && (
              <StudentHome
                state={state}
                breakSummary={breakSummary}
                effectiveDay={effectiveDay}
                effectiveMinutes={effectiveMinutes}
                liveSecondsOffset={liveSecondsOffset}
                onNavigate={setStudentTab}
                onAddToCart={handleAddToCart}
                onUpdateQty={handleUpdateCartQty}
                onOpenCafe={setOpenCafeId}
                onReorder={handleReorder}
                onDismissReminder={() =>
                  setState((prev) => ({
                    ...prev,
                    reminderDismissedUntilMinutes: effectiveMinutes + 10,
                  }))
                }
              />
            )}

            {studentTab === 'smart-breaks' && (
              <SmartBreaksView
                state={state}
                activeDay={activeDay}
                effectiveDay={effectiveDay}
                effectiveMinutes={effectiveMinutes}
                onChangeDay={setActiveDay}
                breakSummary={breakSummary}
                onAddSlot={handleAddTimetableSlot}
                onUpdateSlot={handleUpdateTimetableSlot}
                onDeleteSlot={handleDeleteTimetableSlot}
                onRestoreSampleTimetable={handleRestoreSampleTimetable}
                onUpdateReminderPrefs={(enabled, leadMinutes) =>
                  setState((prev) => ({
                    ...prev,
                    profile: {
                      ...prev.profile,
                      remindersEnabled: enabled,
                      reminderLeadMinutes: leadMinutes,
                    },
                  }))
                }
                onSetClockMode={(mode: ClockMode) => {
                  setLiveSecondsOffset(mode === 'realtime' ? new Date().getSeconds() : 0);
                  setState((prev) => ({
                    ...prev,
                    clockMode: mode,
                    reminderDismissedUntilMinutes: null,
                  }));
                  if (mode === 'realtime') {
                    setActiveDay(getTodayWeekday());
                  } else {
                    setActiveDay(state.demoDay);
                  }
                }}
                onSetDemoDay={(day: Weekday) => {
                  setActiveDay(day);
                  setState((prev) => ({
                    ...prev,
                    clockMode: 'demo',
                    demoDay: day,
                    reminderDismissedUntilMinutes: null,
                  }));
                }}
                onSetDemoClock={(mins) => {
                  setLiveSecondsOffset(0);
                  setState((prev) => ({
                    ...prev,
                    clockMode: 'demo',
                    demoClockMinutesFromMidnight: mins,
                    reminderDismissedUntilMinutes: null,
                  }));
                }}
                onTriggerDemoReminder={() => {
                  const nowIso = new Date().toISOString();
                  setLiveSecondsOffset(0);
                  setActiveDay('Mon');
                  setState((prev) => ({
                    ...prev,
                    clockMode: 'demo',
                    demoDay: 'Mon',
                    demoClockMinutesFromMidnight: 585, // 9:45 AM (15m before Mon 10:00 AM break)
                    reminderDismissedUntilMinutes: null,
                    profile: { ...prev.profile, remindersEnabled: true },
                    notifications: [
                      {
                        id: generateEntityId('notif-brk'),
                        title: 'Your break starts in 15 minutes',
                        message: 'Want to plan your food before your 10:00 AM break begins?',
                        type: 'break',
                        createdAt: nowIso,
                        read: false,
                        actionTab: 'smartpick',
                      },
                      ...prev.notifications,
                    ],
                  }));
                  showToast('Break reminder triggered for simulated Monday 9:45 AM (15m before 10:00 AM break)');
                }}
                onDismissReminder={() =>
                  setState((prev) => ({
                    ...prev,
                    reminderDismissedUntilMinutes: effectiveMinutes + 10,
                  }))
                }
                onNavigate={setStudentTab}
              />
            )}

            {studentTab === 'smartpick' && (
              <SmartPickView
                state={state}
                onAddToCart={(item) => handleAddToCart(item)}
                onUpdateQty={handleUpdateCartQty}
                onSaveFoodPlan={(item, cafeName, breakLabel) => {
                  const nowIso = new Date().toISOString();
                  setState((prev) => ({
                    ...prev,
                    scheduledPlans: [
                      {
                        id: generateEntityId('plan'),
                        breakLabel,
                        breakTime: breakSummary.upcomingBreak
                          ? `${breakSummary.upcomingBreak.startTime} – ${breakSummary.upcomingBreak.endTime}`
                          : 'Next Break',
                        itemName: item.name,
                        cafeName,
                        price: item.price,
                        createdAt: nowIso,
                      },
                      ...prev.scheduledPlans,
                    ],
                  }));
                  showToast(`Saved ${item.name} to your break plan`);
                }}
              />
            )}

            {studentTab === 'collective' && (
              <CampusCollectiveView
                state={state}
                nowMs={nowMs}
                onOpenCafe={setOpenCafeId}
              />
            )}

            {studentTab === 'cafes' && (
              <ExploreCafesView
                state={state}
                onOpenCafe={setOpenCafeId}
                onToggleSaveCafe={(cafeId) => {
                  setState((prev) => {
                    const exists = prev.profile.savedCafeIds.includes(cafeId);
                    return {
                      ...prev,
                      profile: {
                        ...prev.profile,
                        savedCafeIds: exists
                          ? prev.profile.savedCafeIds.filter((id) => id !== cafeId)
                          : [...prev.profile.savedCafeIds, cafeId],
                      },
                    };
                  });
                }}
              />
            )}

            {studentTab === 'orders' && (
              <OrdersView
                state={state}
                nowMs={nowMs}
                onAdvanceOrderStatus={handleAdvanceOrderStatus}
                onReorder={handleReorder}
              />
            )}

            {studentTab === 'profile' && (
              <ProfileView
                state={state}
                nowMs={nowMs}
                onUpdateProfile={(profile: StudentProfile) => {
                  setState((prev) => ({ ...prev, profile }));
                  showToast('Student preferences saved');
                }}
                onMarkAllNotificationsRead={() =>
                  setState((prev) => ({
                    ...prev,
                    notifications: prev.notifications.map((n) => ({ ...n, read: true })),
                  }))
                }
                onNavigate={setStudentTab}
                onOpenCafe={setOpenCafeId}
                onResetDemoData={handleResetDemo}
              />
            )}
          </main>
        ) : (
          <CafePartnerApp
            state={state}
            nowMs={nowMs}
            onSelectCafe={(cafeId) =>
              setState((prev) => ({ ...prev, selectedCafeIdForPartner: cafeId }))
            }
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onAddMenuItem={handleAddMenuItem}
            onUpdateMenuItem={handleUpdateMenuItem}
            onDeleteMenuItem={handleDeleteMenuItem}
            onCreateOffer={handleCreateOffer}
            onToggleOfferActive={handleToggleOfferActive}
          />
        )}
      </div>

      {/* Footer */}
      <footer className="border-t border-[#E8E5DF] bg-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#78716C]">
          <div>
            <span className="font-bold text-[#1C1917]">Swiggy Campus</span> · Making Every College Break Count · Independent Student Concept Prototype (Not an officially launched Swiggy product)
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <span>Simulated campus participation, cafe performance, payments, delivery status &amp; rewards (PERI Campus)</span>
            <button
              type="button"
              onClick={handleResetDemo}
              className="font-semibold text-[#1C1917] hover:text-[#FC8019] transition-colors"
            >
              Reset Demo Data
            </button>
          </div>
        </div>
      </footer>

      {/* Cafe Menu Modal */}
      {openCafe && (
        <CafeMenuModal
          cafe={openCafe}
          menuItems={state.menuItems}
          collectiveOffers={state.collectiveOffers}
          cart={state.cart}
          onClose={() => setOpenCafeId(null)}
          onAddToCart={handleAddToCart}
          onUpdateQty={handleUpdateCartQty}
          onOpenCart={() => setCartOpen(true)}
        />
      )}

      {/* Cart & Checkout Drawer */}
      <CartDrawer
        isOpen={cartOpen}
        cart={state.cart}
        cafes={state.cafes}
        menuItems={state.menuItems}
        collectiveOffers={state.collectiveOffers}
        rewardCredits={state.rewardCredits}
        studentDemoId={state.profile.studentDemoId}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={handleClearCart}
        onPlaceOrder={handlePlaceOrder}
        onTrackOrders={() => {
          setRoleMode('student');
          setStudentTab('orders');
        }}
      />

      {/* Non-blocking Toast */}
      {toastMessage && (
        <div
          role="status"
          className="fixed top-20 right-5 z-[60] pointer-events-none px-4 py-3 rounded-xl bg-[#1C1917] text-white text-xs font-semibold shadow-lg max-w-xs sm:max-w-sm"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
