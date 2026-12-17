import { createInitialAppState, INITIAL_CAFES, createInitialCollectiveOffers } from '../data/seedData';
import { AppState } from '../types';

const STORAGE_KEY = 'swiggy_campus_demo_state_v1';

export function loadAppState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createInitialAppState();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }

    const parsed = JSON.parse(raw) as Partial<AppState>;
    const fallback = createInitialAppState();

    const seedCafeMap = new Map(INITIAL_CAFES.map((c) => [c.id, c]));
    const cafes = (parsed.cafes || fallback.cafes).map((cafe) => {
      const seed = seedCafeMap.get(cafe.id);
      return {
        ...cafe,
        estimatedWalkMinutes: cafe.estimatedWalkMinutes ?? seed?.estimatedWalkMinutes ?? 4,
        estimatedDeliveryMinutes: cafe.estimatedDeliveryMinutes ?? seed?.estimatedDeliveryMinutes ?? 7,
      };
    });

    const seedOfferMap = new Map(createInitialCollectiveOffers().map((o) => [o.id, o]));
    const collectiveOffers = (parsed.collectiveOffers || fallback.collectiveOffers).map((offer) => {
      const seed = seedOfferMap.get(offer.id);
      return {
        ...offer,
        eligibleMenuItemIds: offer.eligibleMenuItemIds ?? seed?.eligibleMenuItemIds,
        eligibleCategories: offer.eligibleCategories ?? seed?.eligibleCategories,
        minOrderValue: offer.minOrderValue ?? seed?.minOrderValue,
        eligibleParticipants: offer.eligibleParticipants ?? seed?.eligibleParticipants ?? [],
        rewardedStudentIds: offer.rewardedStudentIds ?? seed?.rewardedStudentIds ?? [],
      };
    });

    const rewardCredits = (parsed.rewardCredits || fallback.rewardCredits).map((credit) => ({
      ...credit,
      studentDemoId: credit.studentDemoId || fallback.profile.studentDemoId,
      remainingAmount:
        typeof credit.remainingAmount === 'number'
          ? credit.remainingAmount
          : credit.redeemed
          ? 0
          : credit.amount,
    }));

    return {
      ...fallback,
      ...parsed,
      cafes,
      collectiveOffers,
      rewardCredits,
      clockMode: parsed.clockMode === 'realtime' ? 'realtime' : 'demo',
      demoDay: parsed.demoDay || 'Mon',
      profile: { ...fallback.profile, ...(parsed.profile || {}) },
    };
  } catch {
    return createInitialAppState();
  }
}

export function saveAppState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

export function resetAppState(): AppState {
  const fresh = createInitialAppState();
  saveAppState(fresh);
  return fresh;
}
