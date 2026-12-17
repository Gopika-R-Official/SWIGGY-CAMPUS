export type RoleMode = 'student' | 'cafe' | 'kiosk';

export type StudentTab =
  | 'home'
  | 'smart-breaks'
  | 'smartpick'
  | 'collective'
  | 'cafes'
  | 'orders'
  | 'profile';

export type CafeTab =
  | 'overview'
  | 'incoming'
  | 'demand'
  | 'menu'
  | 'offers'
  | 'performance';

export type Weekday = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';

export type SlotActivityType = 'Class' | 'Break' | 'Lunch' | 'Lab';

export interface TimetableSlot {
  id: string;
  day: Weekday;
  startTime: string; // HH:mm 24h
  endTime: string;   // HH:mm 24h
  activity: SlotActivityType;
  label: string;
}

export type FoodCategory = 'Snacks' | 'Full meals' | 'Beverages';

export interface MenuItem {
  id: string;
  cafeId: string;
  name: string;
  description: string;
  price: number;
  category: FoodCategory;
  isVeg: boolean;
  prepMinutes: number;
  available: boolean;
  image: string;
  isHealthy?: boolean;
  fillingScore: number; // 1 to 10 scale for transparent value scoring
  popularityScore: number;
}

export interface Cafe {
  id: string;
  name: string;
  cuisine: string;
  priceRange: string;
  rating: number;
  prepEstimate: string;
  minFulfilmentMinutes: number;
  estimatedWalkMinutes: number;
  estimatedDeliveryMinutes: number;
  supportsPickup: boolean;
  supportsDelivery: boolean;
  supportsDineIn: boolean;
  campusLocation: string;
  bannerImage: string;
  description: string;
}

export type OfferFundingType = 'Merchant-funded' | 'Co-funded' | 'Promotional incentive';

export interface CollectiveParticipant {
  studentDemoId: string;
  orderId: string;
  joinedAt: string; // ISO timestamp
  rewarded: boolean;
}

export interface CollectiveOffer {
  id: string;
  cafeId: string;
  title: string;
  itemOrCategory: string;
  eligibleMenuItemIds?: string[];
  eligibleCategories?: FoodCategory[];
  minOrderValue?: number;
  originalPrice: number;
  offerPrice: number;
  rewardAmount: number;
  thresholdOrders: number;
  currentOrders: number;
  eligibleParticipants: CollectiveParticipant[];
  rewardedStudentIds: string[];
  expiresAtLabel: string;
  expiryHoursLeft: number;
  active: boolean;
  completed: boolean;
  maxDiscountBudget: number;
  fundingModel: OfferFundingType;
  terms: string;
  fallbackTerms: string;
}

export interface CartItem {
  menuItemId: string;
  cafeId: string;
  name: string;
  price: number;
  quantity: number;
  isVeg: boolean;
  prepMinutes: number;
  image: string;
  collectiveOfferId?: string;
}

export type OrderStatus =
  | 'Order placed'
  | 'Cafe accepted'
  | 'Preparing food'
  | 'Ready'
  | 'Completed'
  | 'Rejected';

export type FulfilmentMethod = 'Pickup' | 'Delivery' | 'Dine-in';

export type PaymentMethodDemo = 'UPI Demo' | 'Cash on Delivery Demo' | 'Campus Wallet Demo';

export interface OrderItemSnapshot {
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  cafeId: string;
  cafeName: string;
  studentDemoId: string;
  items: OrderItemSnapshot[];
  subtotal: number;
  deliveryFee: number;
  taxes: number;
  discountApplied: number;
  walletCreditUsed: number;
  total: number;
  fulfilmentMethod: FulfilmentMethod;
  fulfilmentSlot: string;
  paymentMethod: PaymentMethodDemo;
  status: OrderStatus;
  createdAt: string; // ISO timestamp
  estimatedMinutes: number;
  source: 'student' | 'kiosk';
  collectiveOfferId?: string;
  collectiveUnlockedOnOrder?: boolean;
  kioskReference?: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'break' | 'collective' | 'order' | 'deal';
  createdAt: string; // ISO timestamp
  read: boolean;
  actionTab?: StudentTab;
}

export interface ScheduledFoodPlan {
  id: string;
  breakLabel: string;
  breakTime: string;
  itemName: string;
  cafeName: string;
  price: number;
  createdAt: string; // ISO timestamp
}

export interface RewardCredit {
  id: string;
  offerId: string;
  offerTitle: string;
  studentDemoId: string;
  amount: number;
  remainingAmount: number;
  earnedAt: string; // ISO timestamp
  redeemed: boolean;
}

export interface StudentProfile {
  name: string;
  studentDemoId: string;
  campusName: string;
  campusShortName: string;
  dietaryPreference: 'Vegetarian' | 'Non-vegetarian' | 'Anything';
  budgetPreference: 'under-50' | '50-70' | '70-100' | '100-150';
  favoriteCategories: FoodCategory[];
  remindersEnabled: boolean;
  reminderLeadMinutes: 10 | 15 | 20;
  savedCafeIds: string[];
}

export type BudgetTier = 'under-50' | '50-70' | '70-100' | '100-150';
export type BreakDurationOption = 10 | 15 | 20 | 30 | 45;
export type FoodPrefOption = 'Vegetarian' | 'Non-vegetarian' | 'Snacks' | 'Full meals' | 'Beverages' | 'Anything';
export type PriorityOption = 'Cheapest' | 'Fastest' | 'Best value' | 'Healthier options';

export interface SmartPickFilter {
  budget: BudgetTier;
  breakDuration: BreakDurationOption;
  preference: FoodPrefOption;
  priority: PriorityOption;
}

export interface SmartPickRecommendation {
  categoryLabel: 'Best Within Your Budget' | 'Fastest Available' | 'Best Value';
  item: MenuItem;
  cafe: Cafe;
  reason: string;
  prepMinutes: number;
  travelMinutes: number;
  estimatedFulfilmentMinutes: number;
}

export type ClockMode = 'demo' | 'realtime';

export interface AppState {
  profile: StudentProfile;
  cafes: Cafe[];
  menuItems: MenuItem[];
  collectiveOffers: CollectiveOffer[];
  timetable: TimetableSlot[];
  cart: CartItem[];
  orders: Order[];
  notifications: NotificationItem[];
  scheduledPlans: ScheduledFoodPlan[];
  rewardCredits: RewardCredit[];
  selectedCafeIdForPartner: string;
  clockMode: ClockMode;
  demoDay: Weekday;
  demoClockMinutesFromMidnight: number; // e.g., 585 = 9:45 AM
  reminderDismissedUntilMinutes: number | null;
}
